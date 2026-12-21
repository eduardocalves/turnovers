import { useState, useMemo } from 'react'
import useStore from '../store/useStore'

const CURRENT_YEAR = new Date().getFullYear()

function HighlightCard({ label, player, value, sub, accent = false }) {
  if (!player) return (
    <div className="bg-card rounded-2xl p-4 ring-1 ring-card-border flex items-center gap-3">
      <div className="w-12 h-12 rounded-xl bg-white/5 flex-shrink-0" />
      <div>
        <p className="text-white/30 text-xs uppercase tracking-wide">{label}</p>
        <p className="text-white/20 text-sm mt-0.5">Sem dados</p>
      </div>
    </div>
  )

  return (
    <div className={`bg-card rounded-2xl p-4 ring-1 ${accent ? 'ring-accent/50' : 'ring-card-border'} flex items-center gap-3`}>
      {player.photo ? (
        <img src={player.photo} alt={player.name} className="w-12 h-12 rounded-xl object-cover flex-shrink-0" />
      ) : (
        <div className="w-12 h-12 rounded-xl bg-white/10 flex items-center justify-center text-xl flex-shrink-0">🏀</div>
      )}
      <div className="flex-1 min-w-0">
        <p className="text-white/50 text-xs uppercase tracking-wide">{label}</p>
        <p className="text-white font-bold text-sm truncate mt-0.5">{player.name}</p>
        <p className={`text-xs mt-0.5 ${accent ? 'text-accent font-semibold' : 'text-white/30'}`}>{sub}</p>
      </div>
      <span className={`text-2xl font-black flex-shrink-0 ${accent ? 'text-accent' : 'text-white/60'}`}>{value}</span>
    </div>
  )
}

function buildStats(players, games) {
  const statsMap = {}
  players.forEach((p) => {
    statsMap[p.id] = { played: 0, decisive: 0, wins: 0, losses: 0 }
  })

  games.forEach((game) => {
    const allIds = [...game.teamA, ...game.teamB]
    allIds.forEach((id) => {
      if (!statsMap[id]) return
      statsMap[id].played++
      if (game.winner) {
        statsMap[id].decisive++
        const won = game.winner === 'A' ? game.teamA : game.teamB
        if (won.includes(id)) statsMap[id].wins++
        else statsMap[id].losses++
      }
    })
  })

  return statsMap
}

