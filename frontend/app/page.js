'use client'
import { useState } from 'react'
import Upload from '../components/Upload'
import ResultDashboard from '../components/ResultDashboard'

export default function Home() {
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [previewUrl, setPreviewUrl] = useState(null)

  async function handleAnalyze(file) {
    setLoading(true)
    setError(null)
    setResult(null)
    setPreviewUrl(URL.createObjectURL(file))

    try {
      const fd = new FormData()
      fd.append('file', file)
      const api = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'
      const res = await fetch(`${api}/analyze`, { method: 'POST', body: fd })
      if (!res.ok) {
        const e = await res.json().catch(() => ({}))
        throw new Error(e.detail || `Error ${res.status}`)
      }
      setResult(await res.json())
    } catch (e) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }

  function handleReset() {
    setResult(null)
    setError(null)
    setPreviewUrl(null)
  }

  return (
    <main style={{ minHeight: '100vh', background: '#05080f', position: 'relative', overflow: 'hidden' }}>
      {/* Background orbs */}
      <div style={{
        position: 'fixed', top: '-20%', right: '-10%', width: '55vw', height: '55vw',
        borderRadius: '50%', background: 'radial-gradient(circle, rgba(99,102,241,0.12) 0%, transparent 70%)',
        filter: 'blur(40px)', pointerEvents: 'none', zIndex: 0,
        transition: 'background 1.5s ease',
        ...(result?.result === 'GOOD' && { background: 'radial-gradient(circle, rgba(34,197,94,0.12) 0%, transparent 70%)' }),
        ...(result?.result === 'BAD'  && { background: 'radial-gradient(circle, rgba(239,68,68,0.12) 0%, transparent 70%)' }),
      }} />
      <div style={{
        position: 'fixed', bottom: '-15%', left: '-10%', width: '45vw', height: '45vw',
        borderRadius: '50%', background: 'radial-gradient(circle, rgba(99,102,241,0.08) 0%, transparent 70%)',
        filter: 'blur(60px)', pointerEvents: 'none', zIndex: 0,
      }} />
      {/* Grid overlay */}
      <div style={{
        position: 'fixed', inset: 0, pointerEvents: 'none', zIndex: 0, opacity: 0.15,
        backgroundImage: 'linear-gradient(rgba(99,102,241,0.2) 1px,transparent 1px),linear-gradient(90deg,rgba(99,102,241,0.2) 1px,transparent 1px)',
        backgroundSize: '60px 60px',
      }} />

      <div style={{ position: 'relative', zIndex: 1, maxWidth: 1100, margin: '0 auto', padding: '48px 16px' }}>
        {/* Header */}
        <header style={{ textAlign: 'center', marginBottom: 56 }}>
          <div style={{
            display: 'inline-flex', alignItems: 'center', gap: 8,
            padding: '6px 16px', borderRadius: 999, border: '1px solid rgba(99,102,241,0.3)',
            background: 'rgba(99,102,241,0.08)', marginBottom: 24,
            fontSize: 11, letterSpacing: '0.12em', textTransform: 'uppercase', color: '#a5b4fc',
          }}>
            <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#818cf8', display: 'inline-block' }} />
            Explainable AI · Multi-modal Analysis
          </div>
          <h1 style={{ fontFamily: 'Syne, sans-serif', fontSize: 'clamp(40px,8vw,72px)', fontWeight: 800, letterSpacing: '-2px', lineHeight: 1 }}>
            <span className="gradient-text">VibeCheck</span>
            <span style={{ color: '#cbd5e1' }}> AI</span>
          </h1>
          <p style={{ color: '#64748b', fontSize: 17, maxWidth: 480, margin: '16px auto 0', lineHeight: 1.6 }}>
            Upload any image. AI analyzes faces, text &amp; quality to classify its sentiment — with full explanation.
          </p>
        </header>

        {/* Content */}
        {!result && !loading && <Upload onAnalyze={handleAnalyze} error={error} />}
        {loading && <LoadingState previewUrl={previewUrl} />}
        {result && <ResultDashboard result={result} previewUrl={previewUrl} onReset={handleReset} />}
      </div>
    </main>
  )
}

function LoadingState({ previewUrl }) {
  return (
    <div className="fade-up" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 32 }}>
      <div style={{ position: 'relative', width: 256, height: 256, borderRadius: 20, overflow: 'hidden', border: '1px solid rgba(255,255,255,0.08)' }}>
        {previewUrl && <img src={previewUrl} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover', opacity: 0.35 }} />}
        <div className="scan-line" style={{ position: 'absolute', left: 0, right: 0, height: 2, background: 'linear-gradient(90deg,transparent,#818cf8,transparent)' }} />
        <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div className="spinner" style={{ width: 56, height: 56, borderRadius: '50%', border: '2px solid rgba(99,102,241,0.2)', borderTopColor: '#6366f1' }} />
        </div>
      </div>
      <div style={{ textAlign: 'center' }}>
        <p style={{ color: '#e2e8f0', fontSize: 18, fontWeight: 500, marginBottom: 8 }}>Analyzing your image…</p>
        <p style={{ color: '#475569', fontSize: 14 }}>Detecting faces · Extracting text · Measuring quality</p>
      </div>
    </div>
  )
}
