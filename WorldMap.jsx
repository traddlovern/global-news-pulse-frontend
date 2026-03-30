import { useEffect, useRef, useState } from 'react'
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

export default function WorldMap({ pins, onPinClick, selectedPin }) {
  const svgRef = useRef(null)
  const geoRef = useRef(null)
  const projRef = useRef(null)
  const [ready, setReady] = useState(false)

  // Load and draw base map once
  useEffect(() => {
    const svg = d3.select(svgRef.current)
    const width = svgRef.current.clientWidth
    const height = svgRef.current.clientHeight

    const projection = d3.geoNaturalEarth1()
      .scale(width / 6.2)
      .translate([width / 2, height / 2])
    projRef.current = projection

    const path = d3.geoPath().projection(projection)

    // Graticule
    const graticule = d3.geoGraticule()
    svg.append('path')
      .datum(graticule())
      .attr('d', path)
      .attr('fill', 'none')
      .attr('stroke', 'rgba(255,255,255,0.04)')
      .attr('stroke-width', 0.5)

    // Load world topology
    fetch(WORLD_TOPO)
      .then(r => r.json())
      .then(world => {
        const countries = feature(world, world.objects.countries)

        svg.append('g')
          .attr('class', 'countries')
          .selectAll('path')
          .data(countries.features)
          .join('path')
          .attr('d', path)
          .attr('fill', '#0f1922')
          .attr('stroke', 'rgba(255,255,255,0.08)')
          .attr('stroke-width', 0.4)
          .attr('stroke-linejoin', 'round')

        geoRef.current = { path, projection }
        setReady(true)
      })
  }, [])

  // Update pins whenever data changes
  useEffect(() => {
    if (!ready || !projRef.current) return
    const svg = d3.select(svgRef.current)
    const projection = projRef.current

    // Remove old pins layer and redraw
    svg.selectAll('.pins-layer').remove()
    const layer = svg.append('g').attr('class', 'pins-layer')

    if (!pins.length) return

    const maxScore = d3.max(pins, d => d.score) || 100

    pins.forEach(pin => {
      if (!pin.lat || !pin.lng) return
      const [x, y] = projection([pin.lng, pin.lat])
      if (!x || !y) return

      const color = CAT_COLORS[pin.dominantCategory] || CAT_COLORS.general
      const r = 4 + (pin.score / maxScore) * 14
      const isSelected = selectedPin?.countryCode === pin.countryCode

      const g = layer.append('g')
        .attr('class', 'pin-group')
        .attr('transform', `translate(${x},${y})`)
        .attr('cursor', 'pointer')
        .on('click', () => onPinClick(pin))

      // Pulse ring (animated)
      g.append('circle')
        .attr('r', r + 6)
        .attr('fill', 'none')
        .attr('stroke', color)
        .attr('stroke-width', 1)
        .attr('opacity', 0)
        .append('animate')
        .attr('attributeName', 'opacity')
        .attr('values', '0.6;0')
        .attr('dur', `${1.5 + Math.random()}s`)
        .attr('repeatCount', 'indefinite')

      // Outer glow
      g.append('circle')
        .attr('r', r + 3)
        .attr('fill', color)
        .attr('opacity', 0.12)

      // Main pin
      g.append('circle')
        .attr('r', isSelected ? r + 2 : r)
        .attr('fill', color)
        .attr('opacity', isSelected ? 1 : 0.75)
        .attr('stroke', isSelected ? '#fff' : color)
        .attr('stroke-width', isSelected ? 1.5 : 0.5)
        .attr('stroke-opacity', 0.6)
        .on('mouseenter', function() {
          d3.select(this).transition().duration(150).attr('opacity', 1).attr('r', r + 2)
        })
        .on('mouseleave', function() {
          d3.select(this).transition().duration(150)
            .attr('opacity', isSelected ? 1 : 0.75)
            .attr('r', isSelected ? r + 2 : r)
        })

      // Score label on larger pins
      if (r > 10) {
        g.append('text')
          .text(pin.score)
          .attr('text-anchor', 'middle')
          .attr('dy', '0.35em')
          .attr('fill', '#fff')
          .attr('font-family', 'DM Mono, monospace')
          .attr('font-size', Math.max(8, r * 0.7))
          .attr('font-weight', '500')
          .attr('pointer-events', 'none')
      }
    })
  }, [pins, ready, selectedPin, onPinClick])

  return (
    <svg
      ref={svgRef}
      style={{ width: '100%', height: '100%', display: 'block', background: '#080b0f' }}
    />
  )
}
