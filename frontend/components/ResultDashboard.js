'use client'
import { useState, useEffect } from 'react'

const COLORS = { GOOD: '#22c55e', BAD: '#ef4444', NEUTRAL: '#94a3b8' }
const EMOJIS = { GOOD: '😊', BAD: '😡', NEUTRAL: '😐' }
const BG     = { GOOD: 'rgba(34,197,94,0.1)', BAD: 'rgba(239,68,68,0.1)', NEUTRAL: 'rgba(148,163,184,0.1)' }
const BORDER = { GOOD: 'rgba(34,197,94,0.25)', BAD: 'rgba(239,68,68,0.25)', NEUTRAL: 'rgba(148,163,184,0.2)' }

export default function ResultDashboard({ result, previewUrl, onReset }) {
  const [barWidth, setBarWidth] = useState(0)
  useEffect(() => { setTimeout(() => setBarWidth(result.confidence), 300) }, [result.confidence])

  const color   = COLORS[result.result]
  const scores  = result.scores  || {}
  const details = result.details || {}

  return (
    <div className="fade-up" style={{ maxWidth: 1000, margin: '0 auto' }}>

      {/* Top row: image + verdict */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.6fr', gap: 20, marginBottom: 20 }}>
        <div className="glass" style={{ borderRadius: 20, overflow: 'hidden', minHeight: 220 }}>
          {previewUrl && <img src={previewUrl} alt="Analyzed" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />}
        </div>

        <div style={{ borderRadius: 20, background: BG[result.result], border: `1px solid ${BORDER[result.result]}`, padding: '32px 28px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <div>
            <p style={{ fontSize: 13, color: '#64748b', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 12 }}>Overall Sentiment</p>
            <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 24 }}>
              <span style={{ fontSize: 52 }}>{EMOJIS[result.result]}</span>
              <span style={{ fontFamily: 'Syne,sans-serif', fontSize: 52, fontWeight: 800, color, lineHeight: 1 }}>
                {result.result}
              </span>
            </div>
            <p style={{ fontSize: 12, color: '#64748b', marginBottom: 8 }}>
              Confidence — <span style={{ color: '#e2e8f0', fontWeight: 600 }}>{result.confidence}%</span>
            </p>
            <div style={{ height: 8, borderRadius: 99, background: 'rgba(255,255,255,0.06)', overflow: 'hidden' }}>
              <div style={{
                height: '100%', borderRadius: 99,
                background: `linear-gradient(90deg,${color}88,${color})`,
                width: `${barWidth}%`, transition: 'width 1.2s cubic-bezier(0.4,0,0.2,1)',
              }} />
            </div>

            {/* Scene label badge */}
            {details.scene_label && (
              <div style={{ marginTop: 16, display: 'inline-flex', alignItems: 'center', gap: 8,
                padding: '6px 14px', borderRadius: 99,
                background: scores.scene < 0 ? 'rgba(239,68,68,0.1)' : scores.scene > 0 ? 'rgba(34,197,94,0.1)' : 'rgba(148,163,184,0.1)',
                border: `1px solid ${scores.scene < 0 ? 'rgba(239,68,68,0.2)' : scores.scene > 0 ? 'rgba(34,197,94,0.2)' : 'rgba(148,163,184,0.15)'}`,
              }}>
                <span style={{ fontSize: 12 }}>🎬</span>
                <span style={{ fontSize: 12, color: '#94a3b8' }}>Scene: </span>
                <span style={{ fontSize: 12, color: '#e2e8f0', fontWeight: 500 }}>{details.scene_label}</span>
              </div>
            )}
          </div>

          <button onClick={onReset} style={{
            marginTop: 24, padding: '10px 20px', borderRadius: 10,
            border: '1px solid rgba(255,255,255,0.1)', background: 'rgba(255,255,255,0.05)',
            color: '#94a3b8', cursor: 'pointer', fontSize: 13, transition: 'all 0.2s',
          }}
            onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.1)'}
            onMouseLeave={e => e.currentTarget.style.background = 'rgba(255,255,255,0.05)'}
          >
            ← Analyze Another Image
          </button>
        </div>
      </div>

      {/* Score breakdown */}
      <div className="glass" style={{ borderRadius: 20, padding: '24px 28px', marginBottom: 20 }}>
        <p style={{ fontSize: 13, color: '#64748b', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 20 }}>Score Breakdown</p>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 16 }}>
          <ScoreCard label="Emotion" value={scores.emotion} icon="😶" />
          <ScoreCard label="Text"    value={scores.text}    icon="📝" />
          <ScoreCard label="Quality" value={scores.quality} icon="🖼️" />
          <ScoreCard label="Scene"   value={scores.scene}   icon="🎬" />
        </div>
      </div>

      {/* Explanation + metrics */}
      <div style={{ display: 'grid', gridTemplateColumns: '1.3fr 1fr', gap: 20, marginBottom: 20 }}>
        <div className="glass" style={{ borderRadius: 20, padding: '24px 28px' }}>
          <p style={{ fontSize: 13, color: '#64748b', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 16 }}>🧠 AI Explanation</p>
          <div style={{ fontSize: 14, color: '#cbd5e1', lineHeight: 1.85, whiteSpace: 'pre-line' }}>
            {result.explanation}
          </div>
        </div>

        <div className="glass" style={{ borderRadius: 20, padding: '24px 28px' }}>
          <p style={{ fontSize: 13, color: '#64748b', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 16 }}>📊 Image Metrics</p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <Metric label="Brightness" value={details.brightness} max={255} flag={details.brightness < 50 ? 'bad' : details.brightness > 210 ? 'warn' : 'good'} />
            <Metric label="Sharpness"  value={Math.min(details.blur || 0, 500)} max={500} flag={(details.blur || 0) < 50 ? 'bad' : (details.blur || 0) < 100 ? 'warn' : 'good'} />
            <Metric label="Contrast"   value={details.contrast} max={128} flag={(details.contrast || 0) < 20 ? 'bad' : 'good'} />
          </div>

          <div style={{ marginTop: 20, padding: '12px 14px', borderRadius: 10, background: 'rgba(255,255,255,0.04)' }}>
            <span style={{ fontSize: 13, color: '#64748b' }}>Faces: </span>
            <span style={{ fontWeight: 600, color: '#e2e8f0' }}>{details.face_count ?? 0}</span>
            {details.emotions?.length > 0 && (
              <span style={{ color: '#64748b', fontSize: 12 }}> · {[...new Set(details.emotions)].join(', ')}</span>
            )}
          </div>

          {/* CLIP confidence */}
          {(details.bad_confidence > 0 || details.good_confidence > 0) && (
            <div style={{ marginTop: 12, padding: '12px 14px', borderRadius: 10, background: 'rgba(255,255,255,0.04)' }}>
              <p style={{ fontSize: 12, color: '#64748b', marginBottom: 8 }}>CLIP Scene Confidence</p>
              <div style={{ display: 'flex', gap: 12 }}>
                <span style={{ fontSize: 12, color: '#86efac' }}>✓ Good: {(details.good_confidence * 100).toFixed(0)}%</span>
                <span style={{ fontSize: 12, color: '#fca5a5' }}>✗ Bad: {(details.bad_confidence * 100).toFixed(0)}%</span>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Extracted text */}
      {details.text && (
        <div className="glass" style={{ borderRadius: 20, padding: '24px 28px' }}>
          <p style={{ fontSize: 13, color: '#64748b', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 12 }}>
            📄 Extracted Text
            <span style={{
              marginLeft: 12, fontSize: 11, padding: '2px 10px', borderRadius: 99,
              background: details.sentiment > 0 ? 'rgba(34,197,94,0.15)' : details.sentiment < 0 ? 'rgba(239,68,68,0.15)' : 'rgba(148,163,184,0.15)',
              color: details.sentiment > 0 ? '#86efac' : details.sentiment < 0 ? '#fca5a5' : '#94a3b8',
            }}>
              polarity: {details.sentiment > 0 ? '+' : ''}{(details.sentiment || 0).toFixed(2)}
            </span>
          </p>
          <p style={{ fontSize: 14, color: '#94a3b8', lineHeight: 1.7, fontFamily: 'monospace', background: 'rgba(0,0,0,0.3)', padding: '14px 16px', borderRadius: 10 }}>
            {details.text}
          </p>
        </div>
      )}
    </div>
  )
}

