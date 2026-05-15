import { useState } from 'react'
import useStore from '../store/useStore'
import PlayerCard from '../components/PlayerCard'
import PlayerForm from '../components/PlayerForm'
import TeamPreviewModal from '../components/TeamPreviewModal'
import { divideTeams } from '../utils/divideTeams'

export default function Players() {
  const { players, games, addPlayer, updatePlayer, deletePlayer, togglePlayerSelection, deselectAllPlayers, addGame } = useStore()
  const [showForm, setShowForm] = useState(false)
  const [editPlayer, setEditPlayer] = useState(null)
  const [preview, setPreview] = useState(null)
  const [attempt, setAttempt] = useState(0)

  const sortedPlayers = [...players].sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'))
  const selected = players.filter((p) => p.selectedForWeek)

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
          {selected.length > 0 && (
            <button
              onClick={deselectAllPlayers}
              className="px-5 py-2.5 rounded-full border border-black/20 text-secondary text-sm font-semibold hover:bg-black/5 transition-colors"
            >
              Desmarcar todos
            </button>
          )}
          <button
            onClick={() => { setEditPlayer(null); setShowForm(true) }}
            className="px-5 py-2.5 rounded-full bg-primary text-white text-sm font-semibold hover:bg-black/80 transition-colors"
          >
            + Jogador
          </button>
          <button
            onClick={handleDivide}
            disabled={!canDivide}
            className={`px-5 py-2.5 rounded-full text-sm font-black transition-all ${
              canDivide
                ? 'bg-accent text-primary hover:bg-accent-dark'
                : 'bg-black/10 text-secondary cursor-not-allowed'
            }`}
            title={!canDivide ? 'Selecione entre 10 e 14 jogadores' : ''}
          >
            Dividir Times {canDivide ? `(${selected.length})` : ''}
          </button>
        </div>
      </div>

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

      {/* Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
        {sortedPlayers.map((p) => (
          <PlayerCard
            key={p.id}
            player={p}
            onEdit={handleEdit}
            onDelete={handleDelete}
            onToggleSelect={togglePlayerSelection}
          />
        ))}
      </div>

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
