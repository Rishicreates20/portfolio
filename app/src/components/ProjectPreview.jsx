import { useEffect, useRef, useState } from 'react'

/*
  Live previews: each project shows the thing it actually does, as a small
  running mock of its own interface. Animations only run while on screen, and
  reduced motion shows the finished state.
*/

const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

function useTicker(ms, max) {
  const ref = useRef(null)
  const [n, setN] = useState(0)
  useEffect(() => {
    if (reduced()) { setN(max - 1); return }
    let id = null
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !id) id = setInterval(() => setN((v) => (v + 1) % max), ms)
      if (!e.isIntersecting && id) { clearInterval(id); id = null }
    }, { threshold: 0.2 })
    io.observe(ref.current)
    return () => { io.disconnect(); if (id) clearInterval(id) }
  }, [ms, max])
  return [ref, n]
}

function useFrame(cb) {
  const ref = useRef(null)
  const cbRef = useRef(cb)
  cbRef.current = cb
  useEffect(() => {
    if (reduced()) { cbRef.current(1.35); return }
    let raf = null, start = null
    const loop = (now) => { if (start === null) start = now; cbRef.current((now - start) / 1000); raf = requestAnimationFrame(loop) }
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !raf) raf = requestAnimationFrame(loop)
      if (!e.isIntersecting && raf) { cancelAnimationFrame(raf); raf = null }
    }, { threshold: 0.1 })
    io.observe(ref.current)
    return () => { io.disconnect(); if (raf) cancelAnimationFrame(raf) }
  }, [])
  return ref
}

/* A window frame for desktop-style previews. */
function Window({ title, children }) {
  return (
    <div className="overflow-hidden rounded-[14px] border border-rule2 bg-card shadow-[0_18px_40px_-24px_rgba(26,25,23,.45)]">
      <div className="flex items-center gap-2 border-b border-rule px-4 py-2.5">
        <span className="h-2.5 w-2.5 rounded-full bg-rule2" /><span className="h-2.5 w-2.5 rounded-full bg-rule2" /><span className="h-2.5 w-2.5 rounded-full bg-rule2" />
        <span className="ml-2 truncate text-xs text-faint">{title}</span>
      </div>
      {children}
    </div>
  )
}

/* ---------- StudyPilot: a goal becomes a roadmap, one durable job per topic ---------- */
const TOPICS = ['Indexes and B-trees', 'Transactions and MVCC', 'Row Level Security', 'Vector search with pgvector']
function StudyPilotPreview() {
  // 0..15: each topic spends ~3 ticks queued → running → done, staggered.
  const [ref, n] = useTicker(520, 18)
  const state = (i) => (n >= i * 3 + 5 ? 'done' : n >= i * 3 + 2 ? 'running' : 'queued')
  const done = TOPICS.filter((_, i) => state(i) === 'done').length
  return (
    <div ref={ref}>
      <Window title="studypilot · new goal">
        <div className="p-4 sm:p-5">
          <p className="text-xs text-faint">Goal</p>
          <p className="mt-0.5 font-medium">Learn PostgreSQL internals</p>
          <p className="text-xs text-faint">Intermediate · 30 min a day · by 1 March</p>
          <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-sunk">
            <div className="h-full rounded-full bg-marigold transition-[width] duration-500" style={{ width: `${(done / TOPICS.length) * 100}%` }} />
          </div>
          <ol className="mt-3">
            {TOPICS.map((t, i) => {
              const s = state(i)
              return (
                <li key={t} className="grid grid-cols-[1fr_auto] items-center gap-3 py-2 text-sm">
                  <span className={s === 'queued' ? 'text-faint' : ''}>{t}
                    <span className={`block text-xs text-faint transition-opacity duration-300 ${s === 'done' ? 'opacity-100' : 'opacity-0'}`}>notes · quiz · 4 resources</span>
                  </span>
                  <span className={`num inline-flex items-center gap-1.5 text-xs ${s === 'done' ? 'text-teal' : s === 'running' ? 'text-amber' : 'text-faint'}`}>
                    <span className={`h-1.5 w-1.5 rounded-full ${s === 'done' ? 'bg-teal' : s === 'running' ? 'animate-pulse bg-marigold' : 'bg-rule2'}`} />
                    {s}
                  </span>
                </li>
              )
            })}
          </ol>
        </div>
      </Window>
    </div>
  )
}

