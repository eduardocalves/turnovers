import { NavLink } from 'react-router-dom'

const NAV = [
  { to: '/', label: 'Jogadores', icon: '👥', end: true },
  { to: '/scoreboard', label: 'Placar', icon: '🏟️', end: false },
  { to: '/stats', label: 'Estatísticas', icon: '📊', end: false },
  { to: '/history', label: 'Histórico', icon: '📋', end: false },
  { to: '/alerts', label: 'Alertas', icon: '🔔', end: false },
]

export default function Layout({ children }) {
  return (
    <div className="min-h-screen flex bg-bg">
      {/* Sidebar */}
      <aside className="w-56 shrink-0 flex flex-col border-r border-card-border bg-card sticky top-0 h-screen">
        {/* Logo */}
        <div className="p-5 pb-4 border-b border-card-border flex items-center gap-3">
          <div
            className="w-9 h-9 rounded-xl flex items-center justify-center text-xl"
            style={{ background: 'rgba(255,107,43,0.15)', boxShadow: '0 0 18px rgba(255,107,43,0.2)' }}
          >
            🏀
          </div>
          <span className="font-black text-lg tracking-tight text-primary">
            Turn<span className="text-accent">overs</span>
          </span>
        </div>

        {/* Nav */}
        <nav className="flex-1 p-3 flex flex-col gap-1 overflow-y-auto">
          {NAV.map((n) => (
            <NavLink
              key={n.to}
              to={n.to}
              end={n.end}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                  isActive
                    ? 'bg-accent/15 text-accent'
                    : 'text-secondary hover:text-primary hover:bg-white/5'
                }`
              }
            >
              <span className="text-base w-5 text-center">{n.icon}</span>
              {n.label}
            </NavLink>
          ))}
        </nav>

        <div className="p-4 border-t border-card-border">
          <p className="text-xs text-secondary/40 text-center font-medium tracking-wide">TURNOVERS</p>
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-1 min-w-0 overflow-y-auto">
        <div className="max-w-6xl mx-auto px-8 py-8">
          {children}
        </div>
      </main>
    </div>
  )
}
