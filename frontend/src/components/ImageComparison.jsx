import { useState, useRef } from 'react'
import { SplitSquareHorizontal, Maximize2 } from 'lucide-react'

export default function ImageComparison({ original, processed }) {
  const [sliderPos, setSliderPos] = useState(50)
  const [dragging, setDragging] = useState(false)
  const containerRef = useRef(null)

  const getPos = (clientX) => {
    const rect = containerRef.current.getBoundingClientRect()
    const pct = ((clientX - rect.left) / rect.width) * 100
    return Math.min(100, Math.max(0, pct))
  }

  const onMouseMove = (e) => { if (dragging) setSliderPos(getPos(e.clientX)) }
  const onTouchMove = (e) => { if (dragging) setSliderPos(getPos(e.touches[0].clientX)) }

  const baseUrl = 'http://localhost:5000'
  const origSrc = original.startsWith('http') ? original : `${baseUrl}/${original}`
  const procSrc = processed?.startsWith('http') ? processed : `${baseUrl}/${processed}`

  return (
    <div className="glass-card p-5 fade-in">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <SplitSquareHorizontal size={16} className="text-cyan-400" />
          <h3 className="text-sm font-semibold text-[var(--text-primary)]">Before / After Comparison</h3>
        </div>
        <div className="flex items-center gap-3 text-xs text-[var(--text-muted)]">
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm bg-white/20" /> Original
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm bg-cyan-500/60" /> AI Processed
          </span>
        </div>
      </div>

      {/* Slider container */}
      <div
        ref={containerRef}
        className="relative select-none rounded-xl overflow-hidden cursor-col-resize"
        style={{ height: 340 }}
        onMouseMove={onMouseMove}
        onMouseUp={() => setDragging(false)}
        onMouseLeave={() => setDragging(false)}
        onTouchMove={onTouchMove}
        onTouchEnd={() => setDragging(false)}
      >
        {/* Processed (right/base layer) */}
        {procSrc ? (
          <img src={procSrc} alt="Processed" className="absolute inset-0 w-full h-full object-cover" />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center bg-white/5 text-[var(--text-muted)] text-sm">
            No processed image
          </div>
        )}

        {/* Original (left clip) */}
        <div className="absolute inset-0 overflow-hidden" style={{ width: `${sliderPos}%` }}>
          <img src={origSrc} alt="Original" className="absolute inset-0 w-full h-full object-cover"
            style={{ width: `${100 / (sliderPos / 100)}%`, maxWidth: 'none' }} />
        </div>

        {/* Labels */}
        <div className="absolute top-3 left-3 px-2.5 py-1 rounded-lg bg-black/60 backdrop-blur-sm text-white text-xs font-medium border border-white/10"
          style={{ opacity: sliderPos > 15 ? 1 : 0, transition: 'opacity 0.2s' }}>
          Original
        </div>
        <div className="absolute top-3 right-3 px-2.5 py-1 rounded-lg bg-cyan-500/20 backdrop-blur-sm text-cyan-300 text-xs font-medium border border-cyan-500/30"
          style={{ opacity: sliderPos < 85 ? 1 : 0, transition: 'opacity 0.2s' }}>
          AI Analyzed
        </div>

        {/* Divider line + handle */}
        <div
          className="absolute top-0 bottom-0 w-0.5 bg-white/80"
          style={{ left: `${sliderPos}%` }}
        >
          {/* Handle */}
          <div
            className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white border-2 border-cyan-400 flex items-center justify-center cursor-col-resize shadow-lg shadow-cyan-500/40"
            onMouseDown={(e) => { e.preventDefault(); setDragging(true) }}
            onTouchStart={() => setDragging(true)}
          >
            <Maximize2 size={12} className="text-cyan-500" />
          </div>
        </div>
      </div>

      <p className="text-center text-xs text-[var(--text-muted)] mt-3">
        Drag the handle to compare original vs AI-processed image
      </p>
    </div>
  )
}