function ScoreCard({ label, value, icon }) {
  const color = value > 0 ? '#22c55e' : value < 0 ? '#ef4444' : '#94a3b8'
  const bg    = value > 0 ? 'rgba(34,197,94,0.08)' : value < 0 ? 'rgba(239,68,68,0.08)' : 'rgba(148,163,184,0.06)'
  return (
    <div style={{ borderRadius: 14, background: bg, border: `1px solid ${color}22`, padding: '16px 14px', textAlign: 'center' }}>
      <div style={{ fontSize: 24, marginBottom: 8 }}>{icon}</div>
      <div style={{ fontFamily: 'Syne,sans-serif', fontSize: 28, fontWeight: 700, color, lineHeight: 1 }}>
        {value > 0 ? '+' : ''}{value}
      </div>
      <div style={{ fontSize: 12, color: '#64748b', marginTop: 6 }}>{label}</div>
    </div>
  )
}

function Metric({ label, value, max, flag }) {
  const color = flag === 'good' ? '#22c55e' : flag === 'warn' ? '#f59e0b' : '#ef4444'
  const pct   = Math.min(100, Math.round(((value || 0) / max) * 100))
  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 5 }}>
        <span style={{ fontSize: 13, color: '#94a3b8' }}>{label}</span>
        <span style={{ fontSize: 13, color, fontWeight: 600 }}>{Math.round(value || 0)}</span>
      </div>
      <div style={{ height: 5, borderRadius: 99, background: 'rgba(255,255,255,0.05)', overflow: 'hidden' }}>
        <div style={{ height: '100%', width: `${pct}%`, background: color, borderRadius: 99, transition: 'width 1s ease' }} />
      </div>
    </div>
  )
}
