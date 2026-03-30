import { useState, useCallback } from 'react'
import WorldMap from './WorldMap.jsx'
import StoryPanel from './StoryPanel.jsx'
import { useNewsSocket } from './useNewsSocket.js'

const CATEGORIES = ['conflict', 'politics', 'economy', 'climate', 'tech', 'diplomacy']
const CAT_COLORS = { conflict: '#ff4444', politics: '#4488ff', economy: '#ffaa00', climate: '#44cc88', tech: '#aa66ff', diplomacy: '#ff8844' }

function StatusDot({ status }) {
  const colors = { live: '#44cc88', connecting: '#ffaa00', reconnecting: '#ffaa00', error: '#ff4444' }
  const color = colors[status] || '#668899'
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
      <span style={{ width: 7, height: 7, borderRadius: '50%', background: color, boxShadow: status === 'live' ? `0 0 6px ${color}` : 'none', display: 'inline-block' }} />
      <span style={{ fontSize: 10, fontFamily: 'DM Mono, monospace', color, textTransform: 'uppercase', letterSpacing: '0.08em' }}>{status}</span>
    </span>
  )
}

function formatTime(iso) {
  if (!iso) return '—'
  return new Date(iso).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })
}

export default function App() {
  const { pins, status, lastUpdated, pinCount, setFilter } = useNewsSocket()
  const [selectedPin, setSelectedPin] = useState(null)
  const [activeCategories, setActiveCategories] = useState([])
  const [searchQuery, setSearchQuery] = useState('')
  const [verifiedOnly, setVerifiedOnly] = useState(false)

  const filteredPins = (() => {
    let result = pins
    if (verifiedOnly) {
      result = result.filter(pin =>
        pin.topStories?.some(s => s.sourceTier === 1 || s.sourceTier === 2)
      )
    }
    if (searchQuery.trim()) {
      result = result.filter(pin =>
        pin.topStories?.some(s =>
          s.themes?.some(t => t.toLowerCase().includes(searchQuery.toLowerCase())) ||
          s.headline?.toLowerCase().includes(searchQuery.toLowerCase())
        ) ||
        pin.locationName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        pin.countryCode?.toLowerCase().includes(searchQuery.toLowerCase())
      )
    }
    return result
  })()



  const handlePinClick = useCallback((pin) => {
    setSelectedPin(prev => prev?.countryCode === pin.countryCode ? null : pin)
  }, [])

  const toggleCategory = useCallback((cat) => {
    setActiveCategories(prev => {
      const next = prev.includes(cat) ? prev.filter(c => c !== cat) : [...prev, cat]
      setFilter(next.length ? next : null)
      return next
    })
  }, [setFilter])

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100vh', background: 'var(--bg)' }}>
      <style>{`@keyframes pulse { 0%,100%{opacity:1} 50%{opacity:0.4} }`}</style>
      <div style={{ height: 48, background: 'var(--bg2)', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', padding: '0 20px', gap: 24, flexShrink: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexShrink: 0 }}>
          <div style={{ width: 28, height: 28, borderRadius: 6, background: 'var(--accent)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
              <circle cx="8" cy="8" r="6" stroke="#080b0f" strokeWidth="1.5"/>
              <path d="M2 8h12M8 2c-2 2-2 8 0 12M8 2c2 2 2 8 0 12" stroke="#080b0f" strokeWidth="1.2"/>
            </svg>
          </div>
          <span style={{ fontFamily: 'Syne, sans-serif', fontWeight: 700, fontSize: 15, letterSpacing: '-0.02em' }}>Global News Pulse</span>
        </div>
        <div style={{ display: 'flex', gap: 6, alignItems: 'center', flex: 1 }}>
          {CATEGORIES.map(cat => {
            const active = activeCategories.includes(cat)
            const color = CAT_COLORS[cat]
            return (
              <button key={cat} onClick={() => toggleCategory(cat)} style={{ padding: '4px 10px', borderRadius: 4, border: `1px solid ${active ? color : 'var(--border2)'}`, background: active ? `${color}22` : 'transparent', color: active ? color : 'var(--text3)', fontSize: 11, fontFamily: 'DM Mono, monospace', textTransform: 'uppercase', letterSpacing: '0.06em', cursor: 'pointer', transition: 'all 0.15s' }}>{cat}</button>
            )
          })}
          {activeCategories.length > 0 && <button onClick={() => { setActiveCategories([]); setFilter(null) }} style={{ background: 'none', border: 'none', color: 'var(--text3)', fontSize: 11, fontFamily: 'DM Mono, monospace', cursor: 'pointer', marginLeft: 4 }}>clear ×</button>}
          <button onClick={() => setVerifiedOnly(v => !v)} style={{
            padding: '4px 10px', borderRadius: 4, marginLeft: 8,
            border: `1px solid ${verifiedOnly ? '#44cc88' : 'var(--border2)'}`,
            background: verifiedOnly ? 'rgba(68,204,136,0.15)' : 'transparent',
            color: verifiedOnly ? '#44cc88' : 'var(--text3)',
            fontSize: 11, fontFamily: 'DM Mono, monospace',
            textTransform: 'uppercase', letterSpacing: '0.06em',
            cursor: 'pointer', transition: 'all 0.15s',
          }}>✓ verified only</button>
          <div style={{ position: 'relative', marginLeft: 8 }}>
            <input
              type="text"
              placeholder="search themes, countries..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              style={{
                background: 'var(--bg3)', border: '1px solid var(--border2)',
                borderRadius: 4, padding: '4px 28px 4px 10px',
                color: 'var(--text)', fontSize: 11, fontFamily: 'DM Mono, monospace',
                width: 220, outline: 'none',
              }}
            />
            {searchQuery && (
              <button onClick={() => setSearchQuery('')} style={{
                position: 'absolute', right: 6, top: '50%', transform: 'translateY(-50%)',
                background: 'none', border: 'none', color: 'var(--text3)',
                cursor: 'pointer', fontSize: 13, lineHeight: 1, padding: 0
              }}>×</button>
            )}
          </div>
          {searchQuery && (
            <span style={{ fontSize: 11, fontFamily: 'DM Mono, monospace', color: 'var(--text3)' }}>
              <span style={{ color: 'var(--accent)' }}>{filteredPins.length}</span> matches
            </span>
          )}
        </div>
        <div style={{ display: 'flex', gap: 20, alignItems: 'center', flexShrink: 0 }}>
          <div style={{ fontSize: 11, fontFamily: 'DM Mono, monospace', color: 'var(--text3)' }}><span style={{ color: 'var(--text)' }}>{pinCount}</span> countries</div>
          <div style={{ fontSize: 11, fontFamily: 'DM Mono, monospace', color: 'var(--text3)' }}>updated <span style={{ color: 'var(--text2)' }}>{formatTime(lastUpdated)}</span></div>
          <StatusDot status={status} />
        </div>
      </div>
      <div style={{ flex: 1, display: 'flex', overflow: 'hidden' }}>
        <div style={{ flex: 1, position: 'relative', overflow: 'hidden' }}>
          <WorldMap pins={filteredPins} onPinClick={handlePinClick} selectedPin={selectedPin} />
          {status === 'connecting' && (
            <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(8,11,15,0.7)' }}>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: 13, fontFamily: 'DM Mono, monospace', color: 'var(--text3)', marginBottom: 8 }}>Connecting to feed...</div>
                <div style={{ fontSize: 11, color: 'var(--text3)' }}>Make sure the backend is running on port 3001</div>
              </div>
            </div>
          )}
          <div style={{ position: 'absolute', bottom: 20, left: 20, background: 'rgba(13,17,23,0.85)', border: '1px solid var(--border)', borderRadius: 8, padding: '10px 14px', display: 'flex', gap: 12, flexWrap: 'wrap' }}>
            {Object.entries(CAT_COLORS).map(([cat, color]) => (
              <div key={cat} style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                <div style={{ width: 7, height: 7, borderRadius: '50%', background: color }} />
                <span style={{ fontSize: 10, fontFamily: 'DM Mono, monospace', color: 'var(--text3)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>{cat}</span>
              </div>
            ))}
          </div>
          <div style={{ position: 'absolute', bottom: 20, right: 20, fontSize: 10, fontFamily: 'DM Mono, monospace', color: 'var(--text3)' }}>
            Powered by GDELT · updates every 15 min
          </div>
        </div>
        <StoryPanel pins={filteredPins} selectedPin={selectedPin} onClose={() => setSelectedPin(null)} onCountryClick={handlePinClick} />
      </div>
    </div>
  )
}
