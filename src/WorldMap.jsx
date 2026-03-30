import { useEffect, useRef, useState } from 'react'
import * as d3 from 'd3'
import { feature } from 'topojson-client'

const CAT_COLORS = {
  conflict: '#ff4444', politics: '#4488ff', economy: '#ffaa00',
  climate: '#44cc88', tech: '#aa66ff', diplomacy: '#ff8844', general: '#668899',
}
const WORLD_TOPO = 'https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json'

export default function WorldMap({ pins, onPinClick, selectedPin }) {
  const svgRef = useRef(null)
  const projRef = useRef(null)
  const zoomRef = useRef(null)
  const [ready, setReady] = useState(false)
  const [tooltip, setTooltip] = useState(null)

  useEffect(() => {
    const svg = d3.select(svgRef.current)
    const width = svgRef.current.clientWidth
    const height = svgRef.current.clientHeight

    const projection = d3.geoNaturalEarth1()
      .scale(width / 6.2)
      .translate([width / 2, height / 2])
    projRef.current = projection

    const path = d3.geoPath().projection(projection)

    // Single group that zoom will transform
    const g = svg.append('g').attr('class', 'map-root')

    // Graticule
    const graticule = d3.geoGraticule()
    g.append('path').datum(graticule())
      .attr('d', path)
      .attr('fill', 'none')
      .attr('stroke', 'rgba(255,255,255,0.04)')
      .attr('stroke-width', 0.5)

    // Countries
    fetch(WORLD_TOPO).then(r => r.json()).then(world => {
      const countries = feature(world, world.objects.countries)
      g.append('g').attr('class', 'countries')
        .selectAll('path')
        .data(countries.features)
        .join('path')
        .attr('d', path)
        .attr('fill', '#0f1922')
        .attr('stroke', 'rgba(255,255,255,0.08)')
        .attr('stroke-width', 0.4)
        .attr('stroke-linejoin', 'round')

      // Pins will go here inside same group
      g.append('g').attr('class', 'pins-layer')

      setReady(true)
    })

    // Zoom
    const zoom = d3.zoom()
      .scaleExtent([1, 8])
      .on('zoom', (event) => {
        g.attr('transform', event.transform)
      })

    svg.call(zoom)
    zoomRef.current = zoom

    // Double click to reset
    svg.on('dblclick.zoom', () => {
      svg.transition().duration(600).call(zoom.transform, d3.zoomIdentity)
    })

    return () => svg.selectAll('*').remove()
  }, [])

  useEffect(() => {
    if (!ready || !projRef.current) return
    const svg = d3.select(svgRef.current)
    const projection = projRef.current

    const layer = svg.select('.pins-layer')
    layer.selectAll('*').remove()

    if (!pins.length) return

    const maxScore = d3.max(pins, d => d.score) || 100

    pins.forEach(pin => {
      if (!pin.lat || !pin.lng) return
      const [x, y] = projection([pin.lng, pin.lat])
      if (!x || !y) return

      const color = pin.isAlert ? '#ff4444' : CAT_COLORS[pin.dominantCategory] || CAT_COLORS.general
      const r = 4 + (pin.score / maxScore) * 14
      const isSelected = selectedPin?.countryCode === pin.countryCode

      const g = layer.append('g')
        .attr('transform', `translate(${x},${y})`)
        .attr('cursor', 'pointer')
        .on('click', () => onPinClick(pin))
        .on('mouseenter', (event) => {
          const rect = svgRef.current.getBoundingClientRect()
          setTooltip({ x: event.clientX - rect.left, y: event.clientY - rect.top, pin })
        })
        .on('mouseleave', () => setTooltip(null))

      // Pulse ring
      g.append('circle').attr('r', r + 6)
        .attr('fill', 'none').attr('stroke', color)
        .attr('stroke-width', 1).attr('opacity', 0)
        .append('animate')
        .attr('attributeName', 'opacity')
        .attr('values', '0.6;0')
        .attr('dur', `${1.5 + Math.random()}s`)
        .attr('repeatCount', 'indefinite')

      // Glow
      g.append('circle').attr('r', r + 3).attr('fill', color).attr('opacity', 0.12)

      // Main pin
      g.append('circle')
        .attr('r', isSelected ? r + 2 : r)
        .attr('fill', color)
        .attr('opacity', isSelected ? 1 : 0.75)
        .attr('stroke', isSelected ? '#fff' : color)
        .attr('stroke-width', isSelected ? 1.5 : 0.5)
        .attr('stroke-opacity', 0.6)

      // Score label
      if (r > 10) {
        g.append('text').text(pin.score)
          .attr('text-anchor', 'middle').attr('dy', '0.35em')
          .attr('fill', '#fff')
          .attr('font-family', 'DM Mono, monospace')
          .attr('font-size', Math.max(8, r * 0.7))
          .attr('font-weight', '500')
          .attr('pointer-events', 'none')
      }
    })
  }, [pins, ready, selectedPin, onPinClick])

  return (
    <div style={{ position: 'relative', width: '100%', height: '100%' }}>
      <svg ref={svgRef} style={{ width: '100%', height: '100%', display: 'block', background: '#080b0f' }} />

      {tooltip && (
        <div style={{
          position: 'absolute', left: tooltip.x + 14, top: tooltip.y - 10,
          background: '#0d1117', border: '1px solid rgba(255,255,255,0.13)',
          borderRadius: 8, padding: '10px 14px', pointerEvents: 'none',
          zIndex: 100, minWidth: 180, maxWidth: 240,
        }}>
          <div style={{ fontSize: 13, fontWeight: 600, fontFamily: 'Syne, sans-serif', color: '#e8edf2', marginBottom: 4 }}>
            {tooltip.pin.locationName || tooltip.pin.countryCode}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
            <div style={{ width: 7, height: 7, borderRadius: '50%', background: CAT_COLORS[tooltip.pin.dominantCategory] || '#668899' }} />
            <span style={{ fontSize: 11, color: CAT_COLORS[tooltip.pin.dominantCategory] || '#668899', fontFamily: 'DM Mono, monospace' }}>{tooltip.pin.dominantCategory}</span>
            <span style={{ fontSize: 11, fontFamily: 'DM Mono, monospace', color: '#3d4f5e', marginLeft: 'auto' }}>score {tooltip.pin.score}</span>
          </div>
          <div style={{ fontSize: 11, color: '#7a8a99', fontFamily: 'DM Mono, monospace' }}>
            {tooltip.pin.storyCount} events · {tooltip.pin.totalArticles?.toLocaleString()} articles
          </div>
          {tooltip.pin.isAlert && (
            <div style={{ fontSize: 11, color: '#ff4444', fontFamily: 'DM Mono, monospace', marginTop: 6, fontWeight: 600 }}>
              ⚠ SPIKING — unusual activity detected
            </div>
          )}
          {tooltip.pin.spikeScore > 0 && (
            <div style={{ fontSize: 10, color: '#7a8a99', fontFamily: 'DM Mono, monospace', marginTop: 4 }}>
              spike: {tooltip.pin.spikeScore} · click to explore
            </div>
          )}
        </div>
      )}

      <div style={{ position: 'absolute', bottom: 16, right: 16, display: 'flex', flexDirection: 'column', gap: 4 }}>
        <button onClick={() => d3.select(svgRef.current).transition().duration(400).call(zoomRef.current.scaleBy, 1.5)}
          style={{ width: 28, height: 28, background: '#0d1117', border: '1px solid rgba(255,255,255,0.13)', borderRadius: 4, color: '#e8edf2', cursor: 'pointer', fontSize: 16, lineHeight: 1 }}>+</button>
        <button onClick={() => d3.select(svgRef.current).transition().duration(400).call(zoomRef.current.scaleBy, 0.67)}
          style={{ width: 28, height: 28, background: '#0d1117', border: '1px solid rgba(255,255,255,0.13)', borderRadius: 4, color: '#e8edf2', cursor: 'pointer', fontSize: 16, lineHeight: 1 }}>−</button>
        <button onClick={() => d3.select(svgRef.current).transition().duration(600).call(zoomRef.current.transform, d3.zoomIdentity)}
          style={{ width: 28, height: 28, background: '#0d1117', border: '1px solid rgba(255,255,255,0.13)', borderRadius: 4, color: '#7a8a99', cursor: 'pointer', fontSize: 10, fontFamily: 'DM Mono, monospace' }}>↺</button>
      </div>
    </div>
  )
}