export default function Stats() {
  const { players, games } = useStore()

  const availableYears = useMemo(() => {
    const years = [...new Set(games.map((g) => new Date(g.date).getFullYear()))]
    if (!years.includes(CURRENT_YEAR)) years.push(CURRENT_YEAR)
    return years.sort((a, b) => b - a)
  }, [games])

  const [selectedYear, setSelectedYear] = useState(CURRENT_YEAR)

  const filteredGames = useMemo(
    () => games.filter((g) => new Date(g.date).getFullYear() === selectedYear),
    [games, selectedYear]
  )

  const statsMap = useMemo(() => buildStats(players, filteredGames), [players, filteredGames])

  const ranked = useMemo(() => {
    return [...players]
      .map((p) => {
        const s = statsMap[p.id] || { played: 0, decisive: 0, wins: 0, losses: 0 }
        const winRate = s.decisive > 0 ? s.wins / s.decisive : 0
        return { ...p, ...s, winRate }
      })
      .sort((a, b) => b.wins - a.wins || b.winRate - a.winRate || b.rating - a.rating)
  }, [players, statsMap])

  const maxWins = ranked[0]?.wins || 1
  const withDecisive = ranked.filter((p) => p.decisive > 0)
  const withPlayed = ranked.filter((p) => p.played > 0)

  const mostWins     = withPlayed[0] ?? null
  const mostPlayed   = [...withPlayed].sort((a, b) => b.played - a.played)[0] ?? null
  const bestWinRate  = withDecisive.length > 0
    ? [...withDecisive].sort((a, b) => b.winRate - a.winRate || b.wins - a.wins)[0]
    : null
  const leastWins    = withPlayed.length > 0
    ? [...withPlayed].sort((a, b) => a.wins - b.wins || a.winRate - b.winRate)[0]
    : null
  const leastPlayed  = withPlayed.length > 0
    ? [...withPlayed].sort((a, b) => a.played - b.played)[0]
    : null
  const worstWinRate = withDecisive.length > 0
    ? [...withDecisive].sort((a, b) => a.winRate - b.winRate || a.wins - b.wins)[0]
    : null

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-3xl font-black">Estatísticas</h1>
        <p className="text-secondary mt-1">Ranking individual baseado no histórico de partidas</p>
      </div>

      {/* Year selector */}
      <div className="flex items-center gap-2 mb-8 flex-wrap">
        {availableYears.map((year) => (
          <button
            key={year}
            onClick={() => setSelectedYear(year)}
            className={`px-5 py-2 rounded-full text-sm font-black transition-all border ${
              selectedYear === year
                ? 'bg-accent text-primary border-accent'
                : 'bg-card text-white/50 border-card-border hover:text-white hover:border-white/20'
            }`}
          >
            {year}
            {year === CURRENT_YEAR && (
              <span className={`ml-1.5 text-[10px] font-bold uppercase ${selectedYear === year ? 'text-primary/60' : 'text-accent/70'}`}>
                atual
              </span>
            )}
          </button>
        ))}
      </div>

      {players.length === 0 && (
        <div className="text-center py-24 text-secondary">
          <div className="text-6xl mb-4">🏆</div>
          <p className="text-xl font-semibold mb-2">Nenhum dado ainda</p>
          <p className="text-sm">Cadastre jogadores e registre partidas para ver as estatísticas</p>
        </div>
      )}

      {players.length > 0 && filteredGames.length === 0 && (
        <div className="text-center py-24 text-secondary">
          <div className="text-6xl mb-4">📅</div>
          <p className="text-xl font-semibold mb-2">Nenhuma partida em {selectedYear}</p>
          <p className="text-sm">Selecione outro ano ou registre partidas para ver as estatísticas</p>
        </div>
      )}

      {/* Summary counters */}
      {filteredGames.length > 0 && (
        <div className="grid grid-cols-3 gap-4 mb-8">
          <div className="bg-card rounded-2xl p-5 ring-1 ring-card-border">
            <p className="text-white/40 text-xs uppercase tracking-wide mb-1">Partidas</p>
            <p className="text-white font-black text-3xl">{filteredGames.length}</p>
          </div>
          <div className="bg-card rounded-2xl p-5 ring-1 ring-card-border">
            <p className="text-white/40 text-xs uppercase tracking-wide mb-1">Jogadores</p>
            <p className="text-white font-black text-3xl">{players.length}</p>
          </div>
          <div className="bg-card rounded-2xl p-5 ring-1 ring-card-border">
            <p className="text-white/40 text-xs uppercase tracking-wide mb-1">Com vencedor</p>
            <p className="text-white font-black text-3xl">{filteredGames.filter((g) => g.winner).length}</p>
          </div>
        </div>
      )}

      {/* Highlights */}
      {filteredGames.length > 0 && (
        <div className="mb-8">
          <h2 className="text-sm font-bold text-secondary uppercase tracking-wide mb-3">Destaques</h2>
          <div className="grid grid-cols-2 lg:grid-cols-3 gap-3">
            <HighlightCard
              label="Mais vitórias"
              player={mostWins}
              value={mostWins?.wins ?? '—'}
              sub={mostWins ? `${mostWins.played}j · ${mostWins.decisive > 0 ? ((mostWins.wins / mostWins.decisive) * 100).toFixed(0) : 0}% aproveit.` : ''}
              accent
            />
            <HighlightCard
              label="Mais participações"
              player={mostPlayed}
              value={mostPlayed?.played ?? '—'}
              sub={mostPlayed ? `${mostPlayed.wins} vitória${mostPlayed.wins !== 1 ? 's' : ''}` : ''}
            />
            <HighlightCard
              label="Melhor aproveitamento"
              player={bestWinRate}
              value={bestWinRate ? `${(bestWinRate.winRate * 100).toFixed(0)}%` : '—'}
              sub={bestWinRate ? `${bestWinRate.wins}V ${bestWinRate.losses}D / ${bestWinRate.decisive}j decisivos` : ''}
              accent
            />
            <HighlightCard
              label="Menos vitórias"
              player={leastWins}
              value={leastWins?.wins ?? '—'}
              sub={leastWins ? `${leastWins.played} participaç${leastWins.played !== 1 ? 'ões' : 'ão'}` : ''}
            />
            <HighlightCard
              label="Menos participações"
              player={leastPlayed}
              value={leastPlayed?.played ?? '—'}
              sub={leastPlayed ? `${leastPlayed.wins} vitória${leastPlayed.wins !== 1 ? 's' : ''}` : ''}
            />
            <HighlightCard
              label="Pior aproveitamento"
              player={worstWinRate}
              value={worstWinRate ? `${(worstWinRate.winRate * 100).toFixed(0)}%` : '—'}
              sub={worstWinRate ? `${worstWinRate.wins}V ${worstWinRate.losses}D / ${worstWinRate.decisive}j decisivos` : ''}
            />
          </div>
        </div>
      )}

      {/* Full ranking */}
      {filteredGames.length > 0 && ranked.length > 0 && (
        <>
          <h2 className="text-sm font-bold text-secondary uppercase tracking-wide mb-3">Ranking completo</h2>
          <div className="space-y-3">
            {ranked.map((player, idx) => {
              const winPct = player.decisive > 0 ? ((player.wins / player.decisive) * 100).toFixed(0) : '—'
              const barWidth = maxWins > 0 ? (player.wins / maxWins) * 100 : 0
              const medal = idx === 0 ? '🥇' : idx === 1 ? '🥈' : idx === 2 ? '🥉' : null

              return (
                <div key={player.id} className="bg-card rounded-2xl p-4 ring-1 ring-card-border">
                  <div className="flex items-center gap-4">
                    <div className="w-8 text-center flex-shrink-0">
                      {medal ? (
                        <span className="text-xl">{medal}</span>
                      ) : (
                        <span className="text-white/30 font-bold text-sm">{idx + 1}</span>
                      )}
                    </div>

                    {player.photo ? (
                      <img src={player.photo} alt={player.name} className="w-12 h-12 rounded-xl object-cover flex-shrink-0" />
                    ) : (
                      <div className="w-12 h-12 rounded-xl bg-white/10 flex items-center justify-center text-xl flex-shrink-0">🏀</div>
                    )}

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <p className="text-white font-bold text-sm truncate">{player.name}</p>
                      </div>
                      <div className="h-1.5 bg-white/10 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-accent rounded-full transition-all duration-500"
                          style={{ width: `${barWidth}%` }}
                        />
                      </div>
                    </div>

                    <div className="text-right flex-shrink-0">
                      <p className="text-white font-black text-2xl">{player.wins}</p>
                      <p className="text-white/30 text-xs">
                        {player.played > 0
                          ? `${winPct}% · ${player.played}j`
                          : '0 jogos'}
                      </p>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        </>
      )}
    </div>
  )
}
