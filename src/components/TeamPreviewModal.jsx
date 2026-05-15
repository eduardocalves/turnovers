import Badge from './Badge'

const TRAIT_KEYS = ['isTall', 'isRunner', 'isGritty', 'isOther']

function TeamList({ label, players, color }) {
  const total = players.reduce((s, p) => s + p.rating, 0)
  return (
    <div className="flex-1">
      <div className="flex items-center justify-between mb-3">
        <h3 className={`font-black text-lg ${color}`}>{label}</h3>
        <span className="text-white/40 text-sm">
          Total: <span className="text-white font-bold">{total.toFixed(1)}</span>
        </span>
      </div>
      <div className="space-y-2">
        {players.map((p) => (
          <div key={p.id} className="flex items-center gap-3 bg-white/5 rounded-xl p-3">
            {p.photo ? (
              <img src={p.photo} alt={p.name} className="w-9 h-9 rounded-lg object-cover flex-shrink-0" />
            ) : (
              <div className="w-9 h-9 rounded-lg bg-white/10 flex items-center justify-center text-lg flex-shrink-0">
                🏀
              </div>
            )}
            <div className="flex-1 min-w-0">
              <p className="text-white text-sm font-semibold truncate">{p.name}</p>
              <div className="flex gap-1 flex-wrap mt-1">
                {TRAIT_KEYS.filter((k) => p[k]).map((t) => (
                  <Badge key={t} trait={t} small />
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export default function TeamPreviewModal({ teamA, teamB, onAccept, onRegenerate, onClose }) {
  const totalA = teamA.reduce((s, p) => s + p.rating, 0)
  const totalB = teamB.reduce((s, p) => s + p.rating, 0)
  const diff = Math.abs(totalA - totalB)

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
      <div className="bg-card rounded-2xl w-full max-w-2xl max-h-[90vh] flex flex-col shadow-2xl">
        {/* Header */}
        <div className="p-6 border-b border-white/10 flex items-center justify-between flex-shrink-0">
          <div>
            <h2 className="text-white font-black text-xl">Prévia dos Times</h2>
            <p className="text-white/40 text-sm mt-0.5">
              Diferença de pontuação:{' '}
              <span className={diff <= 3 ? 'text-accent font-bold' : 'text-yellow-400 font-bold'}>
                {diff.toFixed(1)}
              </span>
            </p>
          </div>
          <button
            onClick={onClose}
            className="text-white/40 hover:text-white transition-colors w-8 h-8 flex items-center justify-center rounded-lg hover:bg-white/10"
          >
            ✕
          </button>
        </div>

        {/* Teams */}
        <div className="flex-1 overflow-y-auto p-6 scrollbar-thin">
          <div className="flex gap-6">
            <TeamList label="TIME COM COLETE" players={teamA} color="text-accent" />
            <div className="w-px bg-white/10 flex-shrink-0" />
            <TeamList label="TIME SEM COLETE" players={teamB} color="text-blue-400" />
          </div>
        </div>

        {/* Actions */}
        <div className="p-6 border-t border-white/10 flex gap-3 flex-shrink-0">
          <button
            onClick={onRegenerate}
            className="flex-1 py-3 rounded-xl border border-white/20 text-white/70 hover:text-white hover:bg-white/10 transition-all text-sm font-semibold"
          >
            🔄 Gerar novamente
          </button>
          <button
            onClick={onAccept}
            className="flex-1 py-3 rounded-xl bg-accent text-primary font-black text-sm hover:bg-accent-dark transition-colors"
          >
            ✓ Aceitar times
          </button>
        </div>
      </div>
    </div>
  )
}
