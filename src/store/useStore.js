import { create } from 'zustand'
import { getPlayers, savePlayers, getGames, saveGames } from '../utils/storage'

const useStore = create((set, get) => ({
  players: getPlayers(),
  games: getGames(),

  addPlayer: (player) => {
    const players = [...get().players, { ...player, id: crypto.randomUUID() }]
    set({ players })
    savePlayers(players)
  },

  updatePlayer: (id, data) => {
    const players = get().players.map((p) => (p.id === id ? { ...p, ...data } : p))
    set({ players })
    savePlayers(players)
  },

  deletePlayer: (id) => {
    const players = get().players.filter((p) => p.id !== id)
    set({ players })
    savePlayers(players)
  },

  togglePlayerSelection: (id) => {
    const players = get().players.map((p) =>
      p.id === id ? { ...p, selectedForWeek: !p.selectedForWeek } : p
    )
    set({ players })
    savePlayers(players)
  },

  deselectAllPlayers: () => {
    const players = get().players.map((p) => ({ ...p, selectedForWeek: false }))
    set({ players })
    savePlayers(players)
  },

  addGame: (teamA, teamB) => {
    const games = get().games
    const nextId = games.length > 0 ? Math.max(...games.map((g) => g.id)) + 1 : 1
    const newGame = {
      id: nextId,
      date: new Date().toISOString(),
      teamA,
      teamB,
      winner: null,
    }
    const updated = [...games, newGame]
    set({ games: updated })
    saveGames(updated)
    return newGame
  },

  updateGame: (id, data) => {
    const games = get().games.map((g) => (g.id === id ? { ...g, ...data } : g))
    set({ games })
    saveGames(games)
  },

  deleteGame: (id) => {
    const games = get().games.filter((g) => g.id !== id)
    set({ games })
    saveGames(games)
  },

  importData: (players, games) => {
    // Strip matchEvents from finished games to save space — matchStats already has the final scores
    const trimmedGames = games.map((g) =>
      g.winner != null ? { ...g, matchEvents: [] } : g
    )
    set({ players, games: trimmedGames })
    savePlayers(players)
    saveGames(trimmedGames)
  },

  getWinsPerPlayer: () => {
    const { games, players } = get()
    const winsMap = {}
    players.forEach((p) => { winsMap[p.id] = 0 })

    games.forEach((game) => {
      if (!game.winner) return
      const winningTeam = game.winner === 'A' ? game.teamA : game.teamB
      winningTeam.forEach((pid) => {
        if (winsMap[pid] !== undefined) winsMap[pid]++
        else winsMap[pid] = 1
      })
    })

    return winsMap
  },
}))

export default useStore
