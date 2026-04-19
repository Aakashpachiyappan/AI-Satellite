import { Satellite } from 'lucide-react'

export default function LoadingOverlay() {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#050912]/80 backdrop-blur-sm">
      <div className="glass-card px-10 py-12 flex flex-col items-center gap-5 max-w-xs w-full mx-4">
        {/* Animated satellite icon */}
        <div className="relative w-20 h-20">
          {/* Orbit rings */}
          <div className="absolute inset-0 rounded-full border border-cyan-500/20 animate-ping" />
          <div className="absolute inset-2 rounded-full border border-cyan-500/30 animate-ping"
            style={{ animationDelay: '0.3s' }} />
          <div className="absolute inset-4 rounded-full border border-cyan-500/40 animate-ping"
            style={{ animationDelay: '0.6s' }} />
          {/* Center icon */}
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center shadow-lg shadow-cyan-500/30">
              <Satellite size={22} className="text-white" style={{ animation: 'spin 3s linear infinite' }} />
            </div>
          </div>
        </div>

        <div className="text-center">
          <h3 className="text-base font-semibold text-[var(--text-primary)] mb-1">Analyzing Satellite Image</h3>
          <p className="text-xs text-[var(--text-muted)]">Running AI disaster detection…</p>
        </div>

        {/* Progress bar */}
        <div className="w-full h-1 rounded-full bg-white/5 overflow-hidden">
          <div
            className="h-full rounded-full bg-gradient-to-r from-cyan-500 to-blue-500"
            style={{ animation: 'loadBar 2.5s ease-in-out infinite' }}
          />
        </div>
      </div>

      <style>{`
        @keyframes loadBar {
          0%   { width: 0%;   margin-left: 0;   }
          50%  { width: 70%;  margin-left: 15%; }
          100% { width: 0%;   margin-left: 100%; }
        }
      `}</style>
    </div>
  )
}
