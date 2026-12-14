import { useEffect, useRef, useState } from 'react'
import './studypilot.css'
import { scrollTop } from '../lib/motion'
import mark from '../assets/studypilot/studypilot-mark.svg'
import sceneHome from '../assets/studypilot/scene-home.svg?raw'
import d1 from '../assets/studypilot/deck-01-cover.webp'
import d2 from '../assets/studypilot/deck-02-scattered.webp'
import d3 from '../assets/studypilot/deck-03-meet.webp'
import d4 from '../assets/studypilot/deck-04-how.webp'
import d5 from '../assets/studypilot/deck-05-roadmap.webp'
import d6 from '../assets/studypilot/deck-06-depth.webp'
import d7 from '../assets/studypilot/deck-07-quiz.webp'
import d8 from '../assets/studypilot/deck-08-revise.webp'
import d9 from '../assets/studypilot/deck-09-audience.webp'
import d10 from '../assets/studypilot/deck-10-cta.webp'
import p1 from '../assets/studypilot/post-1.webp'
import p2 from '../assets/studypilot/post-2.webp'
import p3 from '../assets/studypilot/post-3.webp'
import p4 from '../assets/studypilot/post-4.webp'
import p5 from '../assets/studypilot/post-5.webp'
import p6 from '../assets/studypilot/post-6.webp'
import pList from '../assets/studypilot/post-list.webp'

/*
  StudyPilot is Rishi's own launched product, so it lives on its own page
  (#/studypilot) in StudyPilot's world: graph paper, the sage art stage, cobalt
  as the one action colour and the Moubaru display face, all taken from its
  design system. The portfolio's nav, cursor and footer stay off this page.
*/

const EARLY = 'https://studypilot-web-ten.vercel.app/early-access'
const DEMO = 'https://studypilot-site.vercel.app/'
const SRC = 'https://github.com/Rishicreates20/StudyPilot'
const BASE = import.meta.env.BASE_URL

const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

function useInView(threshold = 0.25) {
  const ref = useRef(null)
  const [inView, setInView] = useState(false)
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold })
    io.observe(ref.current)
    return () => io.disconnect()
  }, [threshold])
  return [ref, inView]
}

const STEPS = [
  ['Set a goal', 'Topic, level and minutes a day'],
  ['Get a roadmap', 'Modules and topics, day by day'],
  ['Learn', 'A lesson at the depth you pick'],
  ['Quiz', 'Three questions, one mastery score'],
  ['Review', 'Flashcards come back on time'],
]

const LAUNCH = [
  [d1, 'Launch deck · cover', 'wide'], [d2, 'The problem: studying is scattered', 'wide'], [d3, 'Meet StudyPilot', 'wide'],
  [p1, 'LinkedIn carousel · 1 of 6', 'tall'], [p2, 'Step 1: start from the date', 'tall'], [p3, 'Step 2: split your daily time', 'tall'],
  [d4, 'How it works', 'wide'], [d5, 'Goal in, roadmap out', 'wide'],
  [p4, 'Step 3: one topic a day, then a check', 'tall'], [p5, 'Step 4: bring back what you missed', 'tall'], [p6, 'StudyPilot does this for you', 'tall'],
  [d6, 'Learn at your depth', 'wide'], [d7, 'Three questions, a clear next step', 'wide'], [d8, 'Revise before you forget', 'wide'],
  [pList, 'A list is not a plan', 'tall'], [d9, 'Made for the way you study', 'wide'], [d10, 'From learning confusion to learning clarity', 'wide'],
]

function Lockup({ className = '' }) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <img src={mark} alt="" width="32" height="32" className="h-8 w-8" />
      <span className="sp-display text-[1.35rem] leading-none text-[color:var(--sp-ink)]">StudyPilot</span>
    </span>
  )
}

function Reel() {
  const [ref, inView] = useInView(0.35)
  const video = useRef(null)
  useEffect(() => {
    const v = video.current
    if (!v || reduced()) return
    if (inView) v.play().catch(() => {})
    else v.pause()
  }, [inView])
  return (
    <div ref={ref} data-tilt="8" className="sp-phone">
      <video
        ref={video}
        src={`${BASE}studypilot/reel.mp4`}
        poster={`${BASE}studypilot/reel-poster.webp`}
        muted loop playsInline preload="none"
        aria-label="StudyPilot launch reel: two roommates, the same exam tomorrow, and the one with a roadmap is asleep by 11"
        className="block h-full w-full rounded-[26px] object-cover"
      />
    </div>
  )
}

