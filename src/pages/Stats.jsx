import { useState, useMemo } from 'react'
import useStore from '../store/useStore'

const CURRENT_YEAR = new Date().getFullYear()

const COLORS = {
  green:  { ring: 'ring-accent/30',      glow: 'bg-accent/15',      text: 'text-accent',      bar: 'bg-accent' },
  orange: { ring: 'ring-orange-400/30',  glow: 'bg-orange-400/15',  text: 'text-orange-400',  bar: 'bg-orange-400' },
  blue:   { ring: 'ring-blue-400/30',    glow: 'bg-blue-400/15',    text: 'text-blue-400',    bar: 'bg-blue-400' },
  red:    { ring: 'ring-red-400/20',     glow: 'bg-red-400/10',     text: 'text-red-400',     bar: 'bg-red-400' },
}

function buildStats(players, games) {
  const statsMap = {}
  players.forEach((p) => {
    statsMap[p.id] = { played: 0, decisive: 0, wins: 0, losses: 0, totalPts: 0, twoPts: 0, threePts: 0, gamesScored: 0 }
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

    if (game.matchStats) {
      const allPStats = [
        ...(game.matchStats.coleteStats || []),
        ...(game.matchStats.semColeteStats || []),
      ]
      allPStats.forEach((s) => {
        if (!statsMap[s.id]) return
        statsMap[s.id].totalPts += s.totalPts || 0
        statsMap[s.id].twoPts   += s.twoPts   || 0
        statsMap[s.id].threePts += s.threePts  || 0
        statsMap[s.id].gamesScored++
      })
    }
  })

  return statsMap
}

function Avatar({ player, size = 'md' }) {
  const cls = size === 'lg'
    ? 'w-14 h-14 rounded-xl text-2xl'
    : 'w-9 h-9 rounded-lg text-base'
  return player.photo ? (
    <img src={player.photo} alt={player.name} className={`${cls} object-cover flex-shrink-0`} />
  ) : (
    <div className={`${cls} bg-white/10 flex items-center justify-center flex-shrink-0`}>🏀</div>
  )
}

function HeroCard({ icon, label, player, value, sub, colorClass }) {
  if (!player) return (
    <div className="bg-card rounded-2xl p-4 ring-1 ring-card-border">
      <p className="text-white/30 text-xs uppercase tracking-wide mb-2">{icon} {label}</p>
      <p className="text-white/20 text-sm">Sem dados</p>
    </div>
  )

  return (
    <div className={`bg-card rounded-2xl p-4 ring-1 ${colorClass.ring} relative overflow-hidden`}>
      <div className={`absolute top-0 right-0 w-28 h-28 rounded-full blur-3xl -translate-y-10 translate-x-10 ${colorClass.glow}`} />
      <div className="relative">
        <p className="text-white/40 text-xs uppercase tracking-wide mb-3">{icon} {label}</p>
        <div className="flex items-center gap-3">
          <Avatar player={player} size="lg" />
          <div className="flex-1 min-w-0">
            <p className="text-white font-black text-base truncate">{player.name}</p>
            <p className={`text-xs mt-0.5 ${colorClass.text}`}>{sub}</p>
          </div>
          <span className={`text-3xl font-black flex-shrink-0 ${colorClass.text}`}>{value}</span>
        </div>
      </div>
    </div>
  )
}

function BarRow({ rank, player, value, maxValue, colorClass, suffix = '', subValue }) {
  const barPct = maxValue > 0 ? (value / maxValue) * 100 : 0
  const medal = rank === 1 ? '🥇' : rank === 2 ? '🥈' : rank === 3 ? '🥉' : null

  return (
    <div className="flex items-center gap-3 py-2.5">
      <div className="w-7 text-center flex-shrink-0">
        {medal
          ? <span className="text-base">{medal}</span>
          : <span className="text-white/30 font-bold text-xs">{rank}</span>
        }
      </div>
      <Avatar player={player} />
      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between mb-1.5">
          <p className="text-white text-sm font-semibold truncate">{player.name}</p>
          <span className={`text-sm font-black flex-shrink-0 ml-3 ${colorClass.text}`}>
            {value}{suffix}
          </span>
        </div>
        <div className="h-1.5 bg-white/10 rounded-full overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-700 ${colorClass.bar}`}
            style={{ width: `${barPct}%` }}
          />
        </div>
        {subValue && <p className="text-white/30 text-xs mt-1">{subValue}</p>}
      </div>
    </div>
  )
}

