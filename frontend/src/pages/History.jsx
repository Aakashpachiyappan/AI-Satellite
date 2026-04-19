import { useEffect, useState } from 'react'
import axios from 'axios'
import HistoryCard from '../components/HistoryCard'
import { History as HistoryIcon, RefreshCcw, Database, Loader2 } from 'lucide-react'

export default function History() {
  const [records, setRecords]   = useState([])
  const [loading, setLoading]   = useState(true)
  const [error, setError]       = useState(null)

  const fetchHistory = async () => {
    setLoading(true)
    setError(null)
    try {
      const { data } = await axios.get('/api/history')
      setRecords(data)
    } catch (err) {
      setError(err.response?.data?.error || err.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchHistory() }, [])

  const handleDelete = async (id) => {
    try {
      await axios.delete(`/api/history/${id}`)
      setRecords(prev => prev.filter(r => r._id !== id))
    } catch {
      /* ignore */
    }
  }

  // Summary stats
  const total    = records.length
  const types    = [...new Set(records.map(r => r.disasterType).filter(t => t !== 'None Detected'))]
  const critical = records.filter(r => r.severity === 'Critical' || r.severity === 'High').length
  const avgConf  = total ? (records.reduce((a, b) => a + b.confidence, 0) / total).toFixed(1) : '—'

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* Header */}
      <div className="flex items-start justify-between mb-8 fade-in">
        <div>
          <h1 className="text-3xl font-bold gradient-text mb-1">Analysis History</h1>
          <p className="text-[var(--text-muted)] text-sm">All previous satellite image analyses stored in the database</p>
        </div>
        <button
          id="refresh-history-btn"
          onClick={fetchHistory}
          disabled={loading}
          className="flex items-center gap-2 px-4 py-2 rounded-xl border border-white/10 text-[var(--text-muted)] text-sm hover:text-white hover:border-white/25 transition-all disabled:opacity-40"
        >
          <RefreshCcw size={14} className={loading ? 'animate-spin' : ''} />
          Refresh
        </button>
      </div>

      {/* Summary stats */}
      {total > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8 fade-in">
          {[
            { label: 'Total Analyses',   value: total,              color: 'text-cyan-400'    },
            { label: 'Disaster Types',   value: types.length || 0,  color: 'text-purple-400'  },
            { label: 'High / Critical',  value: critical,           color: 'text-red-400'     },
            { label: 'Avg Confidence',   value: `${avgConf}%`,      color: 'text-emerald-400' },
          ].map(({ label, value, color }) => (
            <div key={label} className="glass-card p-4 text-center">
              <p className={`text-2xl font-bold ${color} mb-0.5`}>{value}</p>
              <p className="text-xs text-[var(--text-muted)]">{label}</p>
            </div>
          ))}
        </div>
      )}

      {/* States */}
      {loading && (
        <div className="flex flex-col items-center justify-center py-24 fade-in">
          <Loader2 size={36} className="text-cyan-400 animate-spin mb-4" />
          <p className="text-[var(--text-muted)] text-sm">Loading history…</p>
        </div>
      )}

      {error && !loading && (
        <div className="p-5 rounded-xl bg-red-500/10 border border-red-500/25 text-red-400 text-sm fade-in">
          <p className="font-semibold mb-1">Failed to load history</p>
          <p className="text-red-400/70 text-xs">{error}</p>
        </div>
      )}

      {!loading && !error && records.length === 0 && (
        <div className="glass-card flex flex-col items-center justify-center py-24 text-center fade-in">
          <div className="w-16 h-16 rounded-2xl bg-white/[0.03] border border-white/5 flex items-center justify-center mb-4">
            <Database size={28} className="text-white/10" />
          </div>
          <p className="text-[var(--text-primary)] font-medium mb-1">No analyses yet</p>
          <p className="text-[var(--text-muted)] text-sm max-w-xs">
            Upload your first satellite image from the Dashboard to see results here.
          </p>
        </div>
      )}

      {!loading && !error && records.length > 0 && (
        <div className="space-y-3">
          <div className="flex items-center gap-2 mb-4">
            <HistoryIcon size={14} className="text-[var(--text-muted)]" />
            <p className="text-xs text-[var(--text-muted)]">Showing last {records.length} analyses — hover to delete</p>
          </div>
          {records.map(r => (
            <div key={r._id} className="fade-in">
              <HistoryCard record={r} onDelete={handleDelete} />
            </div>
          ))}
        </div>
      )}
    </main>
  )
}
