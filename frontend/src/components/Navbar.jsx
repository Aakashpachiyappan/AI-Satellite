import { Link, useLocation } from 'react-router-dom'
import { Satellite, LayoutDashboard, History, Activity } from 'lucide-react'

export default function Navbar() {
  const { pathname } = useLocation()

  const navLink = (to, label, Icon) => {
    const active = pathname === to
    return (
      <Link
        to={to}
        className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all duration-200
          ${active
            ? 'bg-cyan-500/15 text-cyan-400 border border-cyan-500/30'
            : 'text-[var(--text-muted)] hover:text-white hover:bg-white/5 border border-transparent'
          }`}
      >
        <Icon size={16} />
        {label}
      </Link>
    )
  }

  return (
    <nav className="sticky top-0 z-50 border-b border-white/5 bg-[#050912]/80 backdrop-blur-xl">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Brand */}
        <Link to="/" className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center shadow-lg shadow-cyan-500/20">
            <Satellite size={18} className="text-white" />
          </div>
          <div className="leading-tight">
            <p className="text-sm font-700 gradient-text tracking-wide">AI Satellite</p>
            <p className="text-[10px] text-[var(--text-muted)] -mt-0.5 tracking-widest uppercase">Disaster Detector</p>
          </div>
        </Link>

        {/* Status pill */}
        <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          <span className="text-xs text-emerald-400 font-medium">System Online</span>
          <Activity size={12} className="text-emerald-400" />
        </div>

        {/* Nav links */}
        <div className="flex items-center gap-2">
          {navLink('/', 'Dashboard', LayoutDashboard)}
          {navLink('/history', 'History', History)}
        </div>
      </div>
    </nav>
  )
}
