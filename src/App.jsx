import { useState, useCallback, useEffect } from 'react'
import WorldMap from './WorldMap.jsx'
import StoryPanel from './StoryPanel.jsx'
import { useNewsSocket } from './useNewsSocket.js'

const CATEGORIES = ['conflict', 'politics', 'economy', 'climate', 'tech', 'diplomacy']
const CAT_COLORS = {
  conflict: '#ff4444', politics: '#4488ff', economy: '#ffaa00',
  climate: '#44cc88', tech: '#aa66ff', diplomacy: '#ff8844',
}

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
  return new Date(iso).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
}

export default function App() {
  const { pins, status, lastUpdated, pinCount, setFilter } = useNewsSocket()
  const [selectedPin, setSelectedPin] = useState(null)
  const [activeCategories, setActiveCategories] = useState([])
  const [searchQuery, setSearchQuery] = useState('')
  const [verifiedOnly, setVerifiedOnly] = useState(false)
  const [mobile, setMobile] = useState(window.innerWidth < 768)
  const [sheetOpen, setSheetOpen] = useState(false)
  const [filtersOpen, setFiltersOpen] = useState(false)

  useEffect(() => {
    const handler = () => setMobile(window.innerWidth < 768)
    window.addEventListener('resize', handler)
    return () => window.removeEventListener('resize', handler)
  }, [])

  const filteredPins = (() => {
    let result = pins
    if (verifiedOnly) {
      result = result.filter(pin => pin.topStories?.some(s => s.sourceTier === 1 || s.sourceTier === 2))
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
    if (mobile) setSheetOpen(true)
  }, [mobile])

  const toggleCategory = useCallback((cat) => {
    setActiveCategories(prev => {
      const next = prev.includes(cat) ? prev.filter(c => c !== cat) : [...prev, cat]
      setFilter(next.length ? next : null)
      return next
    })
  }, [setFilter])

  const alerts = pins.filter(p => p.isAlert)

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100vh', background: 'var(--bg)' }}>
      <style>{`
        @keyframes pulse { 0%,100%{opacity:1} 50%{opacity:0.4} }
        @keyframes slideUp { from{transform:translateY(100%)} to{transform:translateY(0)} }
        @keyframes fadeIn { from{opacity:0} to{opacity:1} }
      `}</style>

      {/* Top bar */}
      <div style={{ height: mobile ? 44 : 48, background: 'var(--bg2)', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', padding: mobile ? '0 12px' : '0 20px', gap: mobile ? 8 : 24, flexShrink: 0, zIndex: 10 }}>
        
        {/* Logo */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}>
          <div style={{ width: 24, height: 24, borderRadius: 5, background: 'var(--accent)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
              <circle cx="8" cy="8" r="6" stroke="#080b0f" strokeWidth="1.5"/>
              <path d="M2 8h12M8 2c-2 2-2 8 0 12M8 2c2 2 2 8 0 12" stroke="#080b0f" strokeWidth="1.2"/>
            </svg>
          </div>
          <span style={{ fontFamily: 'Syne, sans-serif', fontWeight: 700, fontSize: mobile ? 13 : 15, letterSpacing: '-0.02em' }}>
            {mobile ? 'GNP' : 'Global News Pulse'}
          </span>
        </div>

        {/* Mobile: alerts badge + filter toggle */}
        {mobile ? (
          <>
            {alerts.length > 0 && (
              <div style={{ display: 'flex', alignItems: 'center', gap: 4, background: 'rgba(255,68,68,0.15)', border: '1px solid rgba(255,68,68,0.3)', borderRadius: 4, padding: '2px 8px' }}>
                <div style={{ width: 6, height: 6, borderRadius: '50%', background: '#ff4444' }} />
                <span style={{ fontSize: 11, fontFamily: 'DM Mono, monospace', color: '#ff4444' }}>{alerts.length}</span>
              </div>
            )}
            <button onClick={() => setFiltersOpen(f => !f)} style={{ background: filtersOpen ? 'var(--bg3)' : 'none', border: '1px solid var(--border2)', borderRadius: 4, color: 'var(--text2)', fontSize: 11, fontFamily: 'DM Mono, monospace', padding: '3px 8px', cursor: 'pointer' }}>
              filters {activeCategories.length > 0 ? `(${activeCategories.length})` : ''}
            </button>
            <div style={{ flex: 1 }} />
            <StatusDot status={status} />
          </>
        ) : (
          <>
            {/* Desktop filters */}
            <div style={{ display: 'flex', gap: 6, alignItems: 'center', flex: 1, flexWrap: 'nowrap', overflow: 'hidden' }}>
              {CATEGORIES.map(cat => {
                const active = activeCategories.includes(cat)
                const color = CAT_COLORS[cat]
                return (
                  <button key={cat} onClick={() => toggleCategory(cat)} style={{ padding: '4px 10px', borderRadius: 4, border: `1px solid ${active ? color : 'var(--border2)'}`, background: active ? `${color}22` : 'transparent', color: active ? color : 'var(--text3)', fontSize: 11, fontFamily: 'DM Mono, monospace', textTransform: 'uppercase', letterSpacing: '0.06em', cursor: 'pointer', transition: 'all 0.15s', flexShrink: 0 }}>{cat}</button>
                )
              })}
              {activeCategories.length > 0 && <button onClick={() => { setActiveCategories([]); setFilter(null) }} style={{ background: 'none', border: 'none', color: 'var(--text3)', fontSize: 11, fontFamily: 'DM Mono, monospace', cursor: 'pointer' }}>clear ×</button>}
              <button onClick={() => setVerifiedOnly(v => !v)} style={{ padding: '4px 10px', borderRadius: 4, marginLeft: 4, border: `1px solid ${verifiedOnly ? '#44cc88' : 'var(--border2)'}`, background: verifiedOnly ? 'rgba(68,204,136,0.15)' : 'transparent', color: verifiedOnly ? '#44cc88' : 'var(--text3)', fontSize: 11, fontFamily: 'DM Mono, monospace', textTransform: 'uppercase', letterSpacing: '0.06em', cursor: 'pointer', transition: 'all 0.15s', flexShrink: 0 }}>✓ verified</button>
              <div style={{ position: 'relative', marginLeft: 4 }}>
                <input type="text" placeholder="search..." value={searchQuery} onChange={e => setSearchQuery(e.target.value)}
                  style={{ background: 'var(--bg3)', border: '1px solid var(--border2)', borderRadius: 4, padding: '4px 24px 4px 10px', color: 'var(--text)', fontSize: 11, fontFamily: 'DM Mono, monospace', width: 160, outline: 'none' }} />
                {searchQuery && <button onClick={() => setSearchQuery('')} style={{ position: 'absolute', right: 6, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: 'var(--text3)', cursor: 'pointer', fontSize: 13, padding: 0 }}>×</button>}
              </div>
            </div>
            <div style={{ display: 'flex', gap: 16, alignItems: 'center', flexShrink: 0 }}>
              <div style={{ fontSize: 11, fontFamily: 'DM Mono, monospace', color: 'var(--text3)' }}><span style={{ color: 'var(--text)' }}>{pinCount}</span> countries</div>
              <div style={{ fontSize: 11, fontFamily: 'DM Mono, monospace', color: 'var(--text3)' }}>updated <span style={{ color: 'var(--text2)' }}>{formatTime(lastUpdated)}</span></div>
              <StatusDot status={status} />
            </div>
          </>
        )}
      </div>

      {/* Mobile filter drawer */}
      {mobile && filtersOpen && (
        <div style={{ background: 'var(--bg2)', borderBottom: '1px solid var(--border)', padding: '10px 12px', display: 'flex', flexDirection: 'column', gap: 8, zIndex: 9 }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            {CATEGORIES.map(cat => {
              const active = activeCategories.includes(cat)
              const color = CAT_COLORS[cat]
              return (
                <button key={cat} onClick={() => toggleCategory(cat)} style={{ padding: '5px 12px', borderRadius: 4, border: `1px solid ${active ? color : 'var(--border2)'}`, background: active ? `${color}22` : 'transparent', color: active ? color : 'var(--text3)', fontSize: 12, fontFamily: 'DM Mono, monospace', textTransform: 'uppercase', cursor: 'pointer' }}>{cat}</button>
              )
            })}
          </div>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            <button onClick={() => setVerifiedOnly(v => !v)} style={{ padding: '5px 12px', borderRadius: 4, border: `1px solid ${verifiedOnly ? '#44cc88' : 'var(--border2)'}`, background: verifiedOnly ? 'rgba(68,204,136,0.15)' : 'transparent', color: verifiedOnly ? '#44cc88' : 'var(--text3)', fontSize: 12, fontFamily: 'DM Mono, monospace', cursor: 'pointer' }}>✓ verified only</button>
            <input type="text" placeholder="search themes, countries..." value={searchQuery} onChange={e => setSearchQuery(e.target.value)}
              style={{ flex: 1, background: 'var(--bg3)', border: '1px solid var(--border2)', borderRadius: 4, padding: '5px 10px', color: 'var(--text)', fontSize: 12, fontFamily: 'DM Mono, monospace', outline: 'none' }} />
          </div>
          <div style={{ fontSize: 10, fontFamily: 'DM Mono, monospace', color: 'var(--text3)' }}>
            {pinCount} countries · updated {formatTime(lastUpdated)}
            {searchQuery && <span style={{ color: 'var(--accent)', marginLeft: 8 }}>{filteredPins.length} matches</span>}
          </div>
        </div>
      )}

      {/* Main content */}
      <div style={{ flex: 1, position: 'relative', overflow: 'hidden' }}>
        <WorldMap pins={filteredPins} onPinClick={handlePinClick} selectedPin={selectedPin} />

        {/* Connecting overlay */}
        {status === 'connecting' && (
          <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(8,11,15,0.8)' }}>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: 13, fontFamily: 'DM Mono, monospace', color: 'var(--text3)', marginBottom: 8 }}>Connecting to feed...</div>
            </div>
          </div>
        )}

        {/* Legend — desktop only */}
        {!mobile && (
          <div style={{ position: 'absolute', bottom: 20, left: 20, background: 'rgba(13,17,23,0.85)', border: '1px solid var(--border)', borderRadius: 8, padding: '10px 14px', display: 'flex', gap: 12, flexWrap: 'wrap' }}>
            {Object.entries(CAT_COLORS).map(([cat, color]) => (
              <div key={cat} style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                <div style={{ width: 7, height: 7, borderRadius: '50%', background: color }} />
                <span style={{ fontSize: 10, fontFamily: 'DM Mono, monospace', color: 'var(--text3)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>{cat}</span>
              </div>
            ))}
          </div>
        )}

        {/* Mobile: bottom sheet handle */}
        {mobile && (
          <div
            onClick={() => setSheetOpen(o => !o)}
            style={{ position: 'absolute', bottom: 0, left: 0, right: 0, background: 'var(--bg2)', borderTop: '1px solid var(--border)', padding: '10px 16px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', cursor: 'pointer', zIndex: 20 }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <div style={{ width: 32, height: 3, borderRadius: 2, background: 'var(--border2)', margin: '0 auto' }} />
            </div>
            <div style={{ fontSize: 11, fontFamily: 'DM Mono, monospace', color: 'var(--text2)' }}>
              {selectedPin ? selectedPin.locationName?.split(',')[0] : `${pinCount} countries`}
            </div>
            <div style={{ fontSize: 11, fontFamily: 'DM Mono, monospace', color: 'var(--text3)' }}>
              {sheetOpen ? '↓' : '↑'} stories
            </div>
          </div>
        )}

        {/* Mobile: bottom sheet */}
        {mobile && sheetOpen && (
          <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: '70vh', background: 'var(--bg2)', borderTop: '1px solid var(--border)', zIndex: 30, animation: 'slideUp 0.3s ease', overflowY: 'auto', display: 'flex', flexDirection: 'column' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 16px', borderBottom: '1px solid var(--border)', flexShrink: 0 }}>
              <div style={{ fontSize: 13, fontWeight: 600, fontFamily: 'Syne, sans-serif', color: 'var(--text)' }}>
                {selectedPin ? selectedPin.locationName || selectedPin.countryCode : 'Global feed'}
              </div>
              <button onClick={() => setSheetOpen(false)} style={{ background: 'none', border: 'none', color: 'var(--text3)', cursor: 'pointer', fontSize: 20, padding: 4 }}>×</button>
            </div>
            <div style={{ flex: 1, overflowY: 'auto' }}>
              <StoryPanel pins={filteredPins} selectedPin={selectedPin} onClose={() => { setSelectedPin(null); setSheetOpen(false) }} onCountryClick={handlePinClick} mobileInline={true} />
            </div>
          </div>
        )}

        {/* Desktop: sidebar */}
        {!mobile && (
          <div style={{ position: 'absolute', top: 0, right: 0, bottom: 0, width: 300, background: 'var(--bg2)', borderLeft: '1px solid var(--border)', overflowY: 'auto', display: 'flex', flexDirection: 'column' }}>
            <StoryPanel pins={filteredPins} selectedPin={selectedPin} onClose={() => setSelectedPin(null)} onCountryClick={handlePinClick} />
          </div>
        )}
      </div>
    </div>
  )
}