function RankingCard({ title, rows, colorClass, suffix = '', subValueFn }) {
  if (!rows.length) return null
  const maxValue = rows[0]?.[Object.keys(rows[0]).find((k) => typeof rows[0][k] === 'number' && rows[0][k] > 0)] || 1

  return (
    <div className="bg-card rounded-2xl p-5 ring-1 ring-card-border">
      <h3 className="text-xs font-bold text-white/40 uppercase tracking-wide mb-1">{title}</h3>
      <div className="divide-y divide-white/5">
        {rows.map((player, idx) => (
          <BarRow
            key={player.id}
            rank={idx + 1}
            player={player}
            value={player._rankValue}
            maxValue={rows[0]._rankValue || 1}
            colorClass={colorClass}
            suffix={suffix}
            subValue={subValueFn ? subValueFn(player) : undefined}
          />
        ))}
      </div>
    </div>
  )
}

export default function Stats() {
  const { players, games } = useStore()
  const [activeTab, setActiveTab] = useState('pontuacao')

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

  const enriched = useMemo(() => {
    return players.map((p) => {
      const s = statsMap[p.id] || { played: 0, decisive: 0, wins: 0, losses: 0, totalPts: 0, twoPts: 0, threePts: 0, gamesScored: 0 }
      const winRate = s.decisive > 0 ? s.wins / s.decisive : 0
      const ptsPerGame = s.gamesScored > 0 ? s.totalPts / s.gamesScored : 0
      return { ...p, ...s, winRate, ptsPerGame }
    })
  }, [players, statsMap])

  const withPts     = enriched.filter((p) => p.gamesScored > 0)
  const withPlayed  = enriched.filter((p) => p.played > 0)
  const withDecisive = enriched.filter((p) => p.decisive > 0)

  const byTotalPts   = [...withPts].sort((a, b) => b.totalPts - a.totalPts).map((p) => ({ ...p, _rankValue: p.totalPts }))
  const byPtsPerGame = [...withPts].sort((a, b) => b.ptsPerGame - a.ptsPerGame).map((p) => ({ ...p, _rankValue: Math.round(p.ptsPerGame * 10) / 10 }))
  const by3Pts       = [...withPts].sort((a, b) => b.threePts - a.threePts).map((p) => ({ ...p, _rankValue: p.threePts }))
  const byLeastPts   = [...withPts].sort((a, b) => a.totalPts - b.totalPts)

  const byWins       = [...withPlayed].sort((a, b) => b.wins - a.wins || b.winRate - a.winRate).map((p) => ({ ...p, _rankValue: p.wins }))
  const byWinRate    = [...withDecisive].sort((a, b) => b.winRate - a.winRate || b.wins - a.wins)
  const byWorstRate  = [...withDecisive].sort((a, b) => a.winRate - b.winRate || a.wins - b.wins)
  const byMostPlayed = [...withPlayed].sort((a, b) => b.played - a.played).map((p) => ({ ...p, _rankValue: p.played }))

  const hasPointsData = withPts.length > 0
  const totalPtsScored = enriched.reduce((sum, p) => sum + p.totalPts, 0)

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-3xl font-black">Estatísticas</h1>
        <p className="text-secondary mt-1">Dashboard do histórico de partidas</p>
      </div>

      {/* Year selector */}
      <div className="flex items-center gap-2 mb-6 flex-wrap">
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

      {filteredGames.length > 0 && (
        <>
          {/* Summary tiles */}
          <div className="grid grid-cols-4 gap-3 mb-6">
            <div className="bg-card rounded-2xl p-4 ring-1 ring-card-border">
              <p className="text-white/40 text-xs uppercase tracking-wide mb-1">Partidas</p>
              <p className="text-white font-black text-3xl">{filteredGames.length}</p>
            </div>
            <div className="bg-card rounded-2xl p-4 ring-1 ring-card-border">
              <p className="text-white/40 text-xs uppercase tracking-wide mb-1">Jogadores</p>
              <p className="text-white font-black text-3xl">{players.length}</p>
            </div>
            <div className="bg-card rounded-2xl p-4 ring-1 ring-card-border">
              <p className="text-white/40 text-xs uppercase tracking-wide mb-1">Com vencedor</p>
              <p className="text-white font-black text-3xl">{filteredGames.filter((g) => g.winner).length}</p>
            </div>
            <div className={`bg-card rounded-2xl p-4 ring-1 ${totalPtsScored > 0 ? 'ring-orange-400/20' : 'ring-card-border'}`}>
              <p className="text-white/40 text-xs uppercase tracking-wide mb-1">Total de pontos</p>
              <p className={`font-black text-3xl ${totalPtsScored > 0 ? 'text-orange-400' : 'text-white/20'}`}>
                {totalPtsScored > 0 ? totalPtsScored : '—'}
              </p>
            </div>
          </div>

          {/* Tabs */}
          <div className="flex gap-1 p-1 bg-card rounded-2xl ring-1 ring-card-border mb-6 w-fit">
            {[{ id: 'pontuacao', label: '🏀 Pontuação' }, { id: 'vitorias', label: '🏆 Vitórias' }].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-6 py-2 rounded-xl text-sm font-bold transition-all ${
                  activeTab === tab.id
                    ? 'bg-white/10 text-white shadow-sm'
                    : 'text-white/40 hover:text-white/70'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* ── PONTUAÇÃO TAB ── */}
          {activeTab === 'pontuacao' && (
            <div className="space-y-4">
              {!hasPointsData ? (
                <div className="text-center py-16 text-secondary">
                  <p className="text-4xl mb-3">🎯</p>
                  <p className="font-semibold mb-1">Sem dados de pontuação</p>
                  <p className="text-sm">Use o placar para registrar pontos por jogador</p>
                </div>
              ) : (
                <>
                  {/* 4 highlight hero cards */}
                  <div className="grid grid-cols-2 gap-3">
                    <HeroCard
                      icon="🏆"
                      label="Mais pontos"
                      player={byTotalPts[0] ?? null}
                      value={byTotalPts[0]?.totalPts ?? '—'}
                      sub={byTotalPts[0] ? `${byTotalPts[0].gamesScored} partida${byTotalPts[0].gamesScored !== 1 ? 's' : ''} pontuadas` : ''}
                      colorClass={COLORS.orange}
                    />
                    <HeroCard
                      icon="⚡"
                      label="Mais pts / partida"
                      player={byPtsPerGame[0] ?? null}
                      value={byPtsPerGame[0]?.ptsPerGame.toFixed(1) ?? '—'}
                      sub={byPtsPerGame[0] ? `${byPtsPerGame[0].totalPts} pts totais` : ''}
                      colorClass={COLORS.orange}
                    />
                    <HeroCard
                      icon="🎯"
                      label="Mais bolas de 3"
                      player={by3Pts[0] ?? null}
                      value={by3Pts[0]?.threePts ?? '—'}
                      sub={by3Pts[0] ? `${by3Pts[0].totalPts} pts totais` : ''}
                      colorClass={COLORS.blue}
                    />
                    <HeroCard
                      icon="📉"
                      label="Menos pontos"
                      player={byLeastPts[0] ?? null}
                      value={byLeastPts[0]?.totalPts ?? '—'}
                      sub={byLeastPts[0] ? `${byLeastPts[0].gamesScored} partida${byLeastPts[0].gamesScored !== 1 ? 's' : ''}` : ''}
                      colorClass={COLORS.red}
                    />
                  </div>

                  {/* Total pts ranking */}
                  <div className="bg-card rounded-2xl p-5 ring-1 ring-card-border">
                    <h3 className="text-xs font-bold text-white/40 uppercase tracking-wide mb-1">Ranking — pontos totais</h3>
                    <div className="divide-y divide-white/5">
                      {byTotalPts.map((player, idx) => (
                        <BarRow
                          key={player.id}
                          rank={idx + 1}
                          player={player}
                          value={player.totalPts}
                          maxValue={byTotalPts[0]?.totalPts || 1}
                          colorClass={COLORS.orange}
                          suffix=" pts"
                          subValue={`${player.ptsPerGame.toFixed(1)} pts/jogo · ${player.twoPts} de 2 · ${player.threePts} de 3`}
                        />
                      ))}
                    </div>
                  </div>

                  {/* 3pts ranking */}
                  <div className="bg-card rounded-2xl p-5 ring-1 ring-card-border">
                    <h3 className="text-xs font-bold text-white/40 uppercase tracking-wide mb-1">Ranking — bolas de 3</h3>
                    <div className="divide-y divide-white/5">
                      {by3Pts.map((player, idx) => (
                        <BarRow
                          key={player.id}
                          rank={idx + 1}
                          player={player}
                          value={player.threePts}
                          maxValue={by3Pts[0]?.threePts || 1}
                          colorClass={COLORS.blue}
                          subValue={`${player.twoPts} de 2 · ${player.totalPts} pts totais`}
                        />
                      ))}
                    </div>
                  </div>
                </>
              )}
            </div>
          )}

          {/* ── VITÓRIAS TAB ── */}
          {activeTab === 'vitorias' && (
            <div className="space-y-4">
              {/* Win highlight cards */}
              <div className="grid grid-cols-2 lg:grid-cols-3 gap-3">
                <HeroCard
                  icon="🏆"
                  label="Mais vitórias"
                  player={byWins[0] ?? null}
                  value={byWins[0]?.wins ?? '—'}
                  sub={byWins[0] ? `${byWins[0].played}j · ${byWins[0].decisive > 0 ? ((byWins[0].wins / byWins[0].decisive) * 100).toFixed(0) : 0}% aproveit.` : ''}
                  colorClass={COLORS.green}
                />
                <HeroCard
                  icon="⭐"
                  label="Melhor aproveit."
                  player={byWinRate[0] ?? null}
                  value={byWinRate[0] ? `${(byWinRate[0].winRate * 100).toFixed(0)}%` : '—'}
                  sub={byWinRate[0] ? `${byWinRate[0].wins}V ${byWinRate[0].losses}D` : ''}
                  colorClass={COLORS.green}
                />
                <HeroCard
                  icon="📉"
                  label="Pior aproveit."
                  player={byWorstRate[0] ?? null}
                  value={byWorstRate[0] ? `${(byWorstRate[0].winRate * 100).toFixed(0)}%` : '—'}
                  sub={byWorstRate[0] ? `${byWorstRate[0].wins}V ${byWorstRate[0].losses}D` : ''}
                  colorClass={COLORS.red}
                />
              </div>

              {/* Wins ranking */}
              <div className="bg-card rounded-2xl p-5 ring-1 ring-card-border">
                <h3 className="text-xs font-bold text-white/40 uppercase tracking-wide mb-1">Ranking — vitórias</h3>
                <div className="divide-y divide-white/5">
                  {byWins.map((player, idx) => {
                    const winPct = player.decisive > 0 ? ((player.wins / player.decisive) * 100).toFixed(0) : '—'
                    return (
                      <BarRow
                        key={player.id}
                        rank={idx + 1}
                        player={player}
                        value={player.wins}
                        maxValue={byWins[0]?.wins || 1}
                        colorClass={COLORS.green}
                        subValue={`${player.played} partidas · ${winPct}% aproveit.`}
                      />
                    )
                  })}
                </div>
              </div>

              {/* Participation ranking */}
              <div className="bg-card rounded-2xl p-5 ring-1 ring-card-border">
                <h3 className="text-xs font-bold text-white/40 uppercase tracking-wide mb-1">Ranking — participações</h3>
                <div className="divide-y divide-white/5">
                  {byMostPlayed.map((player, idx) => (
                    <BarRow
                      key={player.id}
                      rank={idx + 1}
                      player={player}
                      value={player.played}
                      maxValue={byMostPlayed[0]?.played || 1}
                      colorClass={COLORS.green}
                      suffix=" j"
                      subValue={`${player.wins} vitória${player.wins !== 1 ? 's' : ''} · ${player.decisive > 0 ? ((player.wins / player.decisive) * 100).toFixed(0) : 0}% aproveit.`}
                    />
                  ))}
                </div>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  )
}
