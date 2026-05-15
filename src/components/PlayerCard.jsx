import Badge from './Badge'

const TRAIT_KEYS = ['isTall', 'isRunner', 'isGritty', 'isShooter', 'isBallHog', 'is3ptLover', 'isOther']

export default function PlayerCard({ player, onEdit, onDelete, onToggleSelect, showCheckbox = true }) {
  const traits = TRAIT_KEYS.filter((k) => player[k])

  return (
    <div
      className={`relative bg-card rounded-2xl overflow-hidden transition-all duration-200 ${
        player.selectedForWeek ? 'ring-2 ring-accent' : 'ring-1 ring-card-border'
      }`}
    >
      <div className="p-4 flex flex-col gap-3">
        <div className="flex items-start gap-3">
          <div className="relative flex-shrink-0">
            {player.photo ? (
              <img
                src={player.photo}
                alt={player.name}
                className="w-14 h-14 rounded-xl object-cover"
              />
            ) : (
              <div className="w-14 h-14 rounded-xl bg-white/10 flex items-center justify-center text-2xl">
                🏀
              </div>
            )}
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-white font-bold text-sm truncate">{player.name}</h3>
              <span className="flex-shrink-0 bg-accent text-primary text-xs font-black px-2 py-0.5 rounded-full">
                {player.rating.toFixed(1)}
              </span>
            </div>
            <div className="flex flex-wrap gap-1 mt-2">
              {traits.length > 0 ? (
                traits.map((t) => <Badge key={t} trait={t} small />)
              ) : (
                <span className="text-xs text-white/30">Sem características</span>
              )}
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between pt-1 border-t border-white/10">
          {showCheckbox && (
            <label className="flex items-center gap-2 cursor-pointer group">
              <input
                type="checkbox"
                checked={player.selectedForWeek}
                onChange={() => onToggleSelect(player.id)}
                className="w-4 h-4 accent-accent"
              />
              <span className="text-xs text-white/50 group-hover:text-white/80 transition-colors">
                Jogar essa semana
              </span>
            </label>
          )}
          <div className="flex gap-2 ml-auto">
            <button
              onClick={() => onEdit(player)}
              className="text-xs text-white/40 hover:text-white transition-colors px-2 py-1 rounded-lg hover:bg-white/10"
            >
              Editar
            </button>
            <button
              onClick={() => onDelete(player.id)}
              className="text-xs text-white/40 hover:text-red-400 transition-colors px-2 py-1 rounded-lg hover:bg-red-500/10"
            >
              Excluir
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
