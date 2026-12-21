const KEYS = {
  PLAYERS: 'bball_players',
  GAMES: 'bball_games',
}

export function getPlayers() {
  try {
    return JSON.parse(localStorage.getItem(KEYS.PLAYERS) || '[]')
  } catch {
    return []
  }
}

export function savePlayers(players) {
  try {
    localStorage.setItem(KEYS.PLAYERS, JSON.stringify(players))
  } catch (e) {
    if (e.name === 'QuotaExceededError') {
      alert('Armazenamento cheio. Tente remover fotos de alguns jogadores.')
    }
  }
}

// Removes photo fields accidentally stored in matchStats by older app versions
function stripPhotosFromMatchStats(games) {
  let dirty = false
  const result = games.map((game) => {
    if (!game.matchStats) return game
    let gameDirty = false
    const cleanedStats = {}
    for (const [id, stats] of Object.entries(game.matchStats)) {
      if (stats && stats.photo) {
        const { photo: _p, ...rest } = stats
        cleanedStats[id] = rest
        gameDirty = true
      } else {
        cleanedStats[id] = stats
      }
    }
    if (!gameDirty) return game
    dirty = true
    return { ...game, matchStats: cleanedStats }
  })
  if (dirty) {
    try {
      // Remove before setting — Safari refuses setItem even when new value is
      // smaller if the quota is already full. Removing first frees the space.
      localStorage.removeItem(KEYS.GAMES)
      localStorage.setItem(KEYS.GAMES, JSON.stringify(result))
    } catch {
      // If setItem still fails restore whatever was there (read-only path, no data loss)
    }
  }
  return result
}

export function getGames() {
  try {
    const games = JSON.parse(localStorage.getItem(KEYS.GAMES) || '[]')
    return stripPhotosFromMatchStats(games)
  } catch {
    return []
  }
}

export function saveGames(games) {
  try {
    localStorage.setItem(KEYS.GAMES, JSON.stringify(games))
  } catch (e) {
    if (e.name === 'QuotaExceededError') {
      alert('Armazenamento cheio. Tente remover fotos de alguns jogadores.')
    }
  }
}
