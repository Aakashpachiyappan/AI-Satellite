import { Droplets, Flame, Trees, CheckCircle, Clock, Trash2 } from 'lucide-react'

const TYPE_MAP = {
  Flood:          { icon: Droplets,   color: 'text-blue-400',    bg: 'bg-blue-500/10',    border: 'border-blue-500/20'    },
  Fire:           { icon: Flame,      color: 'text-amber-400',   bg: 'bg-amber-500/10',   border: 'border-amber-500/20'   },
  Deforestation:  { icon: Trees,      color: 'text-emerald-400', bg: 'bg-emerald-500/10', border: 'border-emerald-500/20' },
  'None Detected':{ icon: CheckCircle,color: 'text-slate-400',   bg: 'bg-slate-500/10',   border: 'border-slate-500/20'   },
}

const SEV_COLOR = {
  Low:      'text-emerald-400',
  Medium:   'text-yellow-400',
  High:     'text-orange-400',
  Critical: 'text-red-400',
}

export default function HistoryCard({ record, onDelete }) {
  const cfg = TYPE_MAP[record.disasterType] ?? TYPE_MAP['None Detected']
  const Icon = cfg.icon
  const baseUrl = 'http://localhost:5000'
  const imgSrc = record.imagePath
    ? `${baseUrl}/${record.imagePath}`
    : null

  const timeAgo = (iso) => {
    const diff = Date.now() - new Date(iso).getTime()
    const mins = Math.floor(diff / 60000)
    if (mins < 1)  return 'just now'
    if (mins < 60) return `${mins}m ago`
    const hrs = Math.floor(mins / 60)
    if (hrs < 24)  return `${hrs}h ago`
    return `${Math.floor(hrs / 24)}d ago`
  }

  return (
    <div className="glass-card p-4 hover:border-white/15 transition-all duration-200 group flex gap-4">
      {/* Thumbnail */}
      <div className="w-20 h-20 rounded-xl overflow-hidden shrink-0 bg-white/5 border border-white/5">
        {imgSrc ? (
          <img src={imgSrc} alt="satellite" className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <Icon size={24} className={cfg.color} />
          </div>
        )}
      </div>

      {/* Details */}
      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between gap-2 mb-2">
          <div className="flex items-center gap-2">
            <div className={`w-7 h-7 rounded-lg ${cfg.bg} ${cfg.border} border flex items-center justify-center`}>
              <Icon size={13} className={cfg.color} />
            </div>
            <span className={`text-sm font-semibold ${cfg.color}`}>{record.disasterType}</span>
          </div>

          <button
            id={`delete-${record._id}`}
            onClick={() => onDelete(record._id)}
            className="opacity-0 group-hover:opacity-100 transition-opacity p-1.5 rounded-lg text-red-400/60 hover:text-red-400 hover:bg-red-500/10"
          >
            <Trash2 size={13} />
          </button>
        </div>

        {/* Badges */}
        <div className="flex flex-wrap items-center gap-2 mb-2">
          <span className={`text-xs font-semibold ${SEV_COLOR[record.severity] ?? 'text-white'}`}>
            {record.severity} severity
          </span>
          <span className="text-xs text-[var(--text-muted)]">•</span>
          <span className="text-xs text-[var(--text-muted)]">{record.confidence?.toFixed(1)}% confidence</span>
          {record.affectedAreaPercent != null && (
            <>
              <span className="text-xs text-[var(--text-muted)]">•</span>
              <span className="text-xs text-[var(--text-muted)]">{record.affectedAreaPercent.toFixed(1)}% affected</span>
            </>
          )}
        </div>

        {/* Description snippet */}
        <p className="text-xs text-[var(--text-muted)] line-clamp-2 leading-relaxed">
          {record.description}
        </p>
      </div>

      {/* Timestamp */}
      <div className="flex flex-col items-end justify-between shrink-0">
        <div className="flex items-center gap-1 text-[10px] text-[var(--text-muted)]">
          <Clock size={10} />
          {timeAgo(record.createdAt)}
        </div>
        <div className="w-16 h-1.5 rounded-full bg-white/5 overflow-hidden">
          <div
            className={`h-full rounded-full ${cfg.color.replace('text-', 'bg-')}`}
            style={{ width: `${record.confidence}%`, opacity: 0.7 }}
          />
        </div>
      </div>
    </div>
  )
}
