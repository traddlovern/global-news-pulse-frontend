import { useState } from 'react'
import AlertsPanel from './AlertsPanel.jsx'
const CAT_COLORS = {
  conflict: '#ff4444', politics: '#4488ff', economy: '#ffaa00',
  climate: '#44cc88', tech: '#aa66ff', diplomacy: '#ff8844', general: '#668899',
}
function ScoreBar({ label, value, color }) {
  return (
    <div style={{ marginBottom: 6 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 3 }}>
        <span style={{ fontSize: 10, color: 'var(--text3)', fontFamily: 'DM Mono, monospace', textTransform: 'uppercase', letterSpacing: '0.08em' }}>{label}</span>
        <span style={{ fontSize: 10, color, fontFamily: 'DM Mono, monospace' }}>{value}</span>
      </div>
      <div style={{ height: 2, background: 'var(--bg3)', borderRadius: 1 }}>
        <div style={{ height: '100%', width: `${value}%`, background: color, borderRadius: 1, transition: 'width 0.4s ease' }} />
      </div>
    </div>
  )
}
export default function StoryPanel({ pins, selectedPin, onClose, onCountryClick }) {
  const [tab, setTab] = useState('stories')
  const [storyIndex, setStoryIndex] = useState(0)
  const [lastPin, setLastPin] = useState(null)
  if (selectedPin !== lastPin) { setLastPin(selectedPin); setStoryIndex(0) }
  const stories = selectedPin?.topStories || []
  const globalTop = [...pins].sort((a, b) => b.score - a.score).slice(0, 15)
  const story = stories[storyIndex]
  const total = stories.length
  const tabStyle = (active) => ({
    padding: '8px 14px', fontSize: 11, fontFamily: 'DM Mono, monospace',
    textTransform: 'uppercase', letterSpacing: '0.08em', cursor: 'pointer',
    color: active ? 'var(--accent)' : 'var(--text3)', background: 'none', border: 'none',
    borderBottom: active ? '2px solid var(--accent)' : '2px solid transparent',
  })
  const sentColor = story?.sentiment === 'positive' ? '#44cc88' : story?.sentiment === 'negative' ? '#ff4444' : 'var(--text3)'
  const sentIcon = story?.sentiment === 'positive' ? '↑' : story?.sentiment === 'negative' ? '↓' : '-'
  const color = CAT_COLORS[story?.category] || CAT_COLORS.general
  return (
    <div style={{ width: 300, height: '100%', background: 'var(--bg2)', borderLeft: '1px solid var(--border)', display: 'flex', flexDirection: 'column', flexShrink: 0 }}>
      <div style={{ padding: '14px 16px 0', borderBottom: '1px solid var(--border)' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
          <div>
            <div style={{ fontSize: 13, fontWeight: 600, fontFamily: 'Syne, sans-serif', color: 'var(--text)' }}>
              {selectedPin ? selectedPin.locationName || selectedPin.countryCode : 'Global feed'}
            </div>
            {selectedPin && <div style={{ fontSize: 10, color: 'var(--text3)', fontFamily: 'DM Mono, monospace', marginTop: 2 }}>{selectedPin.storyCount} events · score {selectedPin.score}</div>}
          </div>
          {selectedPin && (
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <a
            href={`https://global-news-pulse-backend.onrender.com/briefing/${selectedPin.countryCode}`}
            target="_blank"
            rel="noopener noreferrer"
            style={{ fontSize: 10, fontFamily: 'DM Mono, monospace', color: 'var(--accent)', background: 'rgba(0,212,255,0.1)', border: '1px solid rgba(0,212,255,0.3)', borderRadius: 4, padding: '3px 8px', textDecoration: 'none', flexShrink: 0 }}
          >
            PDF briefing
          </a>
          <button onClick={onClose} style={{ background: 'none', border: 'none', color: 'var(--text3)', cursor: 'pointer', fontSize: 18, lineHeight: 1, padding: 4 }}>x</button>
        </div>
      )}
        </div>
        {selectedPin && <div style={{ display: 'flex' }}>
          <button style={tabStyle(tab === 'stories')} onClick={() => setTab('stories')}>Stories</button>
          <button style={tabStyle(tab === 'breakdown')} onClick={() => setTab('breakdown')}>Breakdown</button>
          <button style={tabStyle(tab === 'reliefweb')} onClick={() => setTab('reliefweb')}>
            UN {selectedPin?.reliefweb?.activeCrises?.length > 0 ? '🔴' : ''}
          </button>
        </div>}
      </div>
      <AlertsPanel pins={pins} onCountryClick={onCountryClick} />
      <div style={{ flex: 1, overflowY: 'auto' }}>
        {selectedPin && tab === 'stories' && story ? (
          <div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 16px', borderBottom: '1px solid var(--border)', background: 'var(--bg3)' }}>
              <button onClick={() => setStoryIndex(i => Math.max(0, i - 1))} disabled={storyIndex === 0} style={{ background: 'none', border: '1px solid var(--border2)', borderRadius: 4, color: 'var(--text)', cursor: storyIndex === 0 ? 'default' : 'pointer', padding: '4px 10px', fontSize: 13, opacity: storyIndex === 0 ? 0.3 : 1 }}>prev</button>
              <span style={{ fontSize: 11, fontFamily: 'DM Mono, monospace', color: 'var(--text3)' }}>story <span style={{ color: 'var(--text)' }}>{storyIndex + 1}</span> of <span style={{ color: 'var(--text)' }}>{total}</span></span>
              <button onClick={() => setStoryIndex(i => Math.min(total - 1, i + 1))} disabled={storyIndex === total - 1} style={{ background: 'none', border: '1px solid var(--border2)', borderRadius: 4, color: 'var(--text)', cursor: storyIndex === total - 1 ? 'default' : 'pointer', padding: '4px 10px', fontSize: 13, opacity: storyIndex === total - 1 ? 0.3 : 1 }}>next</button>
            </div>
            <div style={{ padding: 16 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
                <span style={{ fontSize: 9, fontFamily: 'DM Mono, monospace', fontWeight: 500, textTransform: 'uppercase', letterSpacing: '0.1em', color, background: color + '18', padding: '2px 6px', borderRadius: 3 }}>{story.category}</span>
                <span style={{ fontSize: 11, color: sentColor, fontFamily: 'DM Mono, monospace' }}>{sentIcon} {story.sentiment}</span>
              </div>
              <div style={{ fontSize: 14, color: 'var(--text)', lineHeight: 1.5, marginBottom: 10, fontWeight: 500 }}>{story.headline}</div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16, flexWrap: 'wrap' }}>
                {story.sourceName && (
                  <span style={{ fontSize: 11, color: 'var(--accent)', fontFamily: 'DM Mono, monospace', background: 'rgba(0,212,255,0.08)', padding: '2px 8px', borderRadius: 3 }}>
                    {story.sourceName}
                  </span>
                )}
                {story.sourceTier && (
                  <span style={{
                    fontSize: 9, fontFamily: 'DM Mono, monospace', fontWeight: 600,
                    textTransform: 'uppercase', letterSpacing: '0.08em',
                    padding: '2px 6px', borderRadius: 3,
                    background: story.sourceTier === 1 ? 'rgba(68,204,136,0.15)'
                      : story.sourceTier === 2 ? 'rgba(68,136,255,0.15)'
                      : story.sourceTier === 'penalized' ? 'rgba(255,68,68,0.15)'
                      : 'rgba(255,255,255,0.06)',
                    color: story.sourceTier === 1 ? '#44cc88'
                      : story.sourceTier === 2 ? '#4488ff'
                      : story.sourceTier === 'penalized' ? '#ff4444'
                      : 'var(--text3)',
                  }}>
                    {story.sourceTier === 1 ? 'tier 1 — verified'
                      : story.sourceTier === 2 ? 'tier 2 — reputable'
                      : story.sourceTier === 'penalized' ? 'low quality'
                      : 'unverified'}
                  </span>
                )}
                {story.sourceUrl && (
                  <span style={{ fontSize: 10, color: 'var(--text3)', fontFamily: 'DM Mono, monospace', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {(() => { try { return new URL(story.sourceUrl).hostname.replace('www.','') } catch { return '' } })()}
                  </span>
                )}
              </div>
              <div style={{ marginBottom: 16 }}>
                <ScoreBar label="Corroboration" value={story.scoreBreakdown?.corroboration || 0} color="#4488ff" />
                <ScoreBar label="Threat signal" value={story.scoreBreakdown?.threat || 0} color="#ff4444" />
                <ScoreBar label="Actor significance" value={story.scoreBreakdown?.actor || 0} color="#ffaa00" />
                <ScoreBar label="Volume" value={story.scoreBreakdown?.volume || 0} color="#44cc88" />
              </div>
              {story.sourceUrl && (
                <a href={story.sourceUrl} target="_blank" rel="noopener noreferrer" style={{ display: 'block', textAlign: 'center', padding: '10px', background: 'var(--bg3)', border: '1px solid var(--border2)', borderRadius: 6, color: 'var(--accent)', fontSize: 12, fontFamily: 'DM Mono, monospace', textDecoration: 'none' }}>
                  Read source article
                </a>
              )}
            </div>
            <div style={{ borderTop: '1px solid var(--border)', paddingBottom: 8 }}>
              <div style={{ fontSize: 10, color: 'var(--text3)', fontFamily: 'DM Mono, monospace', textTransform: 'uppercase', letterSpacing: '0.08em', padding: '8px 16px' }}>All stories</div>
              {stories.map((s, i) => {
                const sc = CAT_COLORS[s.category] || CAT_COLORS.general
                return (
                  <div key={i} onClick={() => setStoryIndex(i)} style={{ padding: '8px 16px', cursor: 'pointer', background: i === storyIndex ? 'var(--bg3)' : 'transparent', borderLeft: i === storyIndex ? '2px solid ' + sc : '2px solid transparent', transition: 'all 0.15s' }}
                    onMouseEnter={e => { if (i !== storyIndex) e.currentTarget.style.background = 'rgba(255,255,255,0.03)' }}
                    onMouseLeave={e => { if (i !== storyIndex) e.currentTarget.style.background = 'transparent' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <div style={{ width: 6, height: 6, borderRadius: '50%', background: sc, flexShrink: 0 }} />
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ fontSize: 11, color: i === storyIndex ? 'var(--text)' : 'var(--text2)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{s.headline}</div>
                        {s.sourceName && <div style={{ fontSize: 10, color: 'var(--text3)', fontFamily: 'DM Mono, monospace', marginTop: 2 }}>{s.sourceName}</div>}
                      </div>
                      <span style={{ fontSize: 10, fontFamily: 'DM Mono, monospace', color: 'var(--text3)', flexShrink: 0 }}>{s.score}</span>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        ) : selectedPin && tab === 'reliefweb' ? (
          <div style={{ padding: 16 }}>
            {selectedPin.reliefweb?.activeCrises?.length > 0 && (
              <div style={{ marginBottom: 20 }}>
                <div style={{ fontSize: 11, color: '#ff4444', fontFamily: 'DM Mono, monospace', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 10 }}>
                  Active UN crises
                </div>
                {selectedPin.reliefweb.activeCrises.map((c, i) => (
                  <a key={i} href={c.url} target="_blank" rel="noopener noreferrer" style={{ textDecoration: 'none', display: 'block', marginBottom: 10, padding: 10, background: 'rgba(255,68,68,0.06)', border: '1px solid rgba(255,68,68,0.2)', borderRadius: 6 }}>
                    <div style={{ fontSize: 12, color: 'var(--text)', fontWeight: 500, marginBottom: 4 }}>{c.name}</div>
                    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                      {c.types.map(t => (
                        <span key={t} style={{ fontSize: 10, fontFamily: 'DM Mono, monospace', color: '#ff4444', background: 'rgba(255,68,68,0.1)', padding: '1px 6px', borderRadius: 3 }}>{t}</span>
                      ))}
                    </div>
                  </a>
                ))}
              </div>
            )}
            {selectedPin.reliefweb?.recentReports?.length > 0 && (
              <div>
                <div style={{ fontSize: 11, color: 'var(--text3)', fontFamily: 'DM Mono, monospace', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 10 }}>
                  UN situation reports
                </div>
                {selectedPin.reliefweb.recentReports.map((r, i) => (
                  <a key={i} href={r.url} target="_blank" rel="noopener noreferrer" style={{ textDecoration: 'none', display: 'block', marginBottom: 8, padding: 10, background: 'var(--bg3)', borderRadius: 6 }}>
                    <div style={{ fontSize: 12, color: 'var(--text)', lineHeight: 1.4, marginBottom: 4 }}>{r.title}</div>
                    <div style={{ fontSize: 10, fontFamily: 'DM Mono, monospace', color: 'var(--text3)' }}>
                      {r.sources?.join(', ')} · {r.format}
                    </div>
                  </a>
                ))}
              </div>
            )}
            {!selectedPin.reliefweb?.activeCrises?.length && !selectedPin.reliefweb?.recentReports?.length && (
              <div style={{ fontSize: 12, color: 'var(--text3)', textAlign: 'center', paddingTop: 20 }}>
                No active UN crises for this country
              </div>
            )}
          </div>
        ) : selectedPin && tab === 'breakdown' ? (
          <div style={{ padding: 16 }}>
            <div style={{ fontSize: 11, color: 'var(--text3)', fontFamily: 'DM Mono, monospace', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 8 }}>Category mix</div>
            {Object.entries(selectedPin.categoryBreakdown || {}).sort((a, b) => b[1] - a[1]).map(([catName, count]) => (
              <div key={catName} style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
                <div style={{ width: 8, height: 8, borderRadius: '50%', background: CAT_COLORS[catName] || '#668899', flexShrink: 0 }} />
                <span style={{ fontSize: 12, color: 'var(--text2)', flex: 1 }}>{catName}</span>
                <span style={{ fontSize: 11, fontFamily: 'DM Mono, monospace', color: 'var(--text3)' }}>{count}</span>
              </div>
            ))}
            <div style={{ marginTop: 16 }}>
              {[['Total articles', selectedPin.totalArticles?.toLocaleString()], ['Total mentions', selectedPin.totalMentions?.toLocaleString()], ['Story count', selectedPin.storyCount], ['Top score', selectedPin.score]].map(([label, val]) => (
                <div key={label} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                  <span style={{ fontSize: 12, color: 'var(--text2)' }}>{label}</span>
                  <span style={{ fontSize: 12, fontFamily: 'DM Mono, monospace', color: 'var(--text)' }}>{val}</span>
                </div>
              ))}
            </div>
          </div>
        ) : (
          globalTop.map((pin, i) => {
            const pc = CAT_COLORS[pin.dominantCategory] || CAT_COLORS.general
            return (
              <div key={pin.countryCode || i} style={{ padding: '10px 16px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', gap: 10 }}>
                <span style={{ fontSize: 10, color: 'var(--text3)', fontFamily: 'DM Mono, monospace', width: 18, textAlign: 'right', flexShrink: 0 }}>{i + 1}</span>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 12, color: 'var(--text)', fontWeight: 500, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{pin.locationName || pin.countryCode}</div>
                  <div style={{ fontSize: 10, color: pc, fontFamily: 'DM Mono, monospace', marginTop: 2 }}>{pin.dominantCategory}</div>
                </div>
                <div style={{ fontSize: 13, fontFamily: 'DM Mono, monospace', fontWeight: 500, color: '#fff', background: pc, padding: '2px 7px', borderRadius: 4, flexShrink: 0 }}>{pin.score}</div>
              </div>
            )
          })
        )}
      </div>
    </div>
  )
}