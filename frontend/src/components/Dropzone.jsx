import { useCallback, useState } from 'react'
import { useDropzone } from 'react-dropzone'
import { UploadCloud, Image, X, Satellite } from 'lucide-react'

export default function Dropzone({ onUpload, loading }) {
  const [preview, setPreview] = useState(null)
  const [file, setFile] = useState(null)

  const onDrop = useCallback((accepted) => {
    const f = accepted[0]
    if (!f) return
    setFile(f)
    setPreview(URL.createObjectURL(f))
  }, [])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'image/*': ['.jpg', '.jpeg', '.png', '.webp', '.tiff'] },
    multiple: false,
    disabled: loading,
  })

  const clear = (e) => {
    e.stopPropagation()
    setFile(null)
    setPreview(null)
  }

  const handleAnalyze = () => {
    if (file) onUpload(file)
  }

  return (
    <div className="space-y-4">
      <div
        {...getRootProps()}
        className={`relative rounded-2xl border-2 border-dashed transition-all duration-300 cursor-pointer overflow-hidden
          ${isDragActive
            ? 'border-cyan-400 bg-cyan-500/10 scale-[1.01]'
            : preview
              ? 'border-white/10 bg-transparent'
              : 'border-white/15 bg-white/[0.02] hover:border-cyan-500/50 hover:bg-cyan-500/5'
          }`}
        style={{ minHeight: preview ? 320 : 220 }}
      >
        <input {...getInputProps()} />

        {preview ? (
          /* Image preview */
          <div className="relative w-full h-full">
            <img
              src={preview}
              alt="Preview"
              className="w-full object-cover rounded-2xl"
              style={{ maxHeight: 360 }}
            />
            {/* Overlay gradient */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent rounded-2xl" />
            {/* File info */}
            <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between">
              <div>
                <p className="text-white text-sm font-medium truncate max-w-[200px]">{file?.name}</p>
                <p className="text-white/50 text-xs">
                  {file ? (file.size / 1024).toFixed(1) + ' KB' : ''}
                </p>
              </div>
              <button
                onClick={clear}
                className="w-8 h-8 rounded-full bg-red-500/20 border border-red-500/30 flex items-center justify-center text-red-400 hover:bg-red-500/40 transition-all"
              >
                <X size={14} />
              </button>
            </div>
            {/* Re-upload hint */}
            <div className="absolute top-3 right-3 px-2.5 py-1 rounded-lg bg-black/50 backdrop-blur-sm border border-white/10 text-white/60 text-xs flex items-center gap-1.5">
              <Image size={11} />
              Click to change
            </div>
          </div>
        ) : (
          /* Empty state */
          <div className="flex flex-col items-center justify-center h-full py-14 px-6 text-center">
            <div className={`w-16 h-16 rounded-2xl flex items-center justify-center mb-5 transition-all duration-300
              ${isDragActive
                ? 'bg-cyan-500/20 scale-110'
                : 'bg-white/5'
              }`}>
              {isDragActive
                ? <Satellite size={30} className="text-cyan-400 animate-bounce" />
                : <UploadCloud size={30} className="text-[var(--text-muted)]" />
              }
            </div>
            <p className="text-[var(--text-primary)] text-base font-medium mb-1">
              {isDragActive ? 'Drop your satellite image here' : 'Drag & drop satellite image'}
            </p>
            <p className="text-[var(--text-muted)] text-sm mb-4">
              or click to browse files
            </p>
            <div className="flex flex-wrap gap-2 justify-center">
              {['JPG', 'PNG', 'WEBP', 'TIFF'].map(ext => (
                <span key={ext} className="px-2 py-0.5 rounded-md bg-white/5 border border-white/10 text-[var(--text-muted)] text-xs">
                  {ext}
                </span>
              ))}
            </div>
            <p className="text-[var(--text-muted)] text-xs mt-3">Max 20 MB</p>
          </div>
        )}

        {/* Drag overlay shimmer */}
        {isDragActive && (
          <div className="absolute inset-0 rounded-2xl pointer-events-none"
            style={{ boxShadow: 'inset 0 0 40px rgba(6,182,212,0.15)' }} />
        )}
      </div>

      {/* Analyze button */}
      {file && (
        <button
          id="analyze-btn"
          onClick={handleAnalyze}
          disabled={loading}
          className={`w-full py-3.5 rounded-xl font-semibold text-sm tracking-wide transition-all duration-300 flex items-center justify-center gap-2
            ${loading
              ? 'bg-white/5 text-white/30 cursor-not-allowed border border-white/10'
              : 'bg-gradient-to-r from-cyan-500 to-blue-600 text-white hover:from-cyan-400 hover:to-blue-500 hover:shadow-lg hover:shadow-cyan-500/25 active:scale-[0.98]'
            }`}
        >
          {loading ? (
            <>
              <span className="w-4 h-4 rounded-full border-2 border-white/20 border-t-white/70 animate-spin" />
              Analyzing…
            </>
          ) : (
            <>
              <Satellite size={16} />
              Run AI Analysis
            </>
          )}
        </button>
      )}
    </div>
  )
}
