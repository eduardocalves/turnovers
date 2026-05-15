import useStore from '../store/useStore'

function consecutiveAbsences(playerId, sortedGames) {
  let count = 0
  for (let i = sortedGames.length - 1; i >= 0; i--) {
    const g = sortedGames[i]
    const participated = g.teamA.includes(playerId) || g.teamB.includes(playerId)
    if (!participated) count++
    else break
  }
  return count
}

function totalParticipations(playerId, games) {
  return games.filter((g) => g.teamA.includes(playerId) || g.teamB.includes(playerId)).length
}

function AlertCard({ icon, label, players, color, emptyMsg }) {
  return (
    <div className="bg-card rounded-2xl ring-1 ring-card-border overflow-hidden">
      <div className={`px-5 py-4 border-b border-white/10 flex items-center gap-3`}>
        <span className="text-2xl">{icon}</span>
        <h3 className="text-white font-bold text-sm">{label}</h3>
        {players.length > 0 && (
          <span className={`ml-auto text-xs font-black px-2.5 py-1 rounded-full ${color}`}>
            {players.length}
          </span>
        )}
      </div>
      {players.length === 0 ? (
        <p className="px-5 py-4 text-white/30 text-sm">{emptyMsg}</p>
      ) : (
        <div className="divide-y divide-white/5">
          {players.map(({ player, value }) => (
            <div key={player.id} className="flex items-center gap-3 px-5 py-3">
              {player.photo ? (
                <img src={player.photo} alt={player.name} className="w-10 h-10 rounded-xl object-cover flex-shrink-0" />
              ) : (
                <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center text-lg flex-shrink-0">🏀</div>
              )}
              <div className="flex-1 min-w-0">
                <p className="text-white font-semibold text-sm truncate">{player.name}</p>
              </div>
              <span className={`text-sm font-black ${color.replace('bg-', 'text-').replace('/20', '')}`}>
                {value}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default function Alerts() {
  const { players, games } = useStore()

  const sortedGames = [...games].sort((a, b) => a.id - b.id)

  if (games.length === 0 || players.length === 0) {
    return (
      <div>
        <div className="mb-8">
          <h1 className="text-3xl font-black">Alertas</h1>
          <p className="text-secondary mt-1">Monitoramento de participação dos jogadores</p>
        </div>
        <div className="text-center py-24 text-secondary">
          <div className="text-6xl mb-4">🔔</div>
          <p className="text-xl font-semibold mb-2">Nenhum dado ainda</p>
          <p className="text-sm">Registre partidas para ver os alertas de participação</p>
        </div>
      </div>
    )
  }

  const absences5 = []
  const absences10 = []
  const mostParticipations = []
  const leastParticipations = []

  players.forEach((player) => {
    const absent = consecutiveAbsences(player.id, sortedGames)
    const total = totalParticipations(player.id, sortedGames)

    if (absent >= 10) absences10.push({ player, value: `${absent} seguidas` })
    else if (absent >= 5) absences5.push({ player, value: `${absent} seguidas` })

    mostParticipations.push({ player, value: `${total} jogos`, _count: total })
    leastParticipations.push({ player, value: `${total} jogos`, _count: total })
  })

  absences5.sort((a, b) => parseInt(b.value) - parseInt(a.value))
  absences10.sort((a, b) => parseInt(b.value) - parseInt(a.value))
  mostParticipations.sort((a, b) => b._count - a._count)
  leastParticipations.sort((a, b) => a._count - b._count)

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-black">Alertas</h1>
        <p className="text-secondary mt-1">Monitoramento de participação dos jogadores</p>
      </div>

      <div className="space-y-4">
        <AlertCard
          icon="🚨"
          label="10+ partidas seguidas sem participar"
          players={absences10}
          color="bg-red-500/20 text-red-400"
          emptyMsg="Nenhum jogador com 10+ ausências consecutivas"
        />
        <AlertCard
          icon="⚠️"
          label="5+ partidas seguidas sem participar"
          players={absences5}
          color="bg-yellow-500/20 text-yellow-400"
          emptyMsg="Nenhum jogador com 5+ ausências consecutivas"
        />
        <AlertCard
          icon="🔥"
          label="Jogadores com mais participações"
          players={mostParticipations}
          color="bg-accent/20 text-accent"
          emptyMsg="Nenhum jogador participou de partidas ainda"
        />
        <AlertCard
          icon="📉"
          label="Jogadores com menos participações"
          players={leastParticipations}
          color="bg-blue-500/20 text-blue-400"
          emptyMsg="Nenhum dado de participação ainda"
        />
      </div>
    </div>
  )
}
