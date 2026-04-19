import { AlertTriangle, Droplets, Flame, Trees, CheckCircle, Info } from 'lucide-react'

const DISASTER_CONFIG = {
  Flood: {
    icon: Droplets,
    color: 'text-blue-400',
    bg: 'bg-blue-500/10',
    border: 'border-blue-500/25',
    glow: 'shadow-blue-500/20',
    bar: 'from-blue-500 to-cyan-400',
    label: 'Flood',
  },
  Fire: {
    icon: Flame,
    color: 'text-amber-400',
    bg: 'bg-amber-500/10',
    border: 'border-amber-500/25',
    glow: 'shadow-amber-500/20',
    bar: 'from-amber-500 to-red-500',
    label: 'Wildfire',
  },
  Deforestation: {
    icon: Trees,
    color: 'text-emerald-400',
    bg: 'bg-emerald-500/10',
    border: 'border-emerald-500/25',
    glow: 'shadow-emerald-500/20',
    bar: 'from-emerald-500 to-green-400',
    label: 'Deforestation',
  },
  'None Detected': {
    icon: CheckCircle,
    color: 'text-slate-400',
    bg: 'bg-slate-500/10',
    border: 'border-slate-500/20',
    glow: 'shadow-slate-500/10',
    bar: 'from-slate-500 to-slate-400',
    label: 'None Detected',
  },
}

const SEVERITY_CONFIG = {
  Low:      { color: 'text-emerald-400', bg: 'bg-emerald-500/15', border: 'border-emerald-500/30' },
  Medium:   { color: 'text-yellow-400',  bg: 'bg-yellow-500/15',  border: 'border-yellow-500/30' },
  High:     { color: 'text-orange-400',  bg: 'bg-orange-500/15',  border: 'border-orange-500/30' },
  Critical: { color: 'text-red-400',     bg: 'bg-red-500/15',     border: 'border-red-500/30 pulse-critical' },
}

export default function ResultCard({ result }) {
  const d = DISASTER_CONFIG[result.disasterType] ?? DISASTER_CONFIG['None Detected']
  const s = SEVERITY_CONFIG[result.severity] ?? SEVERITY_CONFIG['Low']
  const Icon = d.icon
  const conf = Math.min(result.confidence, 100)

  return (
    <div className={`glass-card p-6 fade-in shadow-xl ${d.glow}`}>
      {/* Header */}
      <div className="flex items-start justify-between mb-5">
        <div className="flex items-center gap-3">
          <div className={`w-12 h-12 rounded-xl ${d.bg} border ${d.border} flex items-center justify-center`}>
            <Icon size={22} className={d.color} />
          </div>
          <div>
            <p className="text-xs text-[var(--text-muted)] uppercase tracking-widest mb-0.5">Detected Disaster</p>
            <h2 className={`text-2xl font-bold ${d.color}`}>{d.label}</h2>
          </div>
        </div>

        {/* Severity badge */}
        <span className={`px-3 py-1.5 rounded-xl text-xs font-semibold border ${s.color} ${s.bg} ${s.border}`}>
          {result.severity} Severity
        </span>
      </div>

      {/* Confidence bar */}
      <div className="mb-5">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs text-[var(--text-muted)] uppercase tracking-wider">Confidence Score</span>
          <span className={`text-xl font-bold ${d.color}`}>{conf.toFixed(1)}%</span>
        </div>
        <div className="h-2.5 rounded-full bg-white/5 overflow-hidden">
          <div
            className={`h-full rounded-full bg-gradient-to-r ${d.bar} transition-all duration-1000`}
            style={{ width: `${conf}%` }}
          />
        </div>
      </div>

      {/* Stat pills */}
      <div className="grid grid-cols-2 gap-3 mb-5">
        <div className="rounded-xl bg-white/[0.03] border border-white/5 p-3 text-center">
          <p className="text-[var(--text-muted)] text-xs mb-1">Affected Area</p>
          <p className={`text-lg font-bold ${d.color}`}>{result.affectedAreaPercent?.toFixed(1) ?? '—'}%</p>
        </div>
        <div className="rounded-xl bg-white/[0.03] border border-white/5 p-3 text-center">
          <p className="text-[var(--text-muted)] text-xs mb-1">Analysis Time</p>
          <p className="text-lg font-bold text-[var(--text-primary)]">
            {result.createdAt ? new Date(result.createdAt).toLocaleTimeString() : 'Just now'}
          </p>
        </div>
      </div>

      {/* Description */}
      <div className="flex gap-3 p-4 rounded-xl bg-white/[0.03] border border-white/5">
        <Info size={16} className="text-[var(--text-muted)] shrink-0 mt-0.5" />
        <p className="text-sm text-[var(--text-muted)] leading-relaxed">{result.description}</p>
      </div>

      {/* Alert banner for critical */}
      {result.severity === 'Critical' && (
        <div className="mt-4 flex items-center gap-2 px-4 py-3 rounded-xl bg-red-500/10 border border-red-500/25 text-red-400 text-sm font-medium">
          <AlertTriangle size={16} className="animate-pulse" />
          Critical event — immediate response required
        </div>
      )}
    </div>
  )
}
