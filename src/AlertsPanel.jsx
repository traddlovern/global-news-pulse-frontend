import { useState, useEffect } from 'react'

const CAT_COLORS = {
  conflict: '#ff4444', politics: '#4488ff', economy: '#ffaa00',
  climate: '#44cc88', tech: '#aa66ff', diplomacy: '#ff8844', general: '#668899',
}

export default function AlertsPanel({ pins, onCountryClick }) {
  const [dismissed, setDismissed] = useState(new Set())
  const [blink, setBlink] = useState(false)

  const alerts = pins
    .filter(p => p.isAlert && !dismissed.has(p.countryCode))
    .sort((a, b) => b.spikeScore - a.spikeScore)

  const risingFast = pins
    .filter(p => !p.isAlert && p.spikeScore > 40 && !dismissed.has(p.countryCode))
    .sort((a, b) => b.spikeScore - a.spikeScore)
    .slice(0, 5)

  useEffect(() => {
    if (!alerts.length) return
    const t = setInterval(() => setBlink(b => !b), 800)
    return () => clearInterval(t)
  }, [alerts.length])

  if (!alerts.length && !risingFast.length) return (
    <div style={{ padding: '12px 16px', borderBottom: '1px solid var(--border)' }}>
      <div style={{ fontSize: 11, fontFamily: 'DM Mono, monospace', color: 'var(--text3)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
        No active alerts
      </div>
      <div style={{ fontSize: 10, color: 'var(--text3)', marginTop: 4 }}>
        Monitoring {pins.length} countries
      </div>
    </div>
  )

  return (
    <div style={{ borderBottom: '1px solid var(--border)' }}>
      {alerts.length > 0 && (
        <div style={{ padding: '8px 0' }}>
          <div style={{ padding: '4px 16px 8px', display: 'flex', alignItems: 'center', gap: 8 }}>
            <div style={{
              width: 7, height: 7, borderRadius: '50%',
              background: '#ff4444',
              opacity: blink ? 1 : 0.3,
              transition: 'opacity 0.3s',
              flexShrink: 0,
            }} />
            <span style={{ fontSize: 10, fontFamily: 'DM Mono, monospace', color: '#ff4444', textTransform: 'uppercase', letterSpacing: '0.08em', fontWeight: 600 }}>
              {alerts.length} active spike{alerts.length > 1 ? 's' : ''}
            </span>
          </div>
          {alerts.map(pin => {
            const color = CAT_COLORS[pin.dominantCategory] || CAT_COLORS.general
            return (
              <div key={pin.countryCode} style={{
                padding: '8px 16px', cursor: 'pointer',
                borderLeft: '2px solid #ff4444',
                transition: 'background 0.15s',
              }}
                onClick={() => onCountryClick(pin)}
                onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,68,68,0.06)'}
                onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 12, fontWeight: 500, color: 'var(--text)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {pin.locationName || pin.countryCode}
                    </div>
                    <div style={{ fontSize: 10, color, fontFamily: 'DM Mono, monospace', marginTop: 2 }}>
                      {pin.dominantCategory} · {pin.storyCount} events
                    </div>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 3, flexShrink: 0 }}>
                    <div style={{ fontSize: 11, fontFamily: 'DM Mono, monospace', fontWeight: 600, color: '#ff4444' }}>
                      +{pin.spikeScore}%
                    </div>
                    <div style={{ fontSize: 10, fontFamily: 'DM Mono, monospace', color: 'var(--text3)' }}>
                      score {pin.score}
                    </div>
                  </div>
                  <button onClick={e => { e.stopPropagation(); setDismissed(d => new Set([...d, pin.countryCode])) }}
                    style={{ background: 'none', border: 'none', color: 'var(--text3)', cursor: 'pointer', fontSize: 14, padding: '0 0 0 4px', flexShrink: 0 }}>×</button>
                </div>
                {pin.topStories?.[0]?.headline && (
                  <div style={{ fontSize: 11, color: 'var(--text2)', lineHeight: 1.4, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {pin.topStories[0].headline}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}

      {risingFast.length > 0 && (
        <div style={{ padding: '8px 0', borderTop: alerts.length ? '1px solid var(--border)' : 'none' }}>
          <div style={{ padding: '4px 16px 8px' }}>
            <span style={{ fontSize: 10, fontFamily: 'DM Mono, monospace', color: '#ffaa00', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
              Rising
            </span>
          </div>
          {risingFast.map(pin => {
            const color = CAT_COLORS[pin.dominantCategory] || CAT_COLORS.general
            return (
              <div key={pin.countryCode} style={{
                padding: '6px 16px', cursor: 'pointer',
                borderLeft: '2px solid #ffaa00',
                transition: 'background 0.15s',
              }}
                onClick={() => onCountryClick(pin)}
                onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,170,0,0.06)'}
                onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 11, color: 'var(--text)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {pin.locationName || pin.countryCode}
                    </div>
                    <div style={{ fontSize: 10, color, fontFamily: 'DM Mono, monospace', marginTop: 1 }}>{pin.dominantCategory}</div>
                  </div>
                  <div style={{ fontSize: 11, fontFamily: 'DM Mono, monospace', color: '#ffaa00', flexShrink: 0 }}>
                    +{pin.spikeScore}%
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
