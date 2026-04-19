import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from 'recharts'
import { BarChart2 } from 'lucide-react'

const COLORS = {
  Flood:         ['#06b6d4', '#0ea5e9'],
  Fire:          ['#f59e0b', '#ef4444'],
  Deforestation: ['#10b981', '#6ee7b7'],
  'None Detected': ['#64748b', '#94a3b8'],
}

const CustomTooltip = ({ active, payload }) => {
  if (active && payload?.length) {
    return (
      <div className="glass-card px-3 py-2 text-xs shadow-lg">
        <p className="text-[var(--text-primary)] font-semibold">{payload[0].name}</p>
        <p className="text-[var(--text-muted)]">{payload[0].value.toFixed(1)}%</p>
      </div>
    )
  }
  return null
}

export default function SeverityChart({ result }) {
  const affected = Math.min(result.affectedAreaPercent ?? 0, 100)
  const normal   = 100 - affected

  const data = [
    { name: 'Affected', value: affected },
    { name: 'Normal',   value: normal   },
  ]

  const palette = COLORS[result.disasterType] ?? COLORS['None Detected']

  return (
    <div className="glass-card p-5 fade-in">
      <div className="flex items-center gap-2 mb-4">
        <BarChart2 size={16} className="text-cyan-400" />
        <h3 className="text-sm font-semibold text-[var(--text-primary)]">Affected Area Breakdown</h3>
      </div>

      <div className="flex items-center gap-4">
        <ResponsiveContainer width="60%" height={180}>
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              innerRadius={50}
              outerRadius={80}
              paddingAngle={3}
              dataKey="value"
              startAngle={90}
              endAngle={-270}
            >
              {data.map((_, i) => (
                <Cell
                  key={i}
                  fill={i === 0 ? palette[0] : 'rgba(255,255,255,0.05)'}
                  stroke={i === 0 ? palette[1] : 'rgba(255,255,255,0.08)'}
                  strokeWidth={1}
                />
              ))}
            </Pie>
            <Tooltip content={<CustomTooltip />} />
          </PieChart>
        </ResponsiveContainer>

        {/* Stats */}
        <div className="flex-1 space-y-4">
          <div>
            <p className="text-xs text-[var(--text-muted)] mb-1">Affected</p>
            <p className="text-3xl font-bold" style={{ color: palette[0] }}>
              {affected.toFixed(1)}%
            </p>
          </div>
          <div>
            <p className="text-xs text-[var(--text-muted)] mb-1">Unaffected</p>
            <p className="text-2xl font-bold text-white/50">{normal.toFixed(1)}%</p>
          </div>
          <div className="pt-2 border-t border-white/5">
            <p className="text-xs text-[var(--text-muted)]">Confidence</p>
            <p className="text-lg font-semibold text-[var(--text-primary)]">
              {result.confidence?.toFixed(1)}%
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
