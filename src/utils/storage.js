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

export function getGames() {
  try {
    return JSON.parse(localStorage.getItem(KEYS.GAMES) || '[]')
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
