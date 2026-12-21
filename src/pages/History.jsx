import { useState } from 'react'
import useStore from '../store/useStore'

const TEAM_LABELS = { A: 'TIME COM COLETE', B: 'TIME SEM COLETE' }
const TEAM_COLORS = { A: 'text-accent', B: 'text-blue-400' }

function loadImg(src) {
  return new Promise((resolve) => {
    if (!src) { resolve(null); return }
    const img = new Image()
    img.onload = () => resolve(img)
    img.onerror = () => resolve(null)
    img.src = src
  })
}

function fillRoundRect(ctx, x, y, w, h, r, color) {
  ctx.fillStyle = color
  ctx.beginPath()
  ctx.roundRect(x, y, w, h, r)
  ctx.fill()
}

async function exportTeamsImage(teamAIds, teamBIds, getPlayer, gameDate) {
  const comColete = teamAIds.map(getPlayer).filter(Boolean)
  const semColete = teamBIds.map(getPlayer).filter(Boolean)

  const comPhotos = await Promise.all(comColete.map((p) => loadImg(p.photo)))
  const semPhotos = await Promise.all(semColete.map((p) => loadImg(p.photo)))

  const scale = 2
  const W = 700
  const OUT = 20       // outer margin (canvas → card)
  const INN = 20       // inner margin (card → content)
  const MID = W / 2
  const GAP = 16       // gap around center divider
  const COL_X_A = OUT + INN
  const COL_X_B = MID + GAP / 2
  const COL_W = MID - COL_X_A - GAP / 2

  const PHOTO = 36
  const ROW_H = 52
  const ROW_GAP = 6
  const HEADER_H = 128
  const maxRows = Math.max(comColete.length, semColete.length)
  const H = OUT + HEADER_H + maxRows * (ROW_H + ROW_GAP) + INN + OUT

  const canvas = document.createElement('canvas')
  canvas.width = W * scale
  canvas.height = H * scale
  const ctx = canvas.getContext('2d')
  ctx.scale(scale, scale)

  // Canvas background
  ctx.fillStyle = '#EEEDE9'
  ctx.fillRect(0, 0, W, H)

  // Card
  fillRoundRect(ctx, OUT, OUT, W - OUT * 2, H - OUT * 2, 16, '#1C1C1C')

  // Title
  ctx.fillStyle = '#ffffff'
  ctx.font = 'bold 20px Inter, system-ui, sans-serif'
  ctx.textAlign = 'center'
  ctx.fillText('DIVISÃO DOS TIMES', W / 2, OUT + 44)

  // Date
  const dateStr = new Date(gameDate).toLocaleDateString('pt-BR', {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
  })
  ctx.fillStyle = '#888888'
  ctx.font = '13px Inter, system-ui, sans-serif'
  ctx.fillText(dateStr, W / 2, OUT + 64)

  // Divider below header text
  ctx.strokeStyle = '#2E2E2E'
  ctx.lineWidth = 1
  ctx.beginPath()
  ctx.moveTo(OUT + INN, OUT + 78)
  ctx.lineTo(W - OUT - INN, OUT + 78)
  ctx.stroke()

  // Column headers
  ctx.font = 'bold 13px Inter, system-ui, sans-serif'
  ctx.textAlign = 'left'
  ctx.fillStyle = '#3DDC6E'
  ctx.fillText('TIME COM COLETE', COL_X_A, OUT + 102)
  ctx.fillStyle = '#60a5fa'
  ctx.fillText('TIME SEM COLETE', COL_X_B, OUT + 102)

  // Divider below column headers
  ctx.strokeStyle = '#2E2E2E'
  ctx.lineWidth = 1
  ctx.beginPath()
  ctx.moveTo(OUT + INN, OUT + 114)
  ctx.lineTo(W - OUT - INN, OUT + 114)
  ctx.stroke()

  // Center vertical divider
  ctx.beginPath()
  ctx.moveTo(MID, OUT + 78)
  ctx.lineTo(MID, H - OUT - INN)
  ctx.stroke()

  // Draw player row
  const drawPlayer = (player, photo, colX, rowIndex) => {
    const y = OUT + HEADER_H + rowIndex * (ROW_H + ROW_GAP)

    fillRoundRect(ctx, colX, y, COL_W, ROW_H, 10, 'rgba(255,255,255,0.05)')

    const photoX = colX + 10
    const photoY = y + (ROW_H - PHOTO) / 2
    const cx = photoX + PHOTO / 2
    const cy = photoY + PHOTO / 2

    ctx.save()
    ctx.beginPath()
    ctx.arc(cx, cy, PHOTO / 2, 0, Math.PI * 2)
    if (photo) {
      ctx.clip()
      ctx.drawImage(photo, photoX, photoY, PHOTO, PHOTO)
    } else {
      ctx.fillStyle = 'rgba(255,255,255,0.1)'
      ctx.fill()
      ctx.fillStyle = 'rgba(255,255,255,0.5)'
      ctx.font = 'bold 13px Inter, system-ui, sans-serif'
      ctx.textAlign = 'center'
      const initials = player.name.split(' ').slice(0, 2).map((w) => w[0].toUpperCase()).join('')
      ctx.fillText(initials, cx, cy + 5)
    }
    ctx.restore()

    ctx.fillStyle = '#ffffff'
    ctx.font = '13px Inter, system-ui, sans-serif'
    ctx.textAlign = 'left'
    const nameX = photoX + PHOTO + 10
    const maxW = COL_W - PHOTO - 30
    let name = player.name
    ctx.font = '13px Inter, system-ui, sans-serif'
    while (ctx.measureText(name).width > maxW && name.length > 1) {
      name = name.slice(0, -1)
    }
    if (name !== player.name) name += '…'
    ctx.fillText(name, nameX, y + ROW_H / 2 + 5)
  }

  comColete.forEach((p, i) => drawPlayer(p, comPhotos[i], COL_X_A, i))
  semColete.forEach((p, i) => drawPlayer(p, semPhotos[i], COL_X_B, i))

  canvas.toBlob(async (blob) => {
    try {
      await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })])
    } catch {
      // clipboard not supported or denied
    }
  }, 'image/png')
}

