function shuffle(arr, rng) {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

function seededRng(seed) {
  let s = seed
  return () => {
    s = (s * 1664525 + 1013904223) & 0xffffffff
    return (s >>> 0) / 4294967296
  }
}

function buildHistoryMatrix(players, games) {
  const ids = players.map((p) => p.id)
  const matrix = {}
  ids.forEach((a) => {
    matrix[a] = {}
    ids.forEach((b) => { matrix[a][b] = 0 })
  })

  const recent = games.slice(-20)
  recent.forEach((game) => {
    const teams = [game.teamA, game.teamB]
    teams.forEach((team) => {
      for (let i = 0; i < team.length; i++) {
        for (let j = i + 1; j < team.length; j++) {
          const a = team[i], b = team[j]
          if (matrix[a]?.[b] !== undefined) {
            matrix[a][b]++
            matrix[b][a]++
          }
        }
      }
    })
  })

  return matrix
}

function penalty(teamA, teamB, histMatrix) {
  const sumA = teamA.reduce((s, p) => s + p.rating, 0)
  const sumB = teamB.reduce((s, p) => s + p.rating, 0)
  const ratingPenalty = Math.abs(sumA - sumB) * 10

  const tallDiff = Math.abs(
    teamA.filter((p) => p.isTall).length - teamB.filter((p) => p.isTall).length
  ) * 6

  const runnerDiff = Math.abs(
    teamA.filter((p) => p.isRunner).length - teamB.filter((p) => p.isRunner).length
  ) * 4

  const grittyDiff = Math.abs(
    teamA.filter((p) => p.isGritty).length - teamB.filter((p) => p.isGritty).length
  ) * 4

  let historyPenalty = 0
  const allTeams = [teamA, teamB]
  allTeams.forEach((team) => {
    for (let i = 0; i < team.length; i++) {
      for (let j = i + 1; j < team.length; j++) {
        historyPenalty += (histMatrix[team[i].id]?.[team[j].id] ?? 0) * 3
      }
    }
  })

  return ratingPenalty + tallDiff + runnerDiff + grittyDiff + historyPenalty
}

export function divideTeams(players, games, attempt = 0) {
  if (players.length < 10 || players.length > 14) {
    throw new Error('Selecione entre 10 e 14 jogadores')
  }

  const histMatrix = buildHistoryMatrix(players, games)
  const half = Math.floor(players.length / 2)
  const ITERATIONS = 30

  // teamA = COM COLETE, teamB = SEM COLETE
  // Edu Alves always goes to SEM COLETE (teamB)
  const eduAlves = players.find((p) =>
    p.name.toLowerCase().replace(/\s+/g, ' ').trim().includes('edu alves')
  )
  const others = eduAlves ? players.filter((p) => p.id !== eduAlves.id) : players

  let best = null
  let bestPenalty = Infinity

  for (let i = 0; i < ITERATIONS; i++) {
    const rng = seededRng((attempt * ITERATIONS + i + 1) * 31337)
    const shuffled = shuffle(others, rng)

    let teamA, teamB
    if (eduAlves) {
      teamA = shuffled.slice(0, half)
      teamB = [eduAlves, ...shuffled.slice(half)]
    } else {
      teamA = shuffled.slice(0, half)
      teamB = shuffled.slice(half)
    }

    const p = penalty(teamA, teamB, histMatrix)
    if (p < bestPenalty) {
      bestPenalty = p
      best = { teamA, teamB }
    }
  }

  return best
}
