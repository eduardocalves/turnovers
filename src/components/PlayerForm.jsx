import { useState, useRef } from 'react'

const DEFAULT = {
  name: '',
  photo: null,
  rating: 7,
  isTall: false,
  isRunner: false,
  isGritty: false,
  isShooter: false,
  isBallHog: false,
  is3ptLover: false,
  isOther: false,
  selectedForWeek: false,
}

export default function PlayerForm({ initial, onSave, onClose }) {
  const [form, setForm] = useState(initial ? { ...initial } : { ...DEFAULT })
  const fileRef = useRef()

  const set = (key, val) => setForm((f) => ({ ...f, [key]: val }))

  function handlePhoto(e) {
    const file = e.target.files[0]
    if (!file) return
    const img = new Image()
    const url = URL.createObjectURL(file)
    img.onload = () => {
      const MAX = 128
      const scale = Math.min(MAX / img.width, MAX / img.height, 1)
      const canvas = document.createElement('canvas')
      canvas.width = Math.round(img.width * scale)
      canvas.height = Math.round(img.height * scale)
      canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height)
      URL.revokeObjectURL(url)
      set('photo', canvas.toDataURL('image/jpeg', 0.65))
    }
    img.src = url
  }

  function handleTrait(key) {
    if (key === 'isOther') {
      const newVal = !form.isOther
      setForm((f) => ({
        ...f,
        isTall: false,
        isRunner: false,
        isGritty: false,
        isShooter: false,
        isBallHog: false,
        is3ptLover: false,
        isOther: newVal,
      }))
    } else {
      setForm((f) => ({ ...f, [key]: !f[key], isOther: false }))
    }
  }

  function handleSubmit(e) {
    e.preventDefault()
    if (!form.name.trim()) return
    onSave(form)
  }

  const TRAITS = [
    { key: 'isTall', label: 'Alto', icon: '📏' },
    { key: 'isRunner', label: 'Corre muito', icon: '⚡' },
    { key: 'isGritty', label: 'Tem raça', icon: '🔥' },
    { key: 'isShooter', label: '3pt Shooter', icon: '🎯' },
    { key: 'isBallHog', label: 'Fominha', icon: '😤' },
    { key: 'is3ptLover', label: 'Sabor 3Pt', icon: '🏹' },
    { key: 'isOther', label: 'Ruim', icon: '😅' },
  ]

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="bg-card rounded-2xl w-full max-w-md p-6 shadow-2xl">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-white font-black text-lg">
            {initial ? 'Editar Jogador' : 'Novo Jogador'}
          </h2>
          <button
            onClick={onClose}
            className="text-white/40 hover:text-white transition-colors w-8 h-8 flex items-center justify-center rounded-lg hover:bg-white/10"
          >
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-5">
          {/* Photo */}
          <div className="flex items-center gap-4">
            <div
              onClick={() => fileRef.current?.click()}
              className="w-20 h-20 rounded-xl bg-white/10 flex items-center justify-center cursor-pointer hover:bg-white/20 transition-colors overflow-hidden flex-shrink-0"
            >
              {form.photo ? (
                <img src={form.photo} alt="foto" className="w-full h-full object-cover" />
              ) : (
                <span className="text-3xl">📷</span>
              )}
            </div>
            <div>
              <p className="text-white/60 text-sm">Foto do jogador</p>
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                className="text-accent text-sm font-medium hover:underline mt-1"
              >
                {form.photo ? 'Trocar foto' : 'Fazer upload'}
              </button>
              {form.photo && (
                <button
                  type="button"
                  onClick={() => set('photo', null)}
                  className="text-white/30 text-sm hover:text-red-400 transition-colors ml-3"
                >
                  Remover
                </button>
              )}
            </div>
            <input ref={fileRef} type="file" accept="image/*" onChange={handlePhoto} className="hidden" />
          </div>

          {/* Name */}
          <div>
            <label className="text-white/60 text-xs font-medium uppercase tracking-wide block mb-2">
              Nome
            </label>
            <input
              type="text"
              value={form.name}
              onChange={(e) => set('name', e.target.value)}
              placeholder="Nome do jogador"
              required
              className="w-full bg-white/10 text-white rounded-xl px-4 py-3 text-sm placeholder-white/30 border border-white/10 focus:outline-none focus:border-accent transition-colors"
            />
          </div>

          {/* Rating */}
          <div>
            <label className="text-white/60 text-xs font-medium uppercase tracking-wide block mb-2">
              Nota — <span className="text-accent font-black text-sm">{form.rating.toFixed(1)}</span>
            </label>
            <input
              type="range"
              min={0}
              max={10}
              step={0.5}
              value={form.rating}
              onChange={(e) => set('rating', parseFloat(e.target.value))}
              className="w-full accent-accent"
            />
            <div className="flex justify-between text-white/30 text-xs mt-1">
              <span>0</span>
              <span>10</span>
            </div>
          </div>

          {/* Traits */}
          <div>
            <label className="text-white/60 text-xs font-medium uppercase tracking-wide block mb-2">
              Características
            </label>
            <div className="grid grid-cols-2 gap-2">
              {TRAITS.map(({ key, label, icon }) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => handleTrait(key)}
                  className={`flex items-center gap-2 px-3 py-2.5 rounded-xl text-sm font-medium transition-all border ${
                    form[key]
                      ? 'bg-accent/20 border-accent text-accent'
                      : 'bg-white/5 border-white/10 text-white/50 hover:bg-white/10'
                  }`}
                >
                  <span>{icon}</span>
                  {label}
                </button>
              ))}
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-3 rounded-xl border border-white/20 text-white/60 hover:text-white hover:bg-white/10 transition-all text-sm font-medium"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="flex-1 py-3 rounded-xl bg-accent text-primary font-black text-sm hover:bg-accent-dark transition-colors"
            >
              {initial ? 'Salvar' : 'Adicionar'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
