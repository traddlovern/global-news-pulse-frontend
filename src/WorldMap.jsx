import { useEffect, useRef, useState, useCallback } from 'react'
import * as d3 from 'd3'
import { feature } from 'topojson-client'

const CAT_COLORS = {
  conflict:  '#ff4444',
  politics:  '#4488ff',
  economy:   '#ffaa00',
  climate:   '#44cc88',
  tech:      '#aa66ff',
  diplomacy: '#ff8844',
  general:   '#668899',
}

const WORLD_TOPO = 'https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json'

// Map ISO numeric codes (from topojson) to our country codes
// GDELT uses 2-letter codes, topojson uses numeric — we match by name
function buildNameIndex(pins) {
  const index = new Map()
  for (const pin of pins) {
    if (pin.locationName) {
      const parts = pin.locationName.split(',').map(s => s.trim().toLowerCase())
      for (const part of parts) {
        if (part.length > 2) index.set(part, pin)
      }
    }
    if (pin.countryCode) {
      index.set(pin.countryCode.toLowerCase(), pin)
    }
  }
  return index
}

export default function WorldMap({ pins, onPinClick, selectedPin }) {
  const svgRef = useRef(null)
  const projRef = useRef(null)
  const zoomRef = useRef(null)
  const countriesRef = useRef(null)
  const [ready, setReady] = useState(false)
  const [tooltip, setTooltip] = useState(null)
  const pinsRef = useRef(pins)
  const selectedRef = useRef(selectedPin)

  useEffect(() => { pinsRef.current = pins }, [pins])
  useEffect(() => { selectedRef.current = selectedPin }, [selectedPin])

  // Build country name → feature lookup from topojson
  const countryFeaturesRef = useRef([])

  useEffect(() => {
    const svg = d3.select(svgRef.current)
    const width = svgRef.current.clientWidth
    const height = svgRef.current.clientHeight

    const projection = d3.geoNaturalEarth1()
      .scale(width / 6.2)
      .translate([width / 2, height / 2])
    projRef.current = projection

    const path = d3.geoPath().projection(projection)
    const g = svg.append('g').attr('class', 'map-root')

    // Graticule
    const graticule = d3.geoGraticule()
    g.append('path').datum(graticule())
      .attr('d', path)
      .attr('fill', 'none')
      .attr('stroke', 'rgba(255,255,255,0.03)')
      .attr('stroke-width', 0.5)

    fetch(WORLD_TOPO).then(r => r.json()).then(world => {
      const countries = feature(world, world.objects.countries)
      countryFeaturesRef.current = countries.features

      g.append('g').attr('class', 'countries')
        .selectAll('path')
        .data(countries.features)
        .join('path')
        .attr('class', d => `country country-${d.id}`)
        .attr('d', path)
        .attr('fill', '#0f1922')
        .attr('stroke', 'rgba(255,255,255,0.06)')
        .attr('stroke-width', 0.3)
        .attr('stroke-linejoin', 'round')
        .attr('cursor', 'default')
        .on('mouseenter', function(event, d) {
          const pin = findPinForFeature(d, pinsRef.current)
          if (pin) {
            const rect = svgRef.current.getBoundingClientRect()
            setTooltip({ x: event.clientX - rect.left, y: event.clientY - rect.top, pin })
            d3.select(this).attr('stroke', '#ffffff').attr('stroke-width', 1)
          }
        })
        .on('mouseleave', function(event, d) {
          setTooltip(null)
          const pin = findPinForFeature(d, pinsRef.current)
          d3.select(this)
            .attr('stroke', 'rgba(255,255,255,0.06)')
            .attr('stroke-width', 0.3)
        })
        .on('click', function(event, d) {
          const pin = findPinForFeature(d, pinsRef.current)
          if (pin) onPinClick(pin)
        })

      setReady(true)
    })

    // Zoom
    const zoom = d3.zoom()
      .scaleExtent([1, 12])
      .on('zoom', (event) => {
        g.attr('transform', event.transform)
      })
    svg.call(zoom)
    zoomRef.current = zoom

    svg.on('dblclick.zoom', () => {
      svg.transition().duration(600).call(zoom.transform, d3.zoomIdentity)
    })

    return () => svg.selectAll('*').remove()
  }, [])

  // Update country colors when pins change
  useEffect(() => {
    if (!ready) return
    const svg = d3.select(svgRef.current)
    const nameIndex = buildNameIndex(pins)
    const maxScore = d3.max(pins, d => d.score) || 100

    // Reset all countries
    svg.selectAll('.country').attr('fill', '#0f1922').attr('cursor', 'default')

    // Color countries with data
    svg.selectAll('.country').each(function(d) {
      const pin = findPinForFeature(d, pins)
      if (!pin) return

      const color = CAT_COLORS[pin.dominantCategory] || CAT_COLORS.general
      const intensity = 0.25 + (pin.score / maxScore) * 0.75
      const isSelected = selectedPin?.countryCode === pin.countryCode
      const isAlert = pin.isAlert

      d3.select(this)
        .attr('fill', isAlert ? `rgba(255,68,68,${intensity})` : hexToRgba(color, intensity))
        .attr('stroke', isSelected ? '#ffffff' : isAlert ? '#ff4444' : 'rgba(255,255,255,0.06)')
        .attr('stroke-width', isSelected ? 1.5 : isAlert ? 0.8 : 0.3)
        .attr('cursor', 'pointer')
    })
  }, [pins, ready, selectedPin])

  // Zoom controls
  const zoomIn = useCallback(() => {
    d3.select(svgRef.current).transition().duration(400).call(zoomRef.current.scaleBy, 1.5)
  }, [])
  const zoomOut = useCallback(() => {
    d3.select(svgRef.current).transition().duration(400).call(zoomRef.current.scaleBy, 0.67)
  }, [])
  const zoomReset = useCallback(() => {
    d3.select(svgRef.current).transition().duration(600).call(zoomRef.current.transform, d3.zoomIdentity)
  }, [])

  return (
    <div style={{ position: 'relative', width: '100%', height: '100%' }}>
      <svg ref={svgRef} style={{ width: '100%', height: '100%', display: 'block', background: '#080b0f' }} />

      {tooltip && (
        <div style={{
          position: 'absolute',
          left: Math.min(tooltip.x + 14, (svgRef.current?.clientWidth || 500) - 220),
          top: Math.max(tooltip.y - 10, 10),
          background: '#0d1117',
          border: '1px solid rgba(255,255,255,0.13)',
          borderRadius: 8, padding: '10px 14px',
          pointerEvents: 'none', zIndex: 100,
          minWidth: 180, maxWidth: 220,
        }}>
          <div style={{ fontSize: 13, fontWeight: 600, fontFamily: 'Syne, sans-serif', color: '#e8edf2', marginBottom: 4 }}>
            {tooltip.pin.locationName?.split(',').pop().trim() || tooltip.pin.countryCode}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
            <div style={{ width: 7, height: 7, borderRadius: '50%', background: CAT_COLORS[tooltip.pin.dominantCategory] || '#668899' }} />
            <span style={{ fontSize: 11, color: CAT_COLORS[tooltip.pin.dominantCategory] || '#668899', fontFamily: 'DM Mono, monospace' }}>{tooltip.pin.dominantCategory}</span>
            <span style={{ fontSize: 11, fontFamily: 'DM Mono, monospace', color: '#3d4f5e', marginLeft: 'auto' }}>score {tooltip.pin.score}</span>
          </div>
          {tooltip.pin.risk && (
            <div style={{ fontSize: 10, fontFamily: 'DM Mono, monospace', marginBottom: 4 }}>
              <span style={{ color: tooltip.pin.risk.levelColor, fontWeight: 600 }}>{tooltip.pin.risk.level}</span>
              <span style={{ color: '#3d4f5e' }}> · risk {tooltip.pin.risk.riskScore}</span>
            </div>
          )}
          <div style={{ fontSize: 11, color: '#7a8a99', fontFamily: 'DM Mono, monospace' }}>
            {tooltip.pin.storyCount} events · {tooltip.pin.totalArticles?.toLocaleString()} articles
          </div>
          {tooltip.pin.isAlert && (
            <div style={{ fontSize: 11, color: '#ff4444', fontFamily: 'DM Mono, monospace', marginTop: 4, fontWeight: 600 }}>
              SPIKING
            </div>
          )}
          <div style={{ fontSize: 10, color: '#3d4f5e', marginTop: 4, fontFamily: 'DM Mono, monospace' }}>click to explore</div>
        </div>
      )}

      {/* Zoom controls */}
      <div style={{ position: 'absolute', bottom: 16, right: 16, display: 'flex', flexDirection: 'column', gap: 4 }}>
        {[{label:'+', fn:zoomIn}, {label:'−', fn:zoomOut}, {label:'↺', fn:zoomReset}].map(({label, fn}) => (
          <button key={label} onClick={fn} style={{ width: 28, height: 28, background: '#0d1117', border: '1px solid rgba(255,255,255,0.13)', borderRadius: 4, color: '#e8edf2', cursor: 'pointer', fontSize: label === '↺' ? 14 : 16, lineHeight: 1, fontFamily: 'DM Mono, monospace' }}>{label}</button>
        ))}
      </div>
    </div>
  )
}

