const TRAITS = {
  isTall: { label: 'Alto', icon: '📏' },
  isRunner: { label: 'Veloz', icon: '⚡' },
  isGritty: { label: 'Raça', icon: '🔥' },
  isShooter: { label: '3pt', icon: '🎯' },
  isBallHog: { label: 'Fominha', icon: '😤' },
  is3ptLover: { label: 'Sabor 3Pt', icon: '🏹' },
  isOther: { label: 'Ruim', icon: '😅' },
}

export default function Badge({ trait, small = false }) {
  const t = TRAITS[trait]
  if (!t) return null
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full font-medium ${
        small ? 'text-[10px] px-2 py-0.5' : 'text-xs px-2.5 py-1'
      } bg-white/10 text-white/80`}
    >
      <span>{t.icon}</span>
      {t.label}
    </span>
  )
}
