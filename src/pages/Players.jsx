import { useState, useRef, useMemo } from 'react'
import useStore from '../store/useStore'
import PlayerCard from '../components/PlayerCard'
import PlayerForm from '../components/PlayerForm'
import TeamPreviewModal from '../components/TeamPreviewModal'
import { divideTeams } from '../utils/divideTeams'
import { getStorageUsage, purgeMatchEvents, recompressPlayerPhotos } from '../utils/storage'

export default function Players() {
  const { players, games, addPlayer, updatePlayer, deletePlayer, togglePlayerSelection, deselectAllPlayers, addGame, importData } = useStore()
  const [showForm, setShowForm] = useState(false)
  const [editPlayer, setEditPlayer] = useState(null)
  const [preview, setPreview] = useState(null)
  const [attempt, setAttempt] = useState(0)
  const importRef = useRef()
  const [storage, setStorage] = useState(() => getStorageUsage())
  const [freeing, setFreeing] = useState(false)

  const sortedPlayers = [...players].sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'))
  const selected = players.filter((p) => p.selectedForWeek)
  const [showAbsent, setShowAbsent] = useState(false)

  const sortedGames = useMemo(() => [...games].sort((a, b) => a.id - b.id), [games])

  const { activePlayers, absentPlayers } = useMemo(() => {
    const active = []
    const absent = []
    sortedPlayers.forEach((p) => {
      let count = 0
      for (let i = sortedGames.length - 1; i >= 0; i--) {
        const g = sortedGames[i]
        if (!g.teamA.includes(p.id) && !g.teamB.includes(p.id)) count++
        else break
      }
      if (count >= 10) absent.push(p)
      else active.push(p)
    })
    return { activePlayers: active, absentPlayers: absent }
  }, [sortedPlayers, sortedGames])

  function handleSave(form) {
    if (editPlayer) {
      updatePlayer(editPlayer.id, form)
    } else {
      addPlayer(form)
    }
    setShowForm(false)
    setEditPlayer(null)
  }

  function handleEdit(player) {
    setEditPlayer(player)
    setShowForm(true)
  }

  function handleDelete(id) {
    if (confirm('Excluir jogador?')) deletePlayer(id)
  }

  function handleExport() {
    const data = JSON.stringify({ players, games }, null, 2)
    const blob = new Blob([data], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'turnovers-backup.json'
    a.click()
    URL.revokeObjectURL(url)
  }

  function handleImport(e) {
    const file = e.target.files[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = (ev) => {
      try {
        const { players, games } = JSON.parse(ev.target.result)
        if (!Array.isArray(players) || !Array.isArray(games)) throw new Error()
        if (confirm(`Importar ${players.length} jogadores e ${games.length} partidas? Os dados atuais serão substituídos.`)) {
          importData(players, games)
          setStorage(getStorageUsage())
        }
      } catch {
        alert('Arquivo inválido.')
      }
      e.target.value = ''
    }
    reader.readAsText(file)
  }

  async function handleFreeSpace() {
    setFreeing(true)
    purgeMatchEvents()
    const recompressed = await recompressPlayerPhotos()
    if (recompressed) {
      useStore.setState({ players: recompressed })
    }
    setStorage(getStorageUsage())
    setFreeing(false)
  }

  function handleDivide() {
    try {
      const result = divideTeams(selected, games, attempt)
      setPreview(result)
    } catch (e) {
      alert(e.message)
    }
  }

  function handleRegenerate() {
    const nextAttempt = attempt + 1
    setAttempt(nextAttempt)
    const result = divideTeams(selected, games, nextAttempt)
    setPreview(result)
  }

  function handleAccept() {
    addGame(
      preview.teamA.map((p) => p.id),
      preview.teamB.map((p) => p.id)
    )
    setPreview(null)
    setAttempt(0)
    alert('Times salvos! Veja o histórico.')
  }

  const canDivide = selected.length >= 10 && selected.length <= 14

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-black">Jogadores</h1>
          <p className="text-secondary mt-1">
            {players.length} cadastrado{players.length !== 1 ? 's' : ''} · {selected.length} selecionado
            {selected.length !== 1 ? 's' : ''} esta semana
          </p>
        </div>
        <div className="flex gap-3">
          <button
            onClick={handleExport}
            className="px-5 py-2.5 rounded-full border border-white/15 text-secondary text-sm font-semibold hover:text-primary hover:bg-white/5 transition-colors"
          >
            Exportar
          </button>
          <button
            onClick={() => importRef.current?.click()}
            className="px-5 py-2.5 rounded-full border border-white/15 text-secondary text-sm font-semibold hover:text-primary hover:bg-white/5 transition-colors"
          >
            Importar
          </button>
          <input ref={importRef} type="file" accept=".json" onChange={handleImport} className="hidden" />
          {games.length > 0 && (
            <button
              onClick={handleFreeSpace}
              disabled={freeing}
              title={`Armazenamento: ${storage.usedKB}KB`}
              className="px-5 py-2.5 rounded-full border border-white/15 text-secondary text-sm font-semibold hover:text-primary hover:bg-white/5 transition-colors disabled:opacity-50"
            >
              {freeing ? 'Liberando…' : 'Liberar espaço'}
            </button>
          )}
          {selected.length > 0 && (
            <button
              onClick={deselectAllPlayers}
              className="px-5 py-2.5 rounded-full border border-white/15 text-secondary text-sm font-semibold hover:text-primary hover:bg-white/5 transition-colors"
            >
              Desmarcar todos
            </button>
          )}
          <button
            onClick={() => { setEditPlayer(null); setShowForm(true) }}
            className="px-5 py-2.5 rounded-full bg-white/10 text-primary text-sm font-semibold border border-white/20 hover:bg-white/15 transition-colors"
          >
            + Jogador
          </button>
          <button
            onClick={handleDivide}
            disabled={!canDivide}
            className={`px-5 py-2.5 rounded-full text-sm font-black transition-all ${
              canDivide
                ? 'bg-accent text-primary hover:bg-accent-dark'
                : 'bg-white/5 text-secondary cursor-not-allowed'
            }`}
            title={!canDivide ? 'Selecione entre 10 e 14 jogadores' : ''}
          >
            Dividir Times {canDivide ? `(${selected.length})` : ''}
          </button>
        </div>
      </div>

      {/* Storage warning banner */}
      {storage.usedPercent >= 70 && (
        <div className={`mb-6 p-4 rounded-xl flex items-center justify-between gap-4 ${
          storage.usedPercent >= 90
            ? 'bg-red-500/10 border border-red-500/30'
            : 'bg-amber-400/10 border border-amber-400/30'
        }`}>
          <div className="flex items-center gap-3 min-w-0">
            <span className="text-xl flex-shrink-0">{storage.usedPercent >= 90 ? '🚨' : '⚠️'}</span>
            <div className="min-w-0">
              <p className={`text-sm font-bold ${storage.usedPercent >= 90 ? 'text-red-400' : 'text-amber-400'}`}>
                Armazenamento alto: {storage.usedKB}KB usados
              </p>
              <p className="text-white/40 text-xs mt-0.5">
                Libere espaço removendo os logs de eventos das partidas finalizadas (os placar e estatísticas são mantidos)
              </p>
            </div>
          </div>
          <button
            onClick={handleFreeSpace}
            className={`px-4 py-2 rounded-xl text-sm font-black flex-shrink-0 transition-colors ${
              storage.usedPercent >= 90
                ? 'bg-red-500 hover:bg-red-400 text-white'
                : 'bg-amber-400 hover:bg-amber-300 text-slate-950'
            }`}
          >
            Liberar espaço
          </button>
        </div>
      )}

      {/* Info banner when not enough selected */}
      {selected.length > 0 && !canDivide && (
        <div className="mb-6 p-4 rounded-xl bg-accent/10 border border-accent/20 text-sm text-primary">
          {selected.length < 10
            ? `Selecione mais ${10 - selected.length} jogador${10 - selected.length !== 1 ? 'es' : ''} para dividir os times.`
            : `Máximo de 14 jogadores selecionados. Desmarque ${selected.length - 14}.`}
        </div>
      )}

      {/* Empty state */}
      {players.length === 0 && (
        <div className="text-center py-24 text-secondary">
          <div className="text-6xl mb-4">🏀</div>
          <p className="text-xl font-semibold mb-2">Nenhum jogador ainda</p>
          <p className="text-sm">Clique em "+ Jogador" para começar</p>
        </div>
      )}

      {/* Active players grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
        {activePlayers.map((p) => (
          <PlayerCard
            key={p.id}
            player={p}
            onEdit={handleEdit}
            onDelete={handleDelete}
            onToggleSelect={togglePlayerSelection}
          />
        ))}
      </div>

      {/* Absent players group */}
      {absentPlayers.length > 0 && (
        <div className="mt-8">
          <button
            onClick={() => setShowAbsent((v) => !v)}
            className="w-full flex items-center gap-3 py-3 px-4 rounded-2xl bg-white/5 border border-white/10 hover:bg-white/8 transition-colors text-left"
          >
            <span className="text-lg">😴</span>
            <div className="flex-1">
              <span className="text-red-400 font-bold text-sm">
                Jogadores ausentes há 10+ partidas
              </span>
              <span className="ml-2 text-xs font-black px-2 py-0.5 rounded-full bg-red-500/20 text-red-400">
                {absentPlayers.length}
              </span>
            </div>
            <span className="text-white/30 text-sm font-bold transition-transform duration-200" style={{ transform: showAbsent ? 'rotate(180deg)' : 'rotate(0deg)' }}>
              ▼
            </span>
          </button>

          {showAbsent && (
            <div className="mt-3 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
              {absentPlayers.map((p) => (
                <PlayerCard
                  key={p.id}
                  player={p}
                  onEdit={handleEdit}
                  onDelete={handleDelete}
                  onToggleSelect={togglePlayerSelection}
                />
              ))}
            </div>
          )}
        </div>
      )}

      {/* Modals */}
      {showForm && (
        <PlayerForm
          initial={editPlayer}
          onSave={handleSave}
          onClose={() => { setShowForm(false); setEditPlayer(null) }}
        />
      )}

      {preview && (
        <TeamPreviewModal
          teamA={preview.teamA}
          teamB={preview.teamB}
          onAccept={handleAccept}
          onRegenerate={handleRegenerate}
          onClose={() => { setPreview(null); setAttempt(0) }}
        />
      )}
    </div>
  )
}
