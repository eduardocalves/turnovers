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

function freeUpSpace() {
  try {
    const rawGames = localStorage.getItem(KEYS.GAMES)
    if (!rawGames) return false
    const games = JSON.parse(rawGames)
    // Strip matchEvents from finished games — they aren't needed after the game ends
    const trimmed = games.map((g) =>
      g.winner != null ? { ...g, matchEvents: [] } : g
    )
    const trimmedStr = JSON.stringify(trimmed)
    if (trimmedStr.length >= rawGames.length) return false
    localStorage.removeItem(KEYS.GAMES)
    localStorage.setItem(KEYS.GAMES, trimmedStr)
    return true
  } catch {
    return false
  }
}

export function savePlayers(players) {
  try {
    localStorage.setItem(KEYS.PLAYERS, JSON.stringify(players))
  } catch (e) {
    if (e.name === 'QuotaExceededError') {
      if (freeUpSpace()) {
        try {
          localStorage.setItem(KEYS.PLAYERS, JSON.stringify(players))
          return
        } catch {}
      }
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

function storageUsedBytes() {
  let total = 0
  try {
    for (const key of Object.keys(localStorage)) {
      total += (key.length + (localStorage[key] || '').length) * 2
    }
  } catch {}
  return total
}

export function getGames() {
  try {
    const games = JSON.parse(localStorage.getItem(KEYS.GAMES) || '[]')
    const cleaned = stripPhotosFromMatchStats(games)
    // Proactively free matchEvents from finished games when storage is above 4 MB
    if (storageUsedBytes() > 4 * 1024 * 1024) {
      freeUpSpace()
    }
    return cleaned
  } catch {
    return []
  }
}

export async function recompressPlayerPhotos() {
  try {
    const raw = localStorage.getItem(KEYS.PLAYERS)
    if (!raw) return 0
    const players = JSON.parse(raw)
    const MAX = 128
    const QUALITY = 0.65

    const recompressed = await Promise.all(players.map((p) => {
      if (!p.photo) return Promise.resolve(p)
      // Skip if already small (< ~18KB base64 ≈ 128px JPEG)
      if (p.photo.length < 25000) return Promise.resolve(p)
      return new Promise((resolve) => {
        const img = new Image()
        img.onload = () => {
          const scale = Math.min(MAX / img.width, MAX / img.height, 1)
          const canvas = document.createElement('canvas')
          canvas.width = Math.round(img.width * scale)
          canvas.height = Math.round(img.height * scale)
          canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height)
          resolve({ ...p, photo: canvas.toDataURL('image/jpeg', QUALITY) })
        }
        img.onerror = () => resolve(p)
        img.src = p.photo
      })
    }))

    localStorage.removeItem(KEYS.PLAYERS)
    localStorage.setItem(KEYS.PLAYERS, JSON.stringify(recompressed))
    return recompressed
  } catch {
    return null
  }
}

export function getStorageUsage() {
  const used = storageUsedBytes()
  const limit = 5 * 1024 * 1024
  return {
    usedKB: Math.round(used / 1024),
    usedPercent: Math.min(100, Math.round((used / limit) * 100)),
  }
}

export function purgeMatchEvents() {
  try {
    const raw = localStorage.getItem(KEYS.GAMES)
    if (!raw) return 0
    const games = JSON.parse(raw)
    const trimmed = games.map((g) =>
      g.winner != null ? { ...g, matchEvents: [] } : g
    )
    const trimmedStr = JSON.stringify(trimmed)
    const freedKB = Math.max(0, Math.round((raw.length - trimmedStr.length) * 2 / 1024))
    localStorage.removeItem(KEYS.GAMES)
    localStorage.setItem(KEYS.GAMES, trimmedStr)
    return freedKB
  } catch {
    return 0
  }
}

export function saveGames(games) {
  try {
    localStorage.setItem(KEYS.GAMES, JSON.stringify(games))
  } catch (e) {
    if (e.name === 'QuotaExceededError') {
      // Free space by stripping matchEvents from finished games, then retry
      if (freeUpSpace()) {
        try {
          // freeUpSpace already rewrote bball_games without matchEvents,
          // so merge the in-memory games (which may have the new data) on top
          localStorage.removeItem(KEYS.GAMES)
          localStorage.setItem(KEYS.GAMES, JSON.stringify(
            games.map((g) => g.winner != null ? { ...g, matchEvents: [] } : g)
          ))
          return
        } catch {}
      }
      alert('Armazenamento cheio. Tente remover fotos de alguns jogadores.')
    }
  }
}