/* ---------- Waves QA: the harness streaming requests, plus first-audio waveform ---------- */
const LOG = [
  ['REST', '200', 'audio ok'], ['SSE', '200', 'chunks ok'], ['WS', '101', 'streaming'], ['REST', '200', 'audio ok'],
  ['WS', '101', 'streaming'], ['SSE', '200', 'chunks ok'], ['REST', '200', 'audio ok'], ['WS', '101', 'streaming'],
]
function WavesPreview() {
  const [ref, n] = useTicker(420, 40)
  const sent = Math.min(170, Math.round(((n + 1) / 40) * 170))
  const rows = Array.from({ length: 5 }, (_, i) => LOG[(n + i) % LOG.length])
  const bars = useFrame((t) => {
    const el = bars.current
    if (!el) return
    Array.from(el.children).forEach((b, i) => {
      const h = 0.25 + 0.75 * Math.abs(Math.sin(t * 3.1 + i * 0.55) * Math.cos(t * 1.7 + i * 0.21))
      b.style.transform = `scaleY(${h.toFixed(3)})`
    })
  })
  return (
    <div ref={ref} className="overflow-hidden rounded-[14px] bg-ink text-paper shadow-[0_18px_40px_-24px_rgba(26,25,23,.6)]">
      <div className="flex items-center justify-between border-b border-paper/10 px-4 py-2.5 text-xs text-paper/60">
        <span>waves_qa · run 2</span>
        <span className="num">{sent} / ~170 requests</span>
      </div>
      <div className="px-4 py-3 font-mono text-[12px] leading-6">
        {rows.map(([proto, code, note], i) => (
          <div key={`${n}-${i}`} className={`grid grid-cols-[3.2rem_2.6rem_1fr_auto] gap-2 ${i === 4 ? 'text-marigold2' : 'text-paper/75'}`}>
            <span>{proto}</span><span className="num">{code}</span><span className="truncate text-paper/45">req-id ✓  key ****</span><span className="text-paper/60">{note}</span>
          </div>
        ))}
      </div>
      <div className="flex items-end gap-4 border-t border-paper/10 px-4 py-3">
        <div ref={bars} className="flex h-10 flex-1 items-center gap-[3px]" aria-hidden="true">
          {Array.from({ length: 36 }, (_, i) => <span key={i} className="h-full flex-1 origin-center rounded-full bg-marigold" />)}
        </div>
        <div className="text-right text-xs text-paper/60">WebSocket<span className="block text-paper">audio stream</span></div>
      </div>
    </div>
  )
}

