'use client'
import { useState, useRef } from 'react'

export default function Upload({ onAnalyze, error }) {
  const [dragging, setDragging] = useState(false)
  const [preview, setPreview] = useState(null)
  const [file, setFile] = useState(null)
  const inputRef = useRef(null)

  function pick(f) {
    if (!f || !f.type.startsWith('image/')) return
    setFile(f)
    setPreview(URL.createObjectURL(f))
  }

  return (
    <div className="fade-up" style={{ maxWidth: 600, margin: '0 auto' }}>
      {!preview ? (
        <div
          onDrop={e => { e.preventDefault(); setDragging(false); pick(e.dataTransfer.files[0]) }}
          onDragOver={e => { e.preventDefault(); setDragging(true) }}
          onDragLeave={() => setDragging(false)}
          onClick={() => inputRef.current?.click()}
          style={{
            borderRadius: 24, border: `2px dashed ${dragging ? '#6366f1' : '#1e293b'}`,
            background: dragging ? 'rgba(99,102,241,0.08)' : 'transparent',
            cursor: 'pointer', padding: '80px 32px', textAlign: 'center',
            transition: 'all 0.25s ease',
          }}
        >
          <input ref={inputRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={e => pick(e.target.files[0])} />
          <div style={{
            width: 72, height: 72, borderRadius: 16, background: 'rgba(255,255,255,0.04)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            margin: '0 auto 24px', fontSize: 32,
          }}>
            {dragging ? '🖼️' : '📤'}
          </div>
          <p style={{ fontSize: 18, fontWeight: 600, color: '#e2e8f0', marginBottom: 8 }}>
            {dragging ? 'Drop it!' : 'Drop your image here'}
          </p>
          <p style={{ color: '#475569', fontSize: 14 }}>
            or <span style={{ color: '#818cf8', textDecoration: 'underline' }}>browse files</span> · JPEG, PNG, WebP · Max 15MB
          </p>
          <div style={{ display: 'flex', justifyContent: 'center', gap: 24, marginTop: 32 }}>
            {['😊 Happy faces', '📝 Text images', '🌿 Scenes'].map(t => (
              <span key={t} style={{ fontSize: 12, color: '#334155' }}>{t}</span>
            ))}
          </div>
        </div>
      ) : (
        <div className="glass" style={{ borderRadius: 24, overflow: 'hidden' }}>
          <div style={{ position: 'relative' }}>
            <img src={preview} alt="Preview" style={{ width: '100%', maxHeight: 320, objectFit: 'contain', background: 'rgba(0,0,0,0.3)' }} />
            <button
              onClick={() => { setPreview(null); setFile(null) }}
              style={{
                position: 'absolute', top: 12, right: 12, width: 32, height: 32,
                borderRadius: '50%', background: 'rgba(0,0,0,0.6)', border: 'none',
                color: '#cbd5e1', cursor: 'pointer', fontSize: 14, display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}
            >✕</button>
          </div>
          <div style={{ padding: '20px 24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16 }}>
            <div>
              <p style={{ color: '#e2e8f0', fontSize: 14, fontWeight: 500 }}>{file?.name}</p>
              <p style={{ color: '#475569', fontSize: 12, marginTop: 2 }}>{file && (file.size / 1024).toFixed(1)} KB</p>
            </div>
            <button
              onClick={() => onAnalyze(file)}
              style={{
                padding: '12px 28px', borderRadius: 12, border: 'none', cursor: 'pointer',
                background: 'linear-gradient(135deg,#6366f1,#818cf8)', color: '#fff',
                fontWeight: 600, fontSize: 14, letterSpacing: '0.02em',
                boxShadow: '0 0 24px rgba(99,102,241,0.4)', transition: 'transform 0.15s',
              }}
              onMouseDown={e => e.currentTarget.style.transform = 'scale(0.96)'}
              onMouseUp={e => e.currentTarget.style.transform = 'scale(1)'}
            >
              Analyze Image →
            </button>
          </div>
        </div>
      )}

      {error && (
        <div style={{
          marginTop: 16, padding: '14px 18px', borderRadius: 12,
          background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.2)',
          color: '#fca5a5', fontSize: 14,
        }}>
          ⚠️ {error}
        </div>
      )}
    </div>
  )
}