function GameDetailModal({ game, players, onClose, onSave }) {
  const getPlayer = (id) => players.find((p) => p.id === id)

  const [teamA, setTeamA] = useState([...game.teamA])
  const [teamB, setTeamB] = useState([...game.teamB])
  const [winner, setWinner] = useState(game.winner)
  const [date, setDate] = useState(game.date.slice(0, 10))

  function movePlayer(id, from) {
    if (from === 'A') {
      setTeamA((t) => t.filter((pid) => pid !== id))
      setTeamB((t) => [...t, id])
    } else {
      setTeamB((t) => t.filter((pid) => pid !== id))
      setTeamA((t) => [...t, id])
    }
  }

  function PlayerRow({ id, team }) {
    const p = getPlayer(id)
    if (!p) return null
    const other = team === 'A' ? 'B' : 'A'
    return (
      <div className="flex items-center gap-3 py-2 border-b border-white/5 last:border-0">
        {p.photo ? (
          <img src={p.photo} alt={p.name} className="w-8 h-8 rounded-lg object-cover flex-shrink-0" />
        ) : (
          <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center text-base flex-shrink-0">
            🏀
          </div>
        )}
        <div className="flex-1 min-w-0">
          <p className="text-white text-sm font-medium truncate">{p.name}</p>
        </div>
        <button
          onClick={() => movePlayer(id, team)}
          className="text-xs text-white/30 hover:text-accent transition-colors px-2 py-1 rounded-lg hover:bg-accent/10"
        >
          → {TEAM_LABELS[other]}
        </button>
      </div>
    )
  }

  const totalA = teamA.reduce((s, id) => { const p = getPlayer(id); return s + (p?.rating || 0) }, 0)
  const totalB = teamB.reduce((s, id) => { const p = getPlayer(id); return s + (p?.rating || 0) }, 0)

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
      <div className="bg-card rounded-2xl w-full max-w-xl max-h-[90vh] flex flex-col shadow-2xl">
        <div className="p-6 border-b border-white/10 flex items-center justify-between flex-shrink-0">
          <div>
            <h2 className="text-white font-black text-xl">Jogo #{game.id}</h2>
            <p className="text-white/40 text-sm">
              {new Date(game.date).toLocaleDateString('pt-BR', {
                weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
              })}
            </p>
          </div>
          <button
            onClick={onClose}
            className="text-white/40 hover:text-white transition-colors w-8 h-8 flex items-center justify-center rounded-lg hover:bg-white/10"
          >
            ✕
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-6 scrollbar-thin">
          {/* Date */}
          <div>
            <p className="text-white/60 text-xs font-medium uppercase tracking-wide mb-2">Data da partida</p>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full bg-white/10 text-white rounded-xl px-4 py-3 text-sm border border-white/10 focus:outline-none focus:border-accent transition-colors"
            />
          </div>

          {/* Winner */}
          <div>
            <p className="text-white/60 text-xs font-medium uppercase tracking-wide mb-2">Vencedor</p>
            <div className="flex gap-2">
              {['A', 'B', null].map((opt) => (
                <button
                  key={String(opt)}
                  onClick={() => setWinner(opt)}
                  className={`flex-1 py-2 rounded-xl text-sm font-semibold transition-all border ${
                    winner === opt
                      ? opt === 'A'
                        ? 'bg-accent/20 border-accent text-accent'
                        : opt === 'B'
                        ? 'bg-blue-500/20 border-blue-400 text-blue-400'
                        : 'bg-white/10 border-white/30 text-white'
                      : 'border-white/10 text-white/40 hover:bg-white/5'
                  }`}
                >
                  {opt === null ? 'Em aberto' : TEAM_LABELS[opt]}
                </button>
              ))}
            </div>
          </div>

          {/* Teams */}
          <div className="grid grid-cols-2 gap-4">
            {['A', 'B'].map((team) => {
              const ids = team === 'A' ? teamA : teamB
              const total = team === 'A' ? totalA : totalB
              return (
                <div key={team}>
                  <div className="flex items-center justify-between mb-2">
                    <p className={`${TEAM_COLORS[team]} font-black text-sm`}>
                      {TEAM_LABELS[team]} {winner === team && '🏆'}
                    </p>
                    <span className="text-white/40 text-xs">Total: {total.toFixed(1)}</span>
                  </div>
                  <div className="bg-white/5 rounded-xl px-3">
                    {ids.map((id) => <PlayerRow key={id} id={id} team={team} />)}
                  </div>
                </div>
              )
            })}
          </div>

          {/* Placar final */}
          {game.matchStats != null && (
            <div>
              <p className="text-white/60 text-xs font-medium uppercase tracking-wide mb-2">Placar final</p>
              <div className="flex items-center justify-center gap-8 bg-white/5 rounded-xl py-5">
                <div className="text-center">
                  <p className="text-accent text-xs font-black uppercase tracking-widest mb-1">Colete</p>
                  <p className="text-accent font-black text-5xl" style={{ fontVariantNumeric: 'tabular-nums' }}>{game.matchStats.scoreA}</p>
                </div>
                <span className="text-white/20 font-black text-2xl">×</span>
                <div className="text-center">
                  <p className="text-blue-400 text-xs font-black uppercase tracking-widest mb-1">Sem Colete</p>
                  <p className="text-blue-400 font-black text-5xl" style={{ fontVariantNumeric: 'tabular-nums' }}>{game.matchStats.scoreB}</p>
                </div>
              </div>
            </div>
          )}

          {/* Pontuação por jogador */}
          {game.matchStats != null && (
            <div>
              <p className="text-white/60 text-xs font-medium uppercase tracking-wide mb-2">Pontuação por jogador</p>
              <div className="grid grid-cols-2 gap-3">
                {[
                  { stats: game.matchStats.coleteStats || [], label: 'Colete', color: 'text-accent', borderClass: 'border-accent/20', bgClass: 'bg-accent/5' },
                  { stats: game.matchStats.semColeteStats || [], label: 'Sem Colete', color: 'text-blue-400', borderClass: 'border-blue-400/20', bgClass: 'bg-blue-400/5' },
                ].map(({ stats, label, color, borderClass, bgClass }) => (
                  <div key={label} className={`rounded-xl border ${borderClass} overflow-hidden`}>
                    <div className={`px-3 py-2 ${bgClass} text-xs font-black uppercase tracking-wider ${color}`}>{label}</div>
                    <table className="w-full text-left text-xs">
                      <thead>
                        <tr className="border-b border-white/5 text-white/30">
                          <th className="px-3 py-1.5 font-medium">Atleta</th>
                          <th className="px-2 py-1.5 font-medium text-center">2pts</th>
                          <th className="px-2 py-1.5 font-medium text-center">3pts</th>
                          <th className="px-2 py-1.5 font-medium text-right">Total</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/5">
                        {stats.map((r) => (
                          <tr key={r.id}>
                            <td className="px-3 py-2 text-white font-medium">{r.name}</td>
                            <td className="px-2 py-2 text-center text-white/40" style={{ fontVariantNumeric: 'tabular-nums' }}>{r.twoPts}</td>
                            <td className="px-2 py-2 text-center text-white/40" style={{ fontVariantNumeric: 'tabular-nums' }}>{r.threePts}</td>
                            <td className={`px-2 py-2 text-right font-black ${r.totalPts > 0 ? color : 'text-white/30'}`} style={{ fontVariantNumeric: 'tabular-nums' }}>{r.totalPts}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="p-6 border-t border-white/10 flex gap-3 flex-shrink-0">
          <button
            onClick={() => exportTeamsImage(teamA, teamB, getPlayer, game.date)}
            className="px-4 py-3 rounded-xl border border-white/20 text-white/70 hover:text-white hover:bg-white/10 transition-all text-sm font-semibold"
          >
            📷 Exportar
          </button>
          <button
            onClick={onClose}
            className="flex-1 py-3 rounded-xl border border-white/20 text-white/60 hover:text-white hover:bg-white/10 transition-all text-sm font-medium"
          >
            Cancelar
          </button>
          <button
            onClick={() => onSave({ teamA, teamB, winner, date: new Date(date + 'T12:00:00').toISOString() })}
            className="flex-1 py-3 rounded-xl bg-accent text-primary font-black text-sm hover:bg-accent-dark transition-colors"
          >
            Salvar alterações
          </button>
        </div>
      </div>
    </div>
  )
}

export default function History() {
  const { games, players, updateGame, deleteGame } = useStore()
  const [selectedGame, setSelectedGame] = useState(null)

  const getPlayer = (id) => players.find((p) => p.id === id)

  function handleSave(data) {
    updateGame(selectedGame.id, data)
    setSelectedGame(null)
  }

  const sorted = [...games].sort((a, b) => b.id - a.id)

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-black">Histórico</h1>
        <p className="text-secondary mt-1">
          {games.length} partida{games.length !== 1 ? 's' : ''} registrada{games.length !== 1 ? 's' : ''}
        </p>
      </div>

      {games.length === 0 && (
        <div className="text-center py-24 text-secondary">
          <div className="text-6xl mb-4">📋</div>
          <p className="text-xl font-semibold mb-2">Nenhuma partida ainda</p>
          <p className="text-sm">Divida os times na tela de Jogadores para criar partidas</p>
        </div>
      )}

      <div className="space-y-3">
        {sorted.map((game) => {
          const sumA = game.teamA.reduce((s, id) => s + (getPlayer(id)?.rating || 0), 0)
          const sumB = game.teamB.reduce((s, id) => s + (getPlayer(id)?.rating || 0), 0)

          return (
            <div
              key={game.id}
              className="bg-card rounded-2xl p-4 ring-1 ring-card-border hover:ring-white/20 transition-all cursor-pointer"
              onClick={() => setSelectedGame(game)}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-xl bg-accent/20 flex items-center justify-center flex-shrink-0">
                    <span className="text-accent font-black text-sm">#{game.id}</span>
                  </div>
                  <div>
                    <p className="text-white font-semibold text-sm">
                      {new Date(game.date).toLocaleDateString('pt-BR', {
                        weekday: 'short', day: 'numeric', month: 'short',
                      })}
                    </p>
                    <p className="text-white/40 text-xs">
                      {game.teamA.length + game.teamB.length} jogadores
                      {game.matchStats != null
                        ? ` · ${game.matchStats.scoreA} × ${game.matchStats.scoreB} pts`
                        : ` · C: ${sumA.toFixed(1)} vs S: ${sumB.toFixed(1)}`}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  {game.winner ? (
                    <span className={`px-3 py-1 rounded-full text-xs font-black ${
                      game.winner === 'A' ? 'bg-accent/20 text-accent' : 'bg-blue-500/20 text-blue-400'
                    }`}>
                      🏆 {TEAM_LABELS[game.winner]}
                    </span>
                  ) : (
                    <span className="px-3 py-1 rounded-full text-xs font-medium bg-white/10 text-white/40">
                      Em aberto
                    </span>
                  )}

                  <div className="flex -space-x-2">
                    {game.teamA.slice(0, 3).map((id) => {
                      const p = getPlayer(id)
                      return p?.photo ? (
                        <img key={id} src={p.photo} alt={p.name} className="w-7 h-7 rounded-full ring-2 ring-card object-cover" />
                      ) : (
                        <div key={id} className="w-7 h-7 rounded-full ring-2 ring-card bg-white/10 flex items-center justify-center text-xs">
                          🏀
                        </div>
                      )
                    })}
                    {game.teamA.length > 3 && (
                      <div className="w-7 h-7 rounded-full ring-2 ring-card bg-white/20 flex items-center justify-center text-xs text-white/60">
                        +{game.teamA.length - 3}
                      </div>
                    )}
                  </div>

                  {game.matchStats != null ? (
                    <div className="flex items-center gap-1 px-2.5 py-1 rounded-xl bg-white/5 border border-white/10">
                      <span className="text-accent font-black text-sm tabular-nums">{game.matchStats.scoreA}</span>
                      <span className="text-white/30 text-xs mx-0.5">×</span>
                      <span className="text-blue-400 font-black text-sm tabular-nums">{game.matchStats.scoreB}</span>
                    </div>
                  ) : (
                    <span className="text-white/30">vs</span>
                  )}

                  <div className="flex -space-x-2">
                    {game.teamB.slice(0, 3).map((id) => {
                      const p = getPlayer(id)
                      return p?.photo ? (
                        <img key={id} src={p.photo} alt={p.name} className="w-7 h-7 rounded-full ring-2 ring-card object-cover" />
                      ) : (
                        <div key={id} className="w-7 h-7 rounded-full ring-2 ring-card bg-white/10 flex items-center justify-center text-xs">
                          🏀
                        </div>
                      )
                    })}
                    {game.teamB.length > 3 && (
                      <div className="w-7 h-7 rounded-full ring-2 ring-card bg-white/20 flex items-center justify-center text-xs text-white/60">
                        +{game.teamB.length - 3}
                      </div>
                    )}
                  </div>

                  <button
                    onClick={(e) => {
                      e.stopPropagation()
                      if (confirm(`Excluir Jogo #${game.id}?`)) deleteGame(game.id)
                    }}
                    className="text-white/20 hover:text-red-400 transition-colors ml-2 px-2 py-1 rounded-lg hover:bg-red-500/10 text-xs"
                  >
                    ✕
                  </button>
                </div>
              </div>
            </div>
          )
        })}
      </div>

      {selectedGame && (
        <GameDetailModal
          game={selectedGame}
          players={players}
          onClose={() => setSelectedGame(null)}
          onSave={handleSave}
        />
      )}
    </div>
  )
}
