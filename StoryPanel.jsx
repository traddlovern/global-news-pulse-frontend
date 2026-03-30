import { useState } from 'react'

const CAT_COLORS = {
  conflict:  '#ff4444',
  politics:  '#4488ff',
  economy:   '#ffaa00',
  climate:   '#44cc88',
  tech:      '#aa66ff',
  diplomacy: '#ff8844',
  general:   '#668899',
}

const SENTIMENT_ICONS = { positive: '↑', negative: '↓', neutral: '–' }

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

function StoryCard({ story, index }) {
  const color = CAT_COLORS[story.category] || CAT_COLORS.general
  const sentIcon = SENTIMENT_ICONS[story.sentiment] || '–'
  const sentColor = story.sentiment === 'positive' ? '#44cc88' : story.sentiment === 'negative' ? '#ff4444' : 'var(--text3)'

  return (
    <a
      href={story.sourceUrl || '#'}
      target="_blank"
      rel="noopener noreferrer"
      style={{ textDecoration: 'none', display: 'block' }}
    >
      <div style={{
        padding: '12px 16px',
        borderBottom: '1px solid var(--border)',
        cursor: 'pointer',
        transition: 'background 0.15s',
        position: 'relative',
      }}
        onMouseEnter={e => e.currentTarget.style.background = 'var(--bg3)'}
        onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
          <span style={{
            fontSize: 9, fontFamily: 'DM Mono, monospace', fontWeight: 500,
            textTransform: 'uppercase', letterSpacing: '0.1em',
            color, background: `${color}18`, padding: '2px 6px', borderRadius: 3
          }}>{story.category}</span>
          <span style={{ fontSize: 10, color: sentColor, fontFamily: 'DM Mono, monospace' }}>{sentIcon}</span>
          <span style={{ fontSize: 10, color: 'var(--text3)', fontFamily: 'DM Mono, monospace', marginLeft: 'auto' }}>
            {story.numArticles} art.
          </span>
        </div>

        <div style={{ fontSize: 13, color: 'var(--text)', lineHeight: 1.4, marginBottom: 8, fontWeight: 400 }}>
          {story.headline}
        </div>

        {story.scoreBreakdown && (
          <div style={{ marginTop: 8 }}>
            <ScoreBar label="Vol" value={story.scoreBreakdown.volume} color="#4488ff" />
            <ScoreBar label="Tone" value={story.scoreBreakdown.tone} color="#ffaa00" />
            <ScoreBar label="Reach" value={story.scoreBreakdown.reach} color="#44cc88" />
          </div>
        )}

        {story.sourceName && (
          <div style={{ fontSize: 10, color: 'var(--text3)', marginTop: 6 }}>{story.sourceName}</div>
        )}
      </div>
    </a>
  )
}