// Find which pin corresponds to a topojson country feature
function findPinForFeature(feature, pins) {
  if (!feature?.properties?.name) return null
  const fname = feature.properties.name.toLowerCase()
  
  for (const pin of pins) {
    if (!pin.locationName) continue
    const parts = pin.locationName.split(',').map(s => s.trim().toLowerCase())
    const country = parts[parts.length - 1]
    
    if (country === fname) return pin
    if (fname.includes(country) || country.includes(fname)) return pin
    
    // Common name mappings
    const aliases = {
      'united states of america': ['united states'],
      'united kingdom': ['united kingdom', 'england', 'britain'],
      'russian federation': ['russia'],
      'iran (islamic republic of)': ['iran'],
      'korea, republic of': ['south korea'],
      "korea, democratic people's republic of": ['north korea'],
      'syrian arab republic': ['syria'],
      'viet nam': ['vietnam'],
      "lao people's democratic republic": ["laos"],
      'tanzania, united republic of': ['tanzania'],
      'bolivia (plurinational state of)': ['bolivia'],
      'venezuela (bolivarian republic of)': ['venezuela'],
    }
    
    for (const [key, vals] of Object.entries(aliases)) {
      if (fname.includes(key) || key.includes(fname)) {
        if (vals.some(v => country.includes(v) || v.includes(country))) return pin
      }
    }
  }
  return null
}

function hexToRgba(hex, alpha) {
  const r = parseInt(hex.slice(1,3), 16)
  const g = parseInt(hex.slice(3,5), 16)
  const b = parseInt(hex.slice(5,7), 16)
  return `rgba(${r},${g},${b},${alpha})`
}
