import { useState } from 'react'
import axios from 'axios'
import Dropzone from '../components/Dropzone'
import ResultCard from '../components/ResultCard'
import ImageComparison from '../components/ImageComparison'
import SeverityChart from '../components/SeverityChart'
import LoadingOverlay from '../components/LoadingOverlay'
import { Satellite, AlertTriangle, RefreshCcw } from 'lucide-react'

export default function Dashboard() {
  const [loading, setLoading]   = useState(false)
  const [result, setResult]     = useState(null)
  const [error, setError]       = useState(null)

  const handleUpload = async (file) => {
    setLoading(true)
    setError(null)
    setResult(null)

    const formData = new FormData()
    formData.append('image', file)

    try {
      const { data } = await axios.post('/api/detect', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
        timeout: 120000,
      })
      setResult(data)
    } catch (err) {
      const msg = err.response?.data?.error || err.message || 'Analysis failed.'
      setError(msg)
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      {loading && <LoadingOverlay />}

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        {/* Page header */}
        <div className="mb-10 fade-in">
          <div className="flex items-center gap-2 mb-2">
            <span className="px-2.5 py-0.5 rounded-full bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 text-xs font-medium">
              AI-Powered
            </span>
            <span className="px-2.5 py-0.5 rounded-full bg-white/5 border border-white/10 text-[var(--text-muted)] text-xs">
              OpenCV · Computer Vision
            </span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold gradient-text mb-2">
            Satellite Disaster Detection
          </h1>
          <p className="text-[var(--text-muted)] text-base max-w-2xl">
            Upload a satellite image and our AI will detect environmental disasters — floods,
            wildfires, and deforestation — with confidence scoring and visual overlays.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* LEFT COLUMN: Upload */}
          <div className="space-y-6">
            {/* Upload card */}
            <div className="glass-card p-6">
              <div className="flex items-center gap-2 mb-5">
                <Satellite size={16} className="text-cyan-400" />
                <h2 className="text-sm font-semibold text-[var(--text-primary)]">Upload Satellite Image</h2>
              </div>
              <Dropzone onUpload={handleUpload} loading={loading} />
            </div>

            {/* Error state */}
            {error && (
              <div className="flex gap-3 p-4 rounded-xl bg-red-500/10 border border-red-500/25 text-red-400 text-sm fade-in">
                <AlertTriangle size={16} className="shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold mb-0.5">Analysis Failed</p>
                  <p className="text-red-400/70 text-xs">{error}</p>
                </div>
              </div>
            )}

            {/* Chart - only when result exists */}
            {result && <SeverityChart result={result} />}
          </div>

          {/* RIGHT COLUMN: Results */}
          <div className="space-y-6">
            {result ? (
              <>
                <ResultCard result={result} />
                {result.processedImagePath && (
                  <ImageComparison
                    original={result.imagePath}
                    processed={result.processedImagePath}
                  />
                )}
                <button
                  id="reset-btn"
                  onClick={() => { setResult(null); setError(null) }}
                  className="w-full py-3 rounded-xl border border-white/10 text-[var(--text-muted)] text-sm hover:text-white hover:border-white/25 transition-all flex items-center justify-center gap-2"
                >
                  <RefreshCcw size={14} />
                  Analyze another image
                </button>
              </>
            ) : (
              /* Empty state placeholder */
              <div className="glass-card p-8 fade-in flex flex-col items-center justify-center text-center"
                style={{ minHeight: 380 }}>
                <div className="w-20 h-20 rounded-2xl bg-white/[0.03] border border-white/5 flex items-center justify-center mb-5">
                  <Satellite size={36} className="text-white/10" />
                </div>
                <p className="text-[var(--text-primary)] font-medium mb-2">Results will appear here</p>
                <p className="text-[var(--text-muted)] text-sm max-w-xs">
                  Upload a satellite image on the left and click <strong className="text-cyan-400">Run AI Analysis</strong> to start detection.
                </p>

                {/* Feature pills */}
                <div className="flex flex-wrap gap-2 mt-6 justify-center">
                  {['Flood Detection', 'Wildfire Analysis', 'Deforestation', 'Confidence Scoring', 'Visual Overlay'].map(f => (
                    <span key={f}
                      className="px-3 py-1 rounded-full border border-white/8 bg-white/[0.02] text-[var(--text-muted)] text-xs">
                      {f}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Detection type guide */}
        <div className="mt-8 grid grid-cols-3 gap-4">
          {[
            { type: 'Flood',         emoji: '🌊', desc: 'Detects water spread, inundation patterns and reflectance anomalies using blue/teal channel analysis.',  color: 'border-blue-500/20 bg-blue-500/5' },
            { type: 'Wildfire',      emoji: '🔥', desc: 'Identifies active fire fronts, burn scars and smoke plumes via infrared thermal channel detection.',      color: 'border-amber-500/20 bg-amber-500/5' },
            { type: 'Deforestation', emoji: '🌿', desc: 'Measures vegetation loss and bare soil exposure through NDVI-inspired green channel ratio analysis.',      color: 'border-emerald-500/20 bg-emerald-500/5' },
          ].map(({ type, emoji, desc, color }) => (
            <div key={type}
              className={`glass-card p-5 border fade-in ${color}`}>
              <div className="text-2xl mb-3">{emoji}</div>
              <h3 className="text-sm font-semibold text-[var(--text-primary)] mb-1">{type}</h3>
              <p className="text-xs text-[var(--text-muted)] leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>
      </main>
    </>
  )
}