/* ---------- FormPulse: a pose skeleton doing squats, knee angle and rep FSM ---------- */
function FormPulsePreview() {
  const svg = useRef(null)
  const [hud, setHud] = useState({ angle: 170, phase: 'UP', reps: 0 })
  const st = useRef({ phase: 'UP', reps: reduced() ? 5 : 0, last: 0 })
  const ref = useFrame((t) => {
    const s = svg.current
    if (!s) return
    const k = (1 - Math.cos(t * 1.9)) / 2 // 0 standing → 1 deep squat
    const hipY = 92 + k * 46, hipX = 112 - k * 16
    const kneeX = 124 + k * 20, kneeY = 156 - k * 8
    const ankle = [116, 198]
    const shoulder = [hipX + 6 + k * 18, hipY - 58 + k * 6]
    const head = [shoulder[0] + 2, shoulder[1] - 20]
    const hand = [shoulder[0] + 34 + k * 10, shoulder[1] + 8 - k * 4]
    const pts = { head, shoulder, hip: [hipX, hipY], knee: [kneeX, kneeY], ankle, hand, toe: [140, 200] }
    const set = (id, a, b) => { const l = s.querySelector(`#${id}`); l.setAttribute('x1', a[0]); l.setAttribute('y1', a[1]); l.setAttribute('x2', b[0]); l.setAttribute('y2', b[1]) }
    set('fp-torso', shoulder, pts.hip); set('fp-thigh', pts.hip, pts.knee); set('fp-shin', pts.knee, ankle)
    set('fp-arm', shoulder, hand); set('fp-foot', ankle, pts.toe)
    Object.entries(pts).forEach(([k2, p]) => { const c = s.querySelector(`#fp-${k2}`); if (c) { c.setAttribute('cx', p[0]); c.setAttribute('cy', p[1]) } })
    // Knee angle between thigh and shin.
    const a1 = Math.atan2(pts.hip[1] - kneeY, pts.hip[0] - kneeX), a2 = Math.atan2(ankle[1] - kneeY, ankle[0] - kneeX)
    let ang = Math.abs((a1 - a2) * 180 / Math.PI); if (ang > 180) ang = 360 - ang
    const S = st.current
    if (S.phase === 'UP' && ang < 100) S.phase = 'DOWN'
    else if (S.phase === 'DOWN' && ang > 160) { S.phase = 'UP'; S.reps = (S.reps % 9) + 1 }
    if (t - S.last > 0.08) { S.last = t; setHud({ angle: Math.round(ang), phase: S.phase, reps: S.reps }) }
  })
  return (
    <div ref={ref}>
      <Window title="formpulse · squat · on-device">
        <div className="grid grid-cols-[1fr_auto] items-center gap-2 p-3 sm:p-4">
          <svg ref={svg} viewBox="40 30 180 180" className="h-52 w-full" aria-hidden="true">
            <defs>
              <pattern id="fp-grid" width="18" height="18" patternUnits="userSpaceOnUse"><path d="M18 0H0V18" fill="none" stroke="#E2DACB" strokeWidth="1" /></pattern>
            </defs>
            <rect x="40" y="30" width="180" height="180" fill="url(#fp-grid)" />
            <line x1="60" x2="200" y1="201" y2="201" stroke="#CFC5B3" strokeWidth="2" />
            <g stroke="#1A1917" strokeWidth="5" strokeLinecap="round">
              <line id="fp-torso" /><line id="fp-arm" /><line id="fp-foot" />
            </g>
            <g stroke="#E9A23B" strokeWidth="6" strokeLinecap="round"><line id="fp-thigh" /><line id="fp-shin" /></g>
            <circle id="fp-head" r="11" fill="#FBF8F2" stroke="#1A1917" strokeWidth="3" />
            {['shoulder', 'hip', 'ankle', 'hand', 'toe'].map((k) => <circle key={k} id={`fp-${k}`} r="4" fill="#1D4E4A" />)}
            <circle id="fp-knee" r="6" fill="#FBF8F2" stroke="#8A5A0B" strokeWidth="3" />
          </svg>
          <dl className="w-28 space-y-3 text-sm">
            <div><dt className="text-xs text-faint">Knee angle</dt><dd className="num font-display text-2xl">{hud.angle}°</dd></div>
            <div><dt className="text-xs text-faint">State</dt><dd className={`num font-medium ${hud.phase === 'DOWN' ? 'text-amber' : 'text-teal'}`}>{hud.phase}</dd></div>
            <div><dt className="text-xs text-faint">Valid reps</dt><dd className="num font-display text-2xl">{hud.reps}</dd></div>
          </dl>
        </div>
      </Window>
    </div>
  )
}