/* The loop: a paper plane flies the route through the five steps. */
function Route() {
  const [ref, inView] = useInView(0.3)
  const path = useRef(null)
  const plane = useRef(null)
  const [active, setActive] = useState(reduced() ? 4 : 0)
  useEffect(() => {
    if (!inView) return
    const p = path.current, pl = plane.current
    const L = p.getTotalLength()
    const place = (t) => {
      const a = p.getPointAtLength(t * L), b = p.getPointAtLength(Math.min(L, t * L + 1))
      const ang = Math.atan2(b.y - a.y, b.x - a.x) * 180 / Math.PI
      pl.setAttribute('transform', `translate(${a.x} ${a.y}) rotate(${ang})`)
      setActive(Math.min(4, Math.floor(t * 5.02)))
    }
    if (reduced()) { place(0.98); return }
    let raf, start
    const loop = (now) => {
      start ??= now
      const t = ((now - start) / 9000) % 1
      place(t)
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
  }, [inView])
  const xs = [60, 240, 420, 600, 780]
  return (
    <div ref={ref} className="sp-stage-panel overflow-hidden p-5 sm:p-8">
      <svg viewBox="0 0 840 150" className="w-full" aria-hidden="true">
        <path ref={path} d="M20 70 C 90 70, 150 70, 240 70 S 360 70, 420 70 S 540 70, 600 70 S 720 70, 780 70 C 830 70, 830 132, 600 132 C 420 132, 420 132, 420 92"
          fill="none" stroke="#2563eb" strokeWidth="3" strokeDasharray="2 9" strokeLinecap="round" />
        {xs.map((x, i) => (
          <g key={x}>
            <circle cx={x} cy="70" r="21" fill={i <= active ? '#2563eb' : '#fffdf7'} stroke="#1b1e2b" strokeWidth="3" className="transition-[fill] duration-300" />
            <text x={x} y="77" textAnchor="middle" className="sp-display" fontSize="20" fill={i <= active ? '#fff' : '#1b1e2b'}>{i + 1}</text>
          </g>
        ))}
        <text x="420" y="146" textAnchor="middle" fontSize="13" fill="#1b1e2b" fontWeight="600">next topic</text>
        <g ref={plane}>
          <path d="M-14 -6 14 0 -14 6 -8 0Z" fill="#fffdf7" stroke="#1b1e2b" strokeWidth="2.2" strokeLinejoin="round" />
        </g>
      </svg>
      <ol className="mt-2 grid grid-cols-2 gap-x-4 gap-y-4 sm:grid-cols-5">
        {STEPS.map(([t, d], i) => (
          <li key={t} className={`transition-opacity duration-300 ${i <= active ? 'opacity-100' : 'opacity-60'}`}>
            <p className="sp-display text-lg leading-tight text-[color:var(--sp-ink)]">{t}</p>
            <p className="mt-1 text-sm text-[color:#3d4552]">{d}</p>
          </li>
        ))}
      </ol>
    </div>
  )
}

/* Spaced repetition, drawn: memory fades, each review lifts it back up and it fades slower. */
function Curve() {
  const [ref, inView] = useInView(0.4)
  return (
    <figure ref={ref} className={`sp-card p-5 sm:p-6 ${inView || reduced() ? 'is-in' : ''}`}>
      <figcaption>
        <p className="sp-display text-[1.6rem] leading-none text-[color:var(--sp-ink)]">It brings back what you’d forget</p>
        <p className="mt-2 text-sm text-[color:var(--sp-muted)]">Rate each card and StudyPilot decides when it comes back.</p>
      </figcaption>
      <svg viewBox="0 0 400 180" className="mt-4 w-full" aria-label="Memory over days: without review it decays; with reviews on day 1, 4 and 11 it stays high">
        <line x1="30" y1="160" x2="390" y2="160" stroke="#e4e1d8" strokeWidth="2" />
        <line x1="30" y1="20" x2="30" y2="160" stroke="#e4e1d8" strokeWidth="2" />
        <path className="sp-curve-faint" d="M30 24 C 70 110, 150 150, 390 156" fill="none" stroke="#8a8f99" strokeWidth="2" strokeDasharray="5 6" />
        <path className="sp-curve" pathLength="1" d="M30 24 C 50 70, 70 92, 90 100 L 90 26 C 125 70, 160 84, 190 88 L 190 26 C 250 52, 300 62, 330 64 L 330 26 C 355 34, 375 38, 390 40"
          fill="none" stroke="#2563eb" strokeWidth="3.5" strokeLinejoin="round" strokeLinecap="round" />
        {[[90, 'Day 1'], [190, 'Day 4'], [330, 'Day 11']].map(([x, l], i) => (
          <g key={l} className="sp-curve-pin" style={{ transitionDelay: `${0.5 + i * 0.45}s` }}>
            <circle cx={x} cy="26" r="6" fill="#f7dd78" stroke="#1b1e2b" strokeWidth="2" />
            <text x={x} y="176" textAnchor="middle" fontSize="12" fill="#565c69">{l}</text>
          </g>
        ))}
        <text x="386" y="150" textAnchor="end" fontSize="11" fill="#565c69">without review</text>
      </svg>
    </figure>
  )
}

function Launch() {
  const strip = useRef(null)
  // Drag to scroll with a mouse; touch and trackpads scroll natively.
  useEffect(() => {
    const el = strip.current
    let down = false, x0 = 0, s0 = 0, moved = false
    const dn = (e) => { if (e.pointerType !== 'mouse') return; down = true; moved = false; x0 = e.clientX; s0 = el.scrollLeft; el.classList.add('is-drag') }
    const mv = (e) => { if (!down) return; const dx = e.clientX - x0; if (Math.abs(dx) > 4) moved = true; el.scrollLeft = s0 - dx }
    const up = () => { down = false; el.classList.remove('is-drag') }
    const click = (e) => { if (moved) { e.preventDefault(); e.stopPropagation() } }
    el.addEventListener('pointerdown', dn); window.addEventListener('pointermove', mv); window.addEventListener('pointerup', up); el.addEventListener('click', click, true)
    return () => { el.removeEventListener('pointerdown', dn); window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', up); el.removeEventListener('click', click, true) }
  }, [])
  const nudge = (dir) => strip.current.scrollBy({ left: dir * strip.current.clientWidth * 0.8, behavior: reduced() ? 'auto' : 'smooth' })
  return (
    <div className="mt-20">
      <div className="wrap flex items-end justify-between gap-6">
        <div>
          <p className="sp-display text-[2rem] leading-none text-[color:var(--sp-ink)] sm:text-[2.6rem]">From the launch</p>
          <p className="mt-2 max-w-xl text-[color:var(--sp-muted)]">The launch deck and the LinkedIn carousel I designed for the early-access rollout.</p>
        </div>
        <div className="hidden gap-2 sm:flex">
          <button type="button" onClick={() => nudge(-1)} className="sp-round" aria-label="Scroll the launch assets back">←</button>
          <button type="button" onClick={() => nudge(1)} className="sp-round" aria-label="Scroll the launch assets forward">→</button>
        </div>
      </div>
      <ul ref={strip} className="sp-strip mt-6" aria-label="StudyPilot launch assets">
        {LAUNCH.map(([src, cap, shape]) => (
          <li key={cap} className={shape === 'wide' ? 'sp-slide-wide' : 'sp-slide-tall'}>
            <figure>
              <img src={src} alt={cap} loading="lazy" draggable="false" width={shape === 'wide' ? 1280 : 640} height={shape === 'wide' ? 720 : 800} className="sp-shot" />
              <figcaption className="mt-2 text-sm text-[color:var(--sp-muted)]">{cap}</figcaption>
            </figure>
          </li>
        ))}
      </ul>
    </div>
  )
}

/* StudyPilot's own bar: its lockup, a way back to the portfolio and its one action. */
export function StudyPilotBar() {
  return (
    <header className="sp-world sp-bar fixed inset-x-0 top-0 z-50">
      <div className="wrap flex h-16 items-center justify-between gap-4">
        <a href="#/studypilot" onClick={(e) => { e.preventDefault(); scrollTop() }} aria-label="StudyPilot, back to top"><Lockup /></a>
        <div className="flex items-center gap-5">
          <a href="#work" className="sp-link tap text-sm font-medium"><span aria-hidden="true">← </span>Rishikesh’s portfolio</a>
          <a href={EARLY} target="_blank" rel="noopener noreferrer" className="sp-btn hidden py-2.5 sm:inline-flex">Join early access<span className="sr-only"> (opens in a new tab)</span></a>
        </div>
      </div>
    </header>
  )
}

export function StudyPilotFooter() {
  return (
    <footer className="sp-world border-t border-[color:var(--sp-border)] bg-[color:var(--sp-canvas)]">
      <div className="wrap flex flex-wrap items-center justify-between gap-4 py-8 text-sm text-[color:var(--sp-muted)]">
        <span>StudyPilot is founded and built by Rishikesh Sarangi.</span>
        <a href="#work" className="sp-link tap font-medium">See the rest of my work</a>
      </div>
    </footer>
  )
}

export default function StudyPilot() {
  useEffect(() => {
    const prev = document.title
    document.title = 'StudyPilot · by Rishikesh Sarangi'
    return () => { document.title = prev }
  }, [])
  return (
    <section id="studypilot" aria-labelledby="sp-h" className="sp-world sp-paper pb-24 pt-28 md:pb-32 md:pt-36">
      <div className="wrap grid items-center gap-12 md:grid-cols-[1fr_1.05fr] md:gap-14">
        <div>
          <p className="text-sm font-medium text-[color:var(--sp-muted)]">Founded by Rishikesh Sarangi · December 2026</p>
          <h1 id="sp-h" className="sp-display mt-3 text-[3rem] leading-[0.92] text-[color:var(--sp-ink)] sm:text-[4.4rem]">Study with a plan you’ll finish</h1>
          <p className="mt-5 max-w-xl text-lg leading-relaxed text-[color:#3d4552]">
            Tell StudyPilot your goal, your level and how many minutes a day you have. It lays out a day-by-day roadmap, teaches each topic, checks it with a short quiz and brings it back before you forget.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <a href={EARLY} target="_blank" rel="noopener noreferrer" className="sp-btn">Join early access<span className="sr-only"> (opens in a new tab)</span></a>
            <a href={DEMO} target="_blank" rel="noopener noreferrer" className="sp-btn-quiet">Live demo<span className="sr-only"> (opens in a new tab)</span></a>
          </div>
          <a href="#/work/studypilot" className="sp-link tap mt-5 inline-block text-sm font-medium">How I built it</a>
          <p className="mt-6 text-sm text-[color:var(--sp-muted)]">Free for students. Early access is rolling out to a first group of 100 learners.</p>
        </div>

        <div className="relative pb-10 md:pb-0">
          <div className="sp-stage-panel p-4 sm:p-6 md:mr-24" dangerouslySetInnerHTML={{ __html: sceneHome }} />
          <div className="absolute -bottom-2 right-2 w-[150px] sm:w-[178px] md:-bottom-16 md:right-0">
            <Reel />
          </div>
        </div>
      </div>

      <div className="wrap mt-24 md:mt-32">
        <p className="sp-display text-[2rem] leading-none text-[color:var(--sp-ink)] sm:text-[2.6rem]">Two steps to set up, then a loop for every topic</p>
        <div className="mt-8 grid gap-5 lg:grid-cols-[1.6fr_1fr]">
          <Route />
          <Curve />
        </div>

        <div className="mt-16 grid gap-8 border-t border-[color:var(--sp-border)] pt-10 md:grid-cols-[1fr_1.4fr] md:gap-14">
          <div>
            <p className="sp-display text-[1.6rem] leading-none text-[color:var(--sp-ink)]">How it’s built</p>
            <p className="mt-3 text-[color:var(--sp-muted)]">Automated tests run on every change, across pytest, Vitest and Playwright.</p>
            <p className="mt-3 text-sm text-[color:var(--sp-muted)]">Python · FastAPI · PostgreSQL · pgvector · GitHub Actions</p>
            <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm font-medium">
              <a className="sp-link" href={DEMO} target="_blank" rel="noopener noreferrer">Live demo ↗</a>
              <a className="sp-link" href={SRC} target="_blank" rel="noopener noreferrer">Source ↗</a>
            </div>
          </div>
          <ul className="space-y-3 text-[color:#3d4552]">
            {[
              'Python back end with explicit SQL on PostgreSQL and a documented REST API (OpenAPI).',
              'Durable job queue with leases, retries, idempotency keys and crash recovery.',
              'Every request runs as the signed-in user under Row Level Security; retrieval-augmented answers use pgvector.',
            ].map((t) => <li key={t} className="grid grid-cols-[0.9rem_1fr] gap-2"><span aria-hidden="true" className="mt-[0.6em] h-1.5 w-1.5 rounded-full bg-[#2563eb]" />{t}</li>)}
          </ul>
        </div>
      </div>

      <Launch />
    </section>
  )
}