export default function StoryPanel({ pins, selectedPin, onClose }) {
  const [tab, setTab] = useState('stories') // stories | breakdown

  const displayPin = selectedPin
  const stories = displayPin?.topStories || []
  const globalTop = [...pins].sort((a, b) => b.score - a.score).slice(0, 15)

  const tabStyle = (active) => ({
    padding: '8px 14px',
    fontSize: 11,
    fontFamily: 'DM Mono, monospace',
    textTransform: 'uppercase',
    letterSpacing: '0.08em',
    cursor: 'pointer',
    color: active ? 'var(--accent)' : 'var(--text3)',
    borderBottom: active ? '1px solid var(--accent)' : '1px solid transparent',
    background: 'none',
    border: 'none',
    borderBottom: active ? '2px solid var(--accent)' : '2px solid transparent',
  })

  return (
    <div style={{
      width: 300,
      height: '100%',
      background: 'var(--bg2)',
      borderLeft: '1px solid var(--border)',
      display: 'flex',
      flexDirection: 'column',
      flexShrink: 0,
    }}>
      {/* Panel header */}
      <div style={{ padding: '14px 16px 0', borderBottom: '1px solid var(--border)' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
          <div>
            <div style={{ fontSize: 13, fontWeight: 600, fontFamily: 'Syne, sans-serif', color: 'var(--text)' }}>
              {displayPin ? displayPin.locationName || displayPin.countryCode : 'Global feed'}
            </div>
            {displayPin && (
              <div style={{ fontSize: 10, color: 'var(--text3)', fontFamily: 'DM Mono, monospace', marginTop: 2 }}>
                {displayPin.storyCount} events · score {displayPin.score}
              </div>
            )}
          </div>
          {displayPin && (
            <button onClick={onClose} style={{
              background: 'none', border: 'none', color: 'var(--text3)',
              cursor: 'pointer', fontSize: 18, lineHeight: 1, padding: 4
            }}>×</button>
          )}
        </div>

        {displayPin && (
          <div style={{ display: 'flex', gap: 0 }}>
            <button style={tabStyle(tab === 'stories')} onClick={() => setTab('stories')}>Stories</button>
            <button style={tabStyle(tab === 'breakdown')} onClick={() => setTab('breakdown')}>Breakdown</button>
          </div>
        )}
      </div>

      {/* Content */}
      <div style={{ flex: 1, overflowY: 'auto' }}>
        {displayPin && tab === 'breakdown' ? (
          <div style={{ padding: 16 }}>
            <div style={{ marginBottom: 16 }}>
              <div style={{ fontSize: 11, color: 'var(--text3)', fontFamily: 'DM Mono, monospace', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 8 }}>Category mix</div>
              {Object.entries(displayPin.categoryBreakdown || {})
                .sort((a, b) => b[1] - a[1])
                .map(([cat, count]) => (
                  <div key={cat} style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
                    <div style={{ width: 8, height: 8, borderRadius: '50%', background: CAT_COLORS[cat] || '#668899', flexShrink: 0 }} />
                    <span style={{ fontSize: 12, color: 'var(--text2)', flex: 1 }}>{cat}</span>
                    <span style={{ fontSize: 11, fontFamily: 'DM Mono, monospace', color: 'var(--text3)' }}>{count}</span>
                  </div>
                ))}
            </div>
            <div>
              <div style={{ fontSize: 11, color: 'var(--text3)', fontFamily: 'DM Mono, monospace', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 8 }}>Stats</div>
              {[
                ['Total articles', displayPin.totalArticles?.toLocaleString()],
                ['Total mentions', displayPin.totalMentions?.toLocaleString()],
                ['Story count', displayPin.storyCount],
                ['Top score', displayPin.score],
              ].map(([label, val]) => (
                <div key={label} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                  <span style={{ fontSize: 12, color: 'var(--text2)' }}>{label}</span>
                  <span style={{ fontSize: 12, fontFamily: 'DM Mono, monospace', color: 'var(--text)' }}>{val}</span>
                </div>
              ))}
            </div>
          </div>
        ) : displayPin ? (
          stories.map((s, i) => <StoryCard key={s.id || i} story={s} index={i} />)
        ) : (
          /* Global leaderboard */
          globalTop.map((pin, i) => {
            const color = CAT_COLORS[pin.dominantCategory] || CAT_COLORS.general
            return (
              <div key={pin.countryCode || i} style={{
                padding: '10px 16px',
                borderBottom: '1px solid var(--border)',
                display: 'flex', alignItems: 'center', gap: 10
              }}>
                <span style={{ fontSize: 10, color: 'var(--text3)', fontFamily: 'DM Mono, monospace', width: 18, textAlign: 'right', flexShrink: 0 }}>{i + 1}</span>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 12, color: 'var(--text)', fontWeight: 500, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {pin.locationName || pin.countryCode}
                  </div>
                  <div style={{ fontSize: 10, color, fontFamily: 'DM Mono, monospace', marginTop: 2 }}>{pin.dominantCategory}</div>
                </div>
                <div style={{
                  fontSize: 13, fontFamily: 'DM Mono, monospace', fontWeight: 500,
                  color: '#fff', background: color, padding: '2px 7px', borderRadius: 4, flexShrink: 0
                }}>{pin.score}</div>
              </div>
            )
          })
        )}
      </div>
    </div>
  )
}