/* ---------- Nooki: an exact alarm rings, you tick it off, the pet's mood follows ---------- */
function NookiPreview() {
  const [ref, n] = useTicker(900, 8)
  const ringing = n >= 1 && n < 4
  const done = n >= 4
  const mood = done ? 'happy' : ringing ? 'worried' : 'calm'
  return (
    <div ref={ref} className="flex justify-center">
      <div className="relative w-[228px] rounded-[34px] border border-rule2 bg-ink p-2 shadow-[0_24px_44px_-26px_rgba(26,25,23,.7)]">
        <div className="overflow-hidden rounded-[26px] bg-card px-4 pb-5 pt-6">
          <div className="flex justify-between text-[11px] text-faint"><span className="num">07:30</span><span>Do not disturb</span></div>
          <div className="mt-5 grid place-items-center">
            <Pet mood={mood} />
          </div>
          <div className={`mt-5 rounded-[14px] border p-3 transition-colors duration-300 ${ringing ? 'border-marigold bg-marigold/15' : 'border-rule bg-paper'}`}>
            <div className="flex items-center justify-between">
              <span className={`text-sm font-medium ${done ? 'text-faint line-through decoration-teal' : ''}`}>Revise OS notes</span>
              <span className={`num text-xs ${ringing ? 'text-amber' : 'text-faint'}`}>07:30</span>
            </div>
            <p className="mt-0.5 text-xs text-faint">Exact alarm · survives reboot</p>
            <div className={`mt-2.5 grid grid-cols-2 gap-2 text-xs transition-opacity duration-300 ${ringing ? 'opacity-100' : 'opacity-40'}`}>
              <span className={`rounded-full py-1.5 text-center ${n === 3 ? 'bg-ink text-paper' : 'bg-sunk'}`}>Done</span>
              <span className="rounded-full bg-sunk py-1.5 text-center">Snooze 10</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

function Pet({ mood }) {
  const mouth = mood === 'happy' ? 'M-9 6 Q0 15 9 6' : mood === 'worried' ? 'M-8 10 Q0 3 8 10' : 'M-7 8 H7'
  return (
    <div className={`nooki-pet ${mood === 'worried' ? 'is-shaking' : ''}`}>
      <svg viewBox="-50 -50 100 100" width="104" height="104" aria-label={`Nooki's pet looks ${mood}`} role="img">
        <defs>
          <radialGradient id="pet-body" cx="35%" cy="30%" r="75%">
            <stop offset="0" stopColor="#FCE2B3" /><stop offset=".5" stopColor="#E9A23B" /><stop offset="1" stopColor="#8A5A0B" />
          </radialGradient>
        </defs>
        <ellipse cx="0" cy="44" rx="28" ry="5" fill="rgba(26,25,23,.15)" />
        <path d="M-38 10 C-38 -30 -20 -40 0 -40 C20 -40 38 -30 38 10 C38 34 20 40 0 40 C-20 40 -38 34 -38 10Z" fill="url(#pet-body)" />
        <path d="M-26 -30 L-30 -46 L-14 -36Z M26 -30 L30 -46 L14 -36Z" fill="#C9862A" />
        {mood === 'happy'
          ? <g stroke="#1A1917" strokeWidth="3.5" fill="none" strokeLinecap="round"><path d="M-19 -6 Q-13 -13 -7 -6" /><path d="M7 -6 Q13 -13 19 -6" /></g>
          : <g fill="#1A1917"><ellipse cx="-13" cy="-6" rx="4.5" ry={mood === 'worried' ? 6 : 5} /><ellipse cx="13" cy="-6" rx="4.5" ry={mood === 'worried' ? 6 : 5} /></g>}
        <path d={mouth} transform="translate(0 6)" stroke="#1A1917" strokeWidth="3" fill="none" strokeLinecap="round" />
        {mood === 'happy' && <g fill="#F7B9A0" opacity=".8"><ellipse cx="-24" cy="8" rx="6" ry="3.5" /><ellipse cx="24" cy="8" rx="6" ry="3.5" /></g>}
      </svg>
    </div>
  )
}

const PREVIEWS = { studypilot: StudyPilotPreview, waves: WavesPreview, formpulse: FormPulsePreview, nooki: NookiPreview }
export default function ProjectPreview({ id }) {
  const P = PREVIEWS[id]
  return P ? <P /> : null
}

/* ---------- 3D app icons: an extruded tile with the project's glyph ---------- */
const GLYPHS = {
  studypilot: <><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5z" /><path d="M4 20.5A2.5 2.5 0 0 0 6.5 23H20v-5" /><path d="M9 8h7M9 11.5h5" /></>,
  waves: <path d="M2 12h2l2-6 3 12 3-15 3 15 3-9 2 3h2" />,
  formpulse: <><circle cx="12" cy="4.5" r="2" /><path d="M12 7v6l-3 4v4M12 13l3 3v5M7 10l5-1 5 1" /></>,
  nooki: <><path d="M6 8a6 6 0 1 1 12 0c0 7 3 8 3 8H3s3-1 3-8" /><path d="M10.3 21a1.9 1.9 0 0 0 3.4 0" /></>,
}
export function AppIcon({ id }) {
  return (
    <span className="app-icon" data-tilt="18" aria-hidden="true">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">{GLYPHS[id]}</svg>
    </span>
  )
}
