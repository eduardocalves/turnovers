import { useState, useEffect, useRef, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import useStore from '../store/useStore'

const GAME_INITIAL = 60 * 60
const ROT_INITIAL = 10 * 60

function fmt(s) {
  const v = Math.max(0, Math.floor(s))
  return `${String(Math.floor(v / 60)).padStart(2, '0')}:${String(v % 60).padStart(2, '0')}`
}

function initials(name) {
  const p = (name || '').trim().split(/\s+/)
  return p.length === 1 ? p[0].slice(0, 2).toUpperCase() : (p[0][0] + p[p.length - 1][0]).toUpperCase()
}

function shortName(name) {
  const p = (name || '').trim().split(/\s+/)
  if (p.length === 1) return p[0]
  return `${p[0]} ${p[1][0]}.`
}

function Avatar({ player, isA }) {
  const bc = isA
    ? 'border-amber-400/80 bg-amber-500/20 text-amber-200'
    : 'border-sky-400/80 bg-sky-500/20 text-sky-200'
  if (player.photo) {
    return (
      <img
        src={player.photo}
        alt={player.name}
        className={`w-14 h-14 rounded-full object-cover border-2 shrink-0 ${bc}`}
      />
    )
  }
  return (
    <div className={`w-14 h-14 rounded-full border-2 flex items-center justify-center font-black text-base shrink-0 ${bc}`}>
      {initials(player.name)}
    </div>
  )
}

function PlayerCard({ player, team, pts, onScore }) {
  const isA = team === 'A'
  return (
    <div className={`flex items-center gap-2 px-2.5 py-1 rounded-2xl border ${
      isA ? 'bg-slate-800/80 border-amber-500/30' : 'bg-slate-800/80 border-sky-500/30'
    }`}>
      <Avatar player={player} isA={isA} />
      <div className="flex-1 min-w-0 font-extrabold text-base text-white truncate" title={player.name}>
        {shortName(player.name)}
      </div>
      <div
        className={`px-3 py-1 rounded-xl text-xl font-black shrink-0 min-w-[52px] text-center ${
          pts > 0
            ? isA ? 'bg-amber-400 text-slate-950' : 'bg-sky-400 text-slate-950'
            : 'bg-slate-950 text-slate-400 border border-slate-700'
        }`}
        style={{ fontVariantNumeric: 'tabular-nums' }}
      >
        {pts}
      </div>
      <div className="flex items-center gap-1.5 shrink-0">
        <button
          onClick={() => onScore(2)}
          className={`min-w-[52px] px-2.5 py-3 rounded-xl font-black text-base active:scale-95 transition-transform ${
            isA ? 'bg-amber-400 hover:bg-amber-300 text-slate-950' : 'bg-sky-400 hover:bg-sky-300 text-slate-950'
          }`}
        >+2</button>
        <button
          onClick={() => onScore(3)}
          className={`min-w-[52px] px-2.5 py-3 rounded-xl font-black text-base text-white active:scale-95 transition-transform ${
            isA ? 'bg-orange-600 hover:bg-orange-500' : 'bg-blue-600 hover:bg-blue-500'
          }`}
        >+3</button>
        <button
          onClick={() => onScore(-2)}
          className="min-w-[42px] px-2 py-2.5 rounded-xl font-extrabold text-sm bg-slate-950/85 hover:bg-rose-900/80 text-rose-300 border border-rose-500/35 active:scale-95 transition-transform"
        >-2</button>
        <button
          onClick={() => onScore(-3)}
          className="min-w-[42px] px-2 py-2.5 rounded-xl font-extrabold text-sm bg-slate-950/85 hover:bg-rose-900/80 text-rose-300 border border-rose-500/35 active:scale-95 transition-transform"
        >-3</button>
      </div>
    </div>
  )
}

const ResetIcon = () => (
  <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2.2" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0l3.181 3.183a8.25 8.25 0 0013.803-3.7M4.031 9.865a8.25 8.25 0 0113.803-3.7l3.181 3.182m0-4.991v4.99" />
  </svg>
)
const PlayIcon = () => (
  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M8 5v14l11-7z" /></svg>
)
const PauseIcon = () => (
  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z" /></svg>
)

export default function Scoreboard() {
  const navigate = useNavigate()
  const { games, players, updateGame } = useStore()

  const openGame = useMemo(
    () => [...games].filter((g) => !g.winner).sort((a, b) => b.id - a.id)[0],
    [games]
  )

  const teamA = useMemo(
    () => (openGame?.teamA || []).map((id) => players.find((p) => p.id === id)).filter(Boolean),
    [openGame, players]
  )
  const teamB = useMemo(
    () => (openGame?.teamB || []).map((id) => players.find((p) => p.id === id)).filter(Boolean),
    [openGame, players]
  )

  const [events, setEvents] = useState(() => openGame?.matchEvents || [])

  // Game clock
  const [gameSecs, setGameSecs] = useState(GAME_INITIAL)
  const [gameRunning, setGameRunning] = useState(false)
  const gameSecsRef = useRef(GAME_INITIAL)
  const gameRunningRef = useRef(false)
  const gameIntervalRef = useRef(null)

  // Rotation clock
  const [rotSecs, setRotSecs] = useState(ROT_INITIAL)
  const [rotRunning, setRotRunning] = useState(false)
  const rotSecsRef = useRef(ROT_INITIAL)
  const rotRunningRef = useRef(false)
  const rotWarnedRef = useRef(false)
  const rotAlarmedRef = useRef(false)
  const rotIntervalRef = useRef(null)

  // Sound
  const [soundEnabled, setSoundEnabled] = useState(true)
  const soundEnabledRef = useRef(true)
  const audioCtxRef = useRef(null)

  // Toast
  const [toast, setToast] = useState({ msg: '', visible: false })
  const toastTimerRef = useRef(null)

  // Rotation banner
  const [rotBanner, setRotBanner] = useState(null)

  // Modals
  const [showEditClock, setShowEditClock] = useState(false)
  const [showFinishConfirm, setShowFinishConfirm] = useState(false)
  const [showResetConfirm, setShowResetConfirm] = useState(false)
  const [summaryData, setSummaryData] = useState(null)
  const [clockInput, setClockInput] = useState('60')

  // Score animation keys (force re-mount to replay CSS animation)
  const [animA, setAnimA] = useState(0)
  const [animB, setAnimB] = useState(0)

  const scoreA = useMemo(
    () => events.filter((e) => e.team === 'A').reduce((s, e) => s + e.points, 0),
    [events]
  )
  const scoreB = useMemo(
    () => events.filter((e) => e.team === 'B').reduce((s, e) => s + e.points, 0),
    [events]
  )

  const isFirstRenderRef = useRef(true)
  useEffect(() => {
    if (isFirstRenderRef.current) { isFirstRenderRef.current = false; return }
    if (openGame) updateGame(openGame.id, { matchEvents: events })
  }, [events])

  useEffect(() => () => {
    clearInterval(gameIntervalRef.current)
    clearInterval(rotIntervalRef.current)
  }, [])

  // --- Audio ---
  function ensureAudio() {
    if (!audioCtxRef.current) {
      const AC = window.AudioContext || window.webkitAudioContext
      if (AC) audioCtxRef.current = new AC()
    }
    if (audioCtxRef.current?.state === 'suspended') audioCtxRef.current.resume()
  }

  function playBeep(freq, dur, vol, delay = 0) {
    if (!soundEnabledRef.current) return
    try {
      ensureAudio()
      const ctx = audioCtxRef.current
      if (!ctx) return
      const t = ctx.currentTime + delay
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.type = 'sine'
      osc.frequency.setValueAtTime(freq, t)
      gain.gain.setValueAtTime(vol, t)
      gain.gain.exponentialRampToValueAtTime(0.001, t + dur)
      osc.connect(gain)
      gain.connect(ctx.destination)
      osc.start(t)
      osc.stop(t + dur)
    } catch {}
  }

  const playWarning = () => {
    playBeep(740, 0.16, 0.25)
    playBeep(980, 0.22, 0.25, 0.22)
  }
  const playEndAlarm = () => {
    playBeep(1046, 0.22, 0.35)
    playBeep(1046, 0.22, 0.35, 0.28)
    playBeep(1046, 0.22, 0.35, 0.56)
    playBeep(1318, 0.45, 0.38, 0.85)
  }

  function showToast(msg) {
    setToast({ msg, visible: true })
    clearTimeout(toastTimerRef.current)
    toastTimerRef.current = setTimeout(() => setToast((t) => ({ ...t, visible: false })), 1700)
  }

  // --- Game clock ---
  function toggleGameClock() {
    ensureAudio()
    if (gameRunningRef.current) {
      clearInterval(gameIntervalRef.current)
      gameRunningRef.current = false
      setGameRunning(false)
    } else {
      if (gameSecsRef.current <= 0) {
        gameSecsRef.current = GAME_INITIAL
        setGameSecs(GAME_INITIAL)
      }
      gameRunningRef.current = true
      setGameRunning(true)
      gameIntervalRef.current = setInterval(() => {
        gameSecsRef.current--
        setGameSecs(gameSecsRef.current)
        if (gameSecsRef.current <= 0) {
          gameSecsRef.current = 0
          clearInterval(gameIntervalRef.current)
          gameRunningRef.current = false
          setGameRunning(false)
          playEndAlarm()
        }
      }, 1000)
    }
  }

  function resetGameClock() {
    clearInterval(gameIntervalRef.current)
    gameRunningRef.current = false
    setGameRunning(false)
    gameSecsRef.current = GAME_INITIAL
    setGameSecs(GAME_INITIAL)
  }

  function applyGameClock() {
    const mins = parseInt(clockInput, 10)
    if (isNaN(mins) || mins < 1 || mins > 180) return
    const secs = mins * 60
    clearInterval(gameIntervalRef.current)
    gameRunningRef.current = false
    setGameRunning(false)
    gameSecsRef.current = secs
    setGameSecs(secs)
    setShowEditClock(false)
  }

  // --- Rotation clock ---
  function toggleRotClock() {
    ensureAudio()
    if (rotRunningRef.current) {
      clearInterval(rotIntervalRef.current)
      rotRunningRef.current = false
      setRotRunning(false)
    } else {
      if (rotSecsRef.current <= 0) {
        rotSecsRef.current = ROT_INITIAL
        setRotSecs(ROT_INITIAL)
        rotWarnedRef.current = false
        rotAlarmedRef.current = false
        setRotBanner(null)
      }
      rotRunningRef.current = true
      setRotRunning(true)
      rotIntervalRef.current = setInterval(() => {
        if (rotSecsRef.current > 0) {
          rotSecsRef.current--
          setRotSecs(rotSecsRef.current)
          if (rotSecsRef.current === 60 && !rotWarnedRef.current) {
            rotWarnedRef.current = true
            playWarning()
            setRotBanner({ text: '⚠️ Falta 1 minuto para a troca!', type: 'warning' })
          }
          if (rotSecsRef.current <= 0 && !rotAlarmedRef.current) {
            clearInterval(rotIntervalRef.current)
            rotRunningRef.current = false
            setRotRunning(false)
            rotAlarmedRef.current = true
            playEndAlarm()
            setRotBanner({ text: '🚨 TEMPO DE TROCA ENCERRADO!', type: 'danger' })
          }
        }
      }, 1000)
    }
  }

  function resetRotClock() {
    clearInterval(rotIntervalRef.current)
    rotRunningRef.current = false
    setRotRunning(false)
    rotSecsRef.current = ROT_INITIAL
    setRotSecs(ROT_INITIAL)
    rotWarnedRef.current = false
    rotAlarmedRef.current = false
    setRotBanner(null)
  }

  // --- Points ---
  function recordPoints(team, playerId, delta) {
    const player = players.find((p) => p.id === playerId)
    if (!player) return
    const currentPts = events
      .filter((e) => e.playerId === playerId)
      .reduce((s, e) => s + e.points, 0)
    if (delta < 0 && currentPts + delta < 0) {
      showToast(`${player.name}: não pode ficar negativo`)
      return
    }
    ensureAudio()
    playBeep(delta > 0 ? (delta === 3 ? 920 : 660) : 330, 0.07, 0.12)
    if (team === 'A') setAnimA((n) => n + 1)
    else setAnimB((n) => n + 1)
    setEvents((prev) => [
      ...prev,
      {
        id: `ev_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        team,
        playerId,
        points: delta,
        gameClock: fmt(gameSecsRef.current),
        timestamp: new Date().toISOString(),
      },
    ])
  }

  function resetAll() {
    clearInterval(gameIntervalRef.current)
    clearInterval(rotIntervalRef.current)
    gameRunningRef.current = false
    rotRunningRef.current = false
    setGameRunning(false)
    setRotRunning(false)
    gameSecsRef.current = GAME_INITIAL
    setGameSecs(GAME_INITIAL)
    rotSecsRef.current = ROT_INITIAL
    setRotSecs(ROT_INITIAL)
    rotWarnedRef.current = false
    rotAlarmedRef.current = false
    setRotBanner(null)
    setEvents([])
    setAnimA(0)
    setAnimB(0)
    setShowResetConfirm(false)
  }

  function undoLast() {
    if (events.length === 0) return
    const removed = events[events.length - 1]
    const player = players.find((p) => p.id === removed.playerId)
    showToast(`Desfeito: ${player?.name || 'Atleta'} (${removed.points > 0 ? '+' : ''}${removed.points})`)
    setEvents((prev) => prev.slice(0, -1))
  }

  function getPlayerPts(playerId) {
    return events
      .filter((e) => e.playerId === playerId)
      .reduce((s, e) => s + e.points, 0)
  }

  // --- Finish ---
  function confirmFinish() {
    clearInterval(gameIntervalRef.current)
    clearInterval(rotIntervalRef.current)
    gameRunningRef.current = false
    rotRunningRef.current = false
    setGameRunning(false)
    setRotRunning(false)
    setShowFinishConfirm(false)

    const winner = scoreA > scoreB ? 'A' : scoreB > scoreA ? 'B' : null

    const statsMap = {}
    ;[
      ...teamA.map((p) => ({ id: p.id, name: p.name, team: 'A' })),
      ...teamB.map((p) => ({ id: p.id, name: p.name, team: 'B' })),
    ].forEach((p) => {
      statsMap[p.id] = { id: p.id, name: p.name, team: p.team, twoPts: 0, threePts: 0, totalPts: 0 }
    })
    events.forEach((e) => {
      const st = statsMap[e.playerId]
      if (!st) return
      st.totalPts += e.points
      if (e.points === 2) st.twoPts++
      else if (e.points === -2) st.twoPts = Math.max(0, st.twoPts - 1)
      else if (e.points === 3) st.threePts++
      else if (e.points === -3) st.threePts = Math.max(0, st.threePts - 1)
    })

    const sort = (a, b) => b.totalPts - a.totalPts || b.threePts - a.threePts
    const summary = {
      scoreA,
      scoreB,
      winner,
      date: new Date().toLocaleString('pt-BR'),
      coleteStats: Object.values(statsMap).filter((s) => s.team === 'A').sort(sort),
      semColeteStats: Object.values(statsMap).filter((s) => s.team === 'B').sort(sort),
    }

    if (openGame) {
      updateGame(openGame.id, { winner, matchEvents: events, matchStats: summary })
    }
    setSummaryData(summary)
  }

  // --- No open game ---
  if (!openGame) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#070b14] text-white gap-4">
        <div className="text-6xl">🏀</div>
        <h2 className="text-2xl font-black">Nenhuma partida em aberto</h2>
        <p className="text-slate-400 text-sm">Divida os times na aba Jogadores para começar</p>
        <button
          onClick={() => navigate('/')}
          className="mt-4 px-6 py-3 rounded-xl bg-accent text-primary font-black"
        >
          Ir para Jogadores
        </button>
      </div>
    )
  }

  return (
    <div className="select-none flex flex-col h-screen w-screen bg-[#070b14] text-slate-100 overflow-hidden">

      {/* Rotation Banner */}
      {rotBanner && (
        <div className={`fixed top-0 inset-x-0 z-50 px-4 py-2 text-center font-extrabold text-sm flex items-center justify-center gap-3 shadow-2xl ${
          rotBanner.type === 'danger' ? 'bg-rose-600 text-white' : 'bg-amber-400 text-slate-950'
        }`}>
          <span>{rotBanner.text}</span>
          <button
            onClick={() => setRotBanner(null)}
            className="px-3 py-0.5 rounded-full bg-black/30 text-xs font-bold border border-white/25"
          >
            OK
          </button>
        </div>
      )}

      {/* Toast */}
      <div className={`pointer-events-none transition-opacity duration-200 fixed bottom-16 left-1/2 -translate-x-1/2 z-50 px-4 py-2 rounded-xl bg-slate-800/95 border border-slate-600 text-slate-100 text-sm font-bold shadow-2xl ${
        toast.visible ? 'opacity-100' : 'opacity-0'
      }`}>
        {toast.msg}
      </div>

      {/* ===== HEADER ===== */}
      <header className="shrink-0 w-full bg-[#0b1120] border-b border-slate-800/90 px-3 py-1.5">
        <div className="grid grid-cols-12 gap-2.5 items-stretch">

          {/* Colete (A) */}
          <div className="col-span-4 flex items-center justify-between bg-gradient-to-br from-amber-500/35 via-orange-600/20 to-slate-950 border-2 border-amber-400/70 rounded-2xl px-4 py-1.5 shadow-[0_0_28px_rgba(245,158,11,0.2)]">
            <div className="flex items-center gap-2">
              <span className="w-3.5 h-3.5 rounded-full bg-amber-400 shadow-[0_0_12px_#f59e0b]" />
              <span className="text-2xl font-black uppercase tracking-wider text-amber-300">COLETE</span>
            </div>
            <div
              key={animA}
              className="font-black text-amber-400 drop-shadow-[0_4px_18px_rgba(245,158,11,0.45)] score-pop"
              style={{
                fontSize: 'clamp(3rem,7.5vw,7rem)',
                lineHeight: '0.92',
                letterSpacing: '-0.04em',
                fontVariantNumeric: 'tabular-nums',
              }}
            >
              {scoreA}
            </div>
          </div>

          {/* Timers */}
          <div className="col-span-4 bg-slate-950/95 border-2 border-slate-700/90 rounded-2xl px-3 py-2 flex flex-col justify-center gap-1.5">

            {/* Game clock */}
            <div className="flex items-center justify-between gap-2 bg-slate-900/90 border border-slate-800 rounded-xl px-2.5 py-1">
              <div className="flex items-baseline gap-2 min-w-0">
                <span className="text-[10px] font-black uppercase tracking-wider text-slate-400 shrink-0">JOGO</span>
                <button
                  onClick={() => { setClockInput(String(Math.max(1, Math.round(gameSecsRef.current / 60)))); setShowEditClock(true) }}
                  className="text-2xl lg:text-3xl font-black text-white leading-none hover:text-sky-300 transition-colors"
                  style={{ fontVariantNumeric: 'tabular-nums' }}
                >
                  {fmt(gameSecs)}
                </button>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  onClick={toggleGameClock}
                  className={`px-2.5 py-1.5 rounded-lg transition-colors ${
                    gameRunning
                      ? 'bg-amber-500 hover:bg-amber-400 text-slate-950'
                      : 'bg-emerald-600 hover:bg-emerald-500 text-white'
                  }`}
                >
                  {gameRunning ? <PauseIcon /> : <PlayIcon />}
                </button>
                <button onClick={resetGameClock} className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700">
                  <ResetIcon />
                </button>
              </div>
            </div>

            {/* Rotation clock */}
            <div className={`flex items-center justify-between gap-2 bg-slate-900/90 border border-slate-800 rounded-xl px-2.5 py-1 transition-all ${
              rotSecs === 0 ? 'alert-danger' : rotSecs <= 60 ? 'alert-warning' : ''
            }`}>
              <div className="flex items-baseline gap-2 min-w-0">
                <span className="text-[10px] font-black uppercase tracking-wider text-amber-400 shrink-0">ROTAÇÃO</span>
                <div
                  className="text-2xl lg:text-3xl font-black text-amber-300 leading-none"
                  style={{ fontVariantNumeric: 'tabular-nums' }}
                >
                  {fmt(rotSecs)}
                </div>
                {rotSecs > 0 && rotSecs <= 60 && (
                  <span className="text-[10px] font-black uppercase px-1.5 py-0.5 rounded bg-amber-400 text-slate-950 leading-none">
                    1 MIN
                  </span>
                )}
                {rotSecs === 0 && (
                  <span className="text-[10px] font-black uppercase px-1.5 py-0.5 rounded bg-rose-500 text-white leading-none">
                    TROCA!
                  </span>
                )}
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  onClick={toggleRotClock}
                  className="px-2.5 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 transition-colors"
                >
                  {rotRunning ? <PauseIcon /> : <PlayIcon />}
                </button>
                <button onClick={resetRotClock} className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700">
                  <ResetIcon />
                </button>
              </div>
            </div>
          </div>

          {/* Sem Colete (B) */}
          <div className="col-span-4 flex items-center justify-between bg-gradient-to-bl from-sky-500/35 via-blue-600/20 to-slate-950 border-2 border-sky-400/70 rounded-2xl px-4 py-1.5 shadow-[0_0_28px_rgba(56,189,248,0.2)]">
            <div
              key={animB}
              className="font-black text-sky-400 drop-shadow-[0_4px_18px_rgba(56,189,248,0.45)] score-pop"
              style={{
                fontSize: 'clamp(3rem,7.5vw,7rem)',
                lineHeight: '0.92',
                letterSpacing: '-0.04em',
                fontVariantNumeric: 'tabular-nums',
              }}
            >
              {scoreB}
            </div>
            <div className="flex items-center gap-2">
              <span className="text-2xl font-black uppercase tracking-wider text-sky-300">SEM COLETE</span>
              <span className="w-3.5 h-3.5 rounded-full bg-sky-400 shadow-[0_0_12px_#38bdf8]" />
            </div>
          </div>

        </div>
      </header>

      {/* ===== MAIN ===== */}
      <main className="flex-1 min-h-0 w-full grid grid-cols-2 gap-3 p-2 overflow-hidden">
        <section className="flex flex-col min-h-0 bg-slate-900/50 border border-amber-500/35 rounded-2xl p-1.5 overflow-hidden">
          <div className="flex-1 min-h-0 flex flex-col gap-1 overflow-y-auto scrollbar-thin">
            {teamA.map((p) => (
              <PlayerCard
                key={p.id}
                player={p}
                team="A"
                pts={getPlayerPts(p.id)}
                onScore={(d) => recordPoints('A', p.id, d)}
              />
            ))}
          </div>
        </section>
        <section className="flex flex-col min-h-0 bg-slate-900/50 border border-sky-500/35 rounded-2xl p-1.5 overflow-hidden">
          <div className="flex-1 min-h-0 flex flex-col gap-1 overflow-y-auto scrollbar-thin">
            {teamB.map((p) => (
              <PlayerCard
                key={p.id}
                player={p}
                team="B"
                pts={getPlayerPts(p.id)}
                onScore={(d) => recordPoints('B', p.id, d)}
              />
            ))}
          </div>
        </section>
      </main>

      {/* ===== FOOTER ===== */}
      <footer className="shrink-0 w-full bg-[#0b1120] border-t border-slate-800/90 px-4 py-2 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <button
            onClick={undoLast}
            disabled={events.length === 0}
            className="disabled:opacity-35 disabled:cursor-not-allowed flex items-center gap-2 px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-600 text-slate-100 text-sm font-extrabold transition-colors"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 15L3 9m0 0l6-6M3 9h12a6 6 0 010 12h-3" />
            </svg>
            Desfazer
          </button>

          <button
            onClick={() => {
              soundEnabledRef.current = !soundEnabledRef.current
              setSoundEnabled(soundEnabledRef.current)
              if (soundEnabledRef.current) { ensureAudio(); playBeep(660, 0.08, 0.15) }
            }}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-600 text-slate-100 text-sm font-extrabold transition-colors"
          >
            {soundEnabled ? (
              <svg className="w-5 h-5 text-emerald-400" fill="none" stroke="currentColor" strokeWidth="2.2" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M19.114 5.636a9 9 0 010 12.728M16.463 8.288a5.25 5.25 0 010 7.424M6.75 8.25l4.72-4.72a.75.75 0 011.28.53v15.88a.75.75 0 01-1.28.53l-4.72-4.72H4.51c-.88 0-1.704-.507-1.938-1.354A9.01 9.01 0 012.25 12c0-.83.112-1.633.322-2.396C2.806 8.756 3.63 8.25 4.51 8.25H6.75z" />
              </svg>
            ) : (
              <svg className="w-5 h-5 text-rose-400" fill="none" stroke="currentColor" strokeWidth="2.2" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M17.25 9.75L19.5 12m0 0l2.25 2.25M19.5 12l2.25-2.25M19.5 12l-2.25 2.25m-10.5-6l4.72-4.72a.75.75 0 011.28.531V19.94a.75.75 0 01-1.28.53l-4.72-4.72H4.51c-.88 0-1.704-.506-1.938-1.354A9.01 9.01 0 012.25 12c0-.83.112-1.633.322-2.395C2.806 8.757 3.63 8.25 4.51 8.25H6.75z" />
              </svg>
            )}
            <span>Som</span>
          </button>

          <button
            onClick={() => navigate('/')}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-600 text-slate-100 text-sm font-extrabold transition-colors"
          >
            ← Voltar
          </button>

          <button
            onClick={() => setShowResetConfirm(true)}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-orange-500/50 text-orange-300 text-sm font-extrabold transition-colors"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2.2" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0l3.181 3.183a8.25 8.25 0 0013.803-3.7M4.031 9.865a8.25 8.25 0 0113.803-3.7l3.181 3.182m0-4.991v4.99" />
            </svg>
            Zerar
          </button>
        </div>

        <button
          onClick={() => setShowFinishConfirm(true)}
          className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-sm font-black shadow-lg transition-colors"
        >
          Finalizar Partida
        </button>
      </footer>

      {/* ===== MODAL: Edit Game Clock ===== */}
      {showEditClock && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-700 rounded-3xl w-full max-w-sm p-6 shadow-2xl">
            <h3 className="text-lg font-black text-white mb-3">Ajustar Tempo de Jogo</h3>
            <div className="flex items-center gap-2 mb-4">
              {[30, 45, 60, 90].map((m) => (
                <button
                  key={m}
                  onClick={() => setClockInput(String(m))}
                  className="flex-1 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-sm font-bold border border-slate-700 text-white"
                >
                  {m}m
                </button>
              ))}
            </div>
            <label className="block text-xs font-bold uppercase text-slate-400 mb-1">Minutos</label>
            <input
              type="number"
              min="1"
              max="180"
              value={clockInput}
              onChange={(e) => setClockInput(e.target.value)}
              className="w-full rounded-xl bg-slate-950 border border-slate-700 px-3 py-2.5 text-lg font-bold text-white focus:outline-none focus:border-sky-500 mb-5"
            />
            <div className="flex justify-end gap-2">
              <button
                onClick={() => setShowEditClock(false)}
                className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold text-sm"
              >
                Cancelar
              </button>
              <button
                onClick={applyGameClock}
                className="px-5 py-2 rounded-xl bg-sky-600 hover:bg-sky-500 text-white font-bold text-sm"
              >
                Aplicar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ===== MODAL: Reset Confirm ===== */}
      {showResetConfirm && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-700 rounded-3xl w-full max-w-md p-6 shadow-2xl text-center">
            <h3 className="text-xl font-black text-white mb-2">Zerar placar e tempo?</h3>
            <p className="text-sm text-slate-400 mb-5">
              Os pontos de todos os jogadores e os cronômetros serão zerados. Essa ação não pode ser desfeita.
            </p>
            <div className="flex gap-2 justify-center">
              <button
                onClick={() => setShowResetConfirm(false)}
                className="flex-1 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-sm"
              >
                Cancelar
              </button>
              <button
                onClick={resetAll}
                className="flex-1 py-2.5 rounded-xl bg-orange-600 hover:bg-orange-500 text-white font-bold text-sm"
              >
                Zerar tudo
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ===== MODAL: Finish Confirm ===== */}
      {showFinishConfirm && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-700 rounded-3xl w-full max-w-md p-6 shadow-2xl text-center">
            <h3 className="text-xl font-black text-white mb-2">Finalizar Partida?</h3>
            <p className="text-sm text-slate-400 mb-5">
              Os cronômetros serão pausados e o resumo será exibido.
            </p>
            <div className="flex gap-2 justify-center">
              <button
                onClick={() => setShowFinishConfirm(false)}
                className="flex-1 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-sm"
              >
                Voltar
              </button>
              <button
                onClick={confirmFinish}
                className="flex-1 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-sm"
              >
                Confirmar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ===== MODAL: Summary ===== */}
      {summaryData && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-700 rounded-3xl w-full max-w-4xl p-6 shadow-2xl max-h-[94vh] flex flex-col">
            <h3 className="text-2xl font-black text-white mb-3">Resumo da Partida</h3>

            <div className="grid grid-cols-3 items-center bg-slate-950/90 border border-slate-800 rounded-2xl p-4 mb-4">
              <div className="text-center">
                <div className="text-xs font-black uppercase tracking-wider text-amber-400">Colete</div>
                <div className="text-6xl font-black text-amber-400 leading-none" style={{ fontVariantNumeric: 'tabular-nums' }}>
                  {summaryData.scoreA}
                </div>
              </div>
              <div className="text-center">
                <div className={`inline-block px-3.5 py-1 rounded-full text-xs font-black uppercase tracking-wider mb-1 ${
                  summaryData.winner === 'A'
                    ? 'bg-amber-500 text-slate-950'
                    : summaryData.winner === 'B'
                    ? 'bg-sky-400 text-slate-950'
                    : 'bg-slate-700 text-white'
                }`}>
                  {summaryData.winner === 'A'
                    ? '🏆 Vencedor: COLETE'
                    : summaryData.winner === 'B'
                    ? '🏆 Vencedor: SEM COLETE'
                    : 'Empate'}
                </div>
                <div className="text-[11px] text-slate-400">{summaryData.date}</div>
              </div>
              <div className="text-center">
                <div className="text-xs font-black uppercase tracking-wider text-sky-400">Sem Colete</div>
                <div className="text-6xl font-black text-sky-400 leading-none" style={{ fontVariantNumeric: 'tabular-nums' }}>
                  {summaryData.scoreB}
                </div>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto scrollbar-thin grid grid-cols-2 gap-3 mb-4">
              {[
                { stats: summaryData.coleteStats, label: 'Colete', isA: true },
                { stats: summaryData.semColeteStats, label: 'Sem Colete', isA: false },
              ].map(({ stats, label, isA }) => (
                <div
                  key={label}
                  className={`border rounded-2xl overflow-hidden bg-slate-950/50 ${
                    isA ? 'border-amber-500/30' : 'border-sky-500/30'
                  }`}
                >
                  <div className={`px-3.5 py-2 border-b text-xs font-black uppercase tracking-wider ${
                    isA
                      ? 'bg-amber-500/15 border-amber-500/20 text-amber-400'
                      : 'bg-sky-500/15 border-sky-500/20 text-sky-400'
                  }`}>
                    Cestinhas — {label}
                  </div>
                  <table className="w-full text-left text-sm">
                    <thead className="text-[11px] text-slate-400 uppercase border-b border-slate-800">
                      <tr>
                        <th className="px-3 py-2">Atleta</th>
                        <th className="px-2 py-2 text-center">2pts</th>
                        <th className="px-2 py-2 text-center">3pts</th>
                        <th className="px-3 py-2 text-right">Total</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/70">
                      {stats.map((r) => (
                        <tr key={r.id}>
                          <td className="px-3 py-2 font-bold text-white">{r.name}</td>
                          <td className="px-2 py-2 text-center text-slate-300" style={{ fontVariantNumeric: 'tabular-nums' }}>{r.twoPts}</td>
                          <td className="px-2 py-2 text-center text-slate-300" style={{ fontVariantNumeric: 'tabular-nums' }}>{r.threePts}</td>
                          <td
                            className={`px-3 py-2 text-right font-black text-base ${
                              r.totalPts > 0 ? (isA ? 'text-amber-300' : 'text-sky-300') : 'text-slate-500'
                            }`}
                            style={{ fontVariantNumeric: 'tabular-nums' }}
                          >
                            {r.totalPts}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ))}
            </div>

            <div className="flex items-center justify-end gap-2">
              <button
                onClick={() => { setSummaryData(null); navigate('/history') }}
                className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-sm transition-colors"
              >
                Ver Histórico
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  )
}
