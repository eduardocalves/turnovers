import { NavLink } from 'react-router-dom'

const NAV = [
  { to: '/', label: 'Jogadores', icon: '👤' },
  { to: '/history', label: 'Histórico', icon: '📋' },
  { to: '/stats', label: 'Estatísticas', icon: '🏆' },
  { to: '/alerts', label: 'Alertas', icon: '🔔' },
  { to: '/scoreboard', label: 'Placar', icon: '🎯' },
]

export default function Layout({ children }) {
  return (
    <div className="min-h-screen flex flex-col">
      <header className="border-b border-border bg-bg sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-6 h-14 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="text-2xl">🏀</span>
            <span className="font-black text-lg tracking-tight">TURNOVERS</span>
          </div>
          <nav className="flex items-center gap-1">
            {NAV.map((n) => (
              <NavLink
                key={n.to}
                to={n.to}
                end={n.to === '/'}
                className={({ isActive }) =>
                  `flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-all ${
                    isActive
                      ? 'bg-primary text-white'
                      : 'text-secondary hover:text-primary hover:bg-black/5'
                  }`
                }
              >
                <span>{n.icon}</span>
                {n.label}
              </NavLink>
            ))}
          </nav>
        </div>
      </header>
      <main className="flex-1 max-w-7xl mx-auto w-full px-6 py-8">{children}</main>
    </div>
  )
}
