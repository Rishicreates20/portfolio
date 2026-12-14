import { useCallback, useEffect, useState } from 'react'
import profile from './assets/profile.jpg'
import kiitCampus from './assets/kiit-campus.jpg'
import etHackathon from './assets/et-hackathon.jpg'
import twtCover from './assets/twt-1.jpg'
import UnderTheHood from './components/UnderTheHood'
import CaseStudy, { CASE_STUDIES } from './components/CaseStudy'
import ContactForm from './components/ContactForm'
import Loader, { shouldShowLoader } from './components/Loader'
import Cursor from './components/Cursor'
import ProjectPreview, { AppIcon } from './components/ProjectPreview'
import { LanguageTiles, SkillRow } from './components/Skills'
import StudyPilot, { StudyPilotBar, StudyPilotFooter } from './components/StudyPilot'
import { revealOnScroll, scrollToId, scrollTop, startSmoothScroll, ScrollTrigger } from './lib/motion'

/* Every claim on this page comes from Rishi's master profile. Links are only the ones it lists. */
const GH = 'https://github.com/Rishicreates20'
const EMAIL = 'rishikeshsarangi56@gmail.com'
const LINKEDIN = 'https://www.linkedin.com/in/rishikeshsarangi'
const LEETCODE = 'https://leetcode.com/u/rishicreates26/'
const RESUME_URL = `${import.meta.env.BASE_URL}Rishikesh-Sarangi-Resume.pdf`

const NAV = [
  ['Work', 'work'],
  ['Systems', 'systems'],
  ['Research', 'research'],
  ['StudyPilot', '/studypilot'],
  ['Experience', 'experience'],
  ['Contact', 'contact'],
]

const PROOF = [
  ['2', 'published papers', 'IEEE and Springer'],
  ['400+', 'LeetCode problems solved', '138 easy · 204 medium · 62 hard'],
  ['1,700+', 'tests in StudyPilot’s CI', 'pytest, Vitest, Playwright'],
  ['61%', 'lower violation rate', 'SafeSteel AI, measured run to run'],
]

/* Three projects get a full row; the rest share a list. */
const FEATURED = [
  {
    id: 'studypilot', title: 'StudyPilot', kind: 'My product · AI study coach',
    desc: 'Tell it your goal, your level and how many minutes a day you have. It lays out a day-by-day roadmap, teaches each topic, checks it with a short quiz and brings it back before you forget. I founded it, and I build it.',
    points: [
      'Python back end with explicit SQL on PostgreSQL and a documented REST API (OpenAPI).',
      'Durable job queue with leases, retries, idempotency keys and crash recovery.',
      'Every request runs as the signed-in user under Row Level Security; retrieval-augmented answers use pgvector.',
    ],
    figures: [],
    stack: 'Python · FastAPI · PostgreSQL · pgvector · GitHub Actions',
    links: [['See the product page', '#/studypilot'], ['Live demo', 'https://studypilotpatch122.vercel.app'], ['Source', `${GH}/StudyPilot`]],
  },
  {
    id: 'waves', title: 'Waves QA', kind: 'API test harness for a text-to-speech API',
    desc: 'Built for the smallest.ai hiring trial: a Python harness that sends about 170 requests per run across the REST, SSE and WebSocket endpoints of the Waves TTS API, with a repro script for every finding.',
    points: [
      'Zero 5xx responses; a 10-request concurrent burst all succeeded.',
      'Every request tagged and logged to JSONL with the server X-Request-Id; the API key is redacted.',
      'A second run reproduced four of the six findings exactly.',
    ],
    figures: [['160 ms', 'p50 first audio over WebSocket'], ['6', 'findings reported (3 Medium, 3 Low)']],
    stack: 'Python · requests · websockets · SSE · Node SDK',
    links: [['Source', `${GH}/Waves_QA`]],
  },
  {
    id: 'formpulse', title: 'FormPulse AI', kind: 'Pose-estimation rep counter and form checker',
    desc: 'Tracks 33 body landmarks with MediaPipe, measures 3D joint angles and counts valid and partial reps with a finite state machine, across five exercises. A browser version runs pose inference on the device, so no video leaves it.',
    points: [
      'Tuned thresholds on real workout footage after finding the spec angles didn’t match MediaPipe’s 3D output.',
      'One-Euro smoothing and 8-frame fault debouncing, so single-frame jitter never triggers a warning.',
      'FastAPI endpoint for uploaded videos, used by an Expo phone app.',
    ],
    figures: [['5 / 5', 'reps counted on real lunges and presses'], ['54', 'automated tests (pytest + Vitest)']],
    stack: 'Python · OpenCV · MediaPipe · React + TypeScript · FastAPI',
    links: [['Source', `${GH}/FormPluse`]],
  },
  {
    id: 'nooki', title: 'Nooki', kind: 'Android reminder app',
    desc: 'A reminder app that rings when it says it will. Exact alarms wake the phone through Doze and are rescheduled after a reboot, and a 3D pet’s four moods follow how you’re keeping up.',
    points: [
      'Exact alarms that fire through Doze and survive reboots.',
      'Notification actions, so a reminder can be done or snoozed without opening the app.',
      'A 3D pet with four moods that follow your reminders.',
    ],
    figures: [],
    stack: 'Kotlin · Android',
    links: [['Source', `${GH}/Nooki`]],
  },
]

const MORE = [
  { title: 'Chronos', kind: 'Web-search chat agent with time-aware memory · TypeScript',
    desc: 'Resolves phrases like “on Monday” to exact UTC bounds in code before the model sees them, and a citation guard drops any link a search didn’t return. 51 offline tests.',
    links: [['Live', 'https://chronos-search-agent.vercel.app'], ['Source', `${GH}/chronos-search-agent`]] },
  { title: 'Code+ and runbox', kind: 'Online-judge app and Linux sandbox · React, TypeScript, C',
    desc: 'runbox runs one untrusted program in its own namespaces, under cgroups and a default-deny seccomp filter, and prints a JSON verdict. Code+ is the judge web app built to be judged by it.',
    links: [['Source', `${GH}/Runbox_22026`]] },
  { title: 'Geospatial File Measurement API', kind: 'Python · FastAPI',
    desc: 'Returns area and length from Shapefile and KML uploads, accurate to within 0.001% of a geodesic reference. 32 automated tests in GitHub Actions CI, and a 23x speed-up on large files after profiling.',
    links: [['GitHub', GH]] },
  { title: 'Redis Server for the JVM', kind: 'Java · from scratch',
    desc: 'Command handling, TTL-based key expiry and a browser terminal, on a lock-free, multi-threaded core with a non-blocking network layer.',
    links: [['Source', `${GH}/Own-redis-java`]] },
  { title: 'Relational database engine', kind: 'Java · from scratch',
    desc: 'Storage engine, B-tree indexing, a SQL query parser and an execution layer.',
    links: [['GitHub', GH]] },
  { title: 'Veilo', kind: 'Hybrid search engine · Python, FastAPI',
    desc: 'BM25 keyword search (SQLite FTS5) plus dense vector search, merged through a custom Reciprocal Rank Fusion layer.',
    links: [['Live', 'https://private-search-buddy.vercel.app']] },
  { title: 'SafeSteel AI', kind: 'LLM evaluation and red-teaming',
    desc: '500+ adversarial prompts across 6 failure categories, scored with DeepEval and tracked in LangSmith. The measured violation rate fell 61%.',
    links: [['Case study', '#/work/safesteel']] },
  { title: 'Path4U', kind: 'Multi-agent career tool',
    desc: 'Reads a resume against a job description and returns a skill-gap roadmap in about 30 seconds, using RAG, vector search and SSE streaming.',
    links: [['Live', 'https://skill-compass-ai-07-three.vercel.app']] },
  { title: 'AMBA 3 APB slave verification', kind: 'SystemVerilog · Synopsys VCS',
    desc: 'APB3 slave RTL with a layered, class-based testbench, 6 SVA properties and covergroups. The README documents 6 bugs found and fixed.',
    links: [['Source', `${GH}/apb3-slave-sv-verification`]] },
  { title: 'Blood cell classifier', kind: 'Deep learning · TensorFlow/Keras',
    desc: 'An 8-class EfficientNetB3 image classifier with 98.77% validation accuracy and sub-100 ms inference.',
    links: [['GitHub', GH]] },
]

const PAPERS = [
  { title: 'A Robust Framework for Stress Testing and Reconstruction in Medical Imaging Systems',
    venue: 'IEEE CCICT 2025', meta: 'Co-author · Seventh International Conference, CCICT 2025',
    desc: 'Stress-tests medical imaging models with image reconstruction, measuring how far performance drops when the input is reconstructed or distorted.',
    publisher: 'IEEE', year: '2025',
    link: 'https://doi.org/10.1109/CCICT65753.2025.00094', linkLabel: 'Read on IEEE Xplore' },
  { title: 'Machine Intelligence Propelled Chatbot for College Inquiries Control',
    venue: 'ComSIA 2025 · Springer', meta: 'Co-author · Conference paper · pp. 445–454',
    desc: 'A chatbot that answers college inquiries, published in the proceedings of the International Conference on Computing Systems and Intelligent Applications.',
    publisher: 'Springer', year: '2025',
    link: 'https://link.springer.com/search?query=Machine+Intelligence+Propelled+Chatbot+for+College+Inquiries+Control', linkLabel: 'Find on SpringerLink' },
]

const SKILLS = [
  ['Back end', 'REST APIs, OpenAPI, FastAPI, Node.js, SSE, WebSockets'],
  ['Data', 'PostgreSQL, SQLite, Redis, MongoDB, MySQL, pgvector, Pandas, NumPy'],
  ['AI and ML', 'Retrieval-augmented generation, LLM evaluation with DeepEval and LangSmith, LangChain, TensorFlow/Keras, MediaPipe, OpenCV'],
  ['Front end and mobile', 'React, HTML, CSS, Jetpack Compose, Room'],
  ['Testing', 'pytest, Vitest, Playwright'],
  ['DevOps and cloud', 'Linux (LFCS), Docker, Git, GitHub Actions, AWS, Microsoft Azure'],
  ['Fundamentals', 'Data structures and algorithms, operating systems, DBMS, computer networks, OOP'],
]

const CERTS = [
  ['Linux Foundation Certified System Administrator (LFCS)', 'Linux Foundation'],
  ['Microsoft Azure Essentials', 'Microsoft'],
  ['SAP Analytics Cloud: Data Analyst', 'SAP'],
  ['Sales and CRM Overview · Lead Management · Opportunity Management', 'Salesforce'],
]

/* ---------------- small parts ---------------- */
function Mark({ className = 'h-5 w-5' }) {
  return (
    <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
      <path d="M70 28 H42 a8 8 0 0 0 -8 8 v6 a8 8 0 0 0 8 8 H58 a8 8 0 0 1 8 8 v6 a8 8 0 0 1 -8 8 H30"
        fill="none" stroke="currentColor" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="70" cy="28" r="6.5" fill="currentColor" />
      <circle cx="30" cy="72" r="6.5" fill="currentColor" />
    </svg>
  )
}

function Arrow({ className = 'h-3.5 w-3.5' }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
      <path d="M7 17 17 7M8 7h9v9" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function ExtLink({ href, children, className = 'link' }) {
  const external = href.startsWith('http')
  return (
    <a href={href} className={`${className} inline-flex items-center gap-1`} {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
      {children}{external && <Arrow className="h-3 w-3" />}
      {external && <span className="sr-only"> (opens in a new tab)</span>}
    </a>
  )
}

function SectionHead({ id, label, title, children }) {
  return (
    <div data-reveal className="max-w-2xl">
      <p className="label">{label}</p>
      <h2 id={id} className="mt-3 font-display text-[2.4rem] font-medium leading-[1] tracking-tight sm:text-[3.4rem]">{title}</h2>
      {children && <p className="mt-4 text-lg text-graphite leading-relaxed">{children}</p>}
    </div>
  )
}

/* ---------------- routes ---------------- */
const caseFromHash = () => {
  const m = window.location.hash.match(/^#\/work\/([\w-]+)/)
  return m ? m[1] : null
}

/* StudyPilot is its own product, so it gets its own page instead of a section. */
const productFromHash = () => /^#\/studypilot\b/.test(window.location.hash)

function useCaseRoute() {
  const [route, setRoute] = useState(caseFromHash)
  const [product, setProduct] = useState(productFromHash)
  useEffect(() => {
    const onHash = () => { setRoute(caseFromHash()); setProduct(productFromHash()) }
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])
  return [route, product]
}

/* ---------------- app ---------------- */
export default function App() {
  const [route, product] = useCaseRoute()
  const [menuOpen, setMenuOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [loading, setLoading] = useState(shouldShowLoader)
  const finishLoading = useCallback(() => setLoading(false), [])

  // Smooth scroll + reveals once; refresh when the case-study view swaps in or out.
  useEffect(() => {
    startSmoothScroll()
    const undo = revealOnScroll()
    const onScroll = () => setScrolled(window.scrollY > 8)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => { undo(); window.removeEventListener('scroll', onScroll) }
  }, [])

  useEffect(() => {
    const prev = sessionStorage.getItem('lastSection')
    setMenuOpen(false)
    if (route || product) scrollTop()
    else if (prev) requestAnimationFrame(() => scrollToId(prev, true))
    ScrollTrigger.refresh()
  }, [route, product])

  // In-page anchors go through the smoother; case-study links stay hash routes.
  useEffect(() => {
    const onClick = (e) => {
      const a = e.target.closest('a[href^="#"]')
      if (!a) return
      const href = a.getAttribute('href')
      if (href.startsWith('#/')) return
      const id = href.slice(1)
      e.preventDefault()
      setMenuOpen(false)
      if (caseFromHash() || productFromHash()) {
        sessionStorage.setItem('lastSection', id)
        window.location.hash = ''
        history.replaceState(null, '', `#${id}`)
        return
      }
      sessionStorage.removeItem('lastSection')
      history.pushState(null, '', `#${id}`)
      scrollToId(id)
    }
    document.addEventListener('click', onClick)
    return () => document.removeEventListener('click', onClick)
  }, [])

  return (
    <>
      {loading && <Loader onDone={finishLoading} />}
      {!product && <Cursor />}
      <svg width="0" height="0" className="absolute" aria-hidden="true">
        <filter id="liquid" x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="0.012 0.04" numOctaves="1" seed="7" result="n" />
          <feDisplacementMap in="SourceGraphic" in2="n" scale="14" xChannelSelector="R" yChannelSelector="G" />
        </filter>
      </svg>
      <a href="#main" className="fixed left-4 top-4 z-[70] -translate-y-24 rounded-lg bg-ink px-4 py-2 text-paper transition-transform focus:translate-y-0">Skip to content</a>

      {product ? <StudyPilotBar /> : <header className={`fixed inset-x-0 top-0 z-50 transition-colors duration-300 ${scrolled || menuOpen ? 'glass is-liquid' : ''}`}>
        <div className="wrap flex h-16 items-center justify-between">
          <a href="#top" className="flex items-center gap-2.5" aria-label="Rishikesh Sarangi, back to top">
            <span className="grid h-8 w-8 place-items-center rounded-lg bg-ink text-marigold"><Mark className="h-5 w-5" /></span>
            <span className="font-display text-[1.05rem] font-medium tracking-tight">Rishikesh Sarangi</span>
          </a>
          <nav className="hidden items-center gap-1 md:flex" aria-label="Primary">
            {NAV.map(([label, id]) => (
              <a key={id} href={`#${id}`} className="rounded-full px-3.5 py-2 text-sm text-graphite transition-colors hover:bg-sunk hover:text-ink">{label}</a>
            ))}
            <a href={RESUME_URL} download className="btn-primary ml-2 py-2">Resume</a>
          </nav>
          <button
            type="button"
            className="grid h-11 w-11 place-items-center rounded-full border border-rule2 md:hidden"
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={menuOpen}
            aria-controls="mnav"
            onClick={() => setMenuOpen((v) => !v)}
          >
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              {menuOpen ? <path d="M6 6l12 12M18 6L6 18" strokeLinecap="round" /> : <path d="M4 8h16M4 16h16" strokeLinecap="round" />}
            </svg>
          </button>
        </div>
        {menuOpen && (
          <nav id="mnav" className="wrap flex flex-col pb-4 md:hidden" aria-label="Mobile">
            {NAV.map(([label, id]) => (
              <a key={id} href={`#${id}`} className="border-b border-rule py-3.5 font-display text-xl font-medium">{label}</a>
            ))}
            <a href={RESUME_URL} download className="btn-primary mt-4 justify-center">Download resume</a>
          </nav>
        )}
      </header>}

      <div id="smooth-wrapper">
        <div id="smooth-content">
          <main id="main">
            {product && <StudyPilot />}
            {route && !product && <div className="pt-16"><CaseStudy id={route} /></div>}
            <div hidden={!!route || product}>
              <Hero />
              <Work />
              <UnderTheHood />
              <Research />
              <Experience />
              <Contact />
            </div>
          </main>
          {product ? <StudyPilotFooter /> : <Footer />}
        </div>
      </div>
    </>
  )
}

/* ---------------- sections ---------------- */
function Hero() {
  return (
    <section id="top" aria-labelledby="hero-h" className="pt-24 md:pt-28">
      <div className="wrap grid items-center gap-10 md:grid-cols-[1.15fr_.85fr] md:gap-12">
        <div>
          <p className="font-medium text-graphite">Rishikesh Sarangi · Founder of StudyPilot · B.Tech CSE (KIIT, 2026)</p>
          <h1 id="hero-h" className="relative isolate mt-5 font-display text-[3.1rem] font-medium leading-[0.95] tracking-[-0.03em] sm:text-[4.6rem] lg:text-[5.4rem]">
            I build the layer <span className="relative whitespace-nowrap">underneath<span aria-hidden="true" className="absolute inset-x-0 bottom-[0.06em] -z-10 h-[0.28em] rounded-full bg-marigold/70" /></span>.
          </h1>
          <p className="mt-6 max-w-xl text-lg text-graphite leading-relaxed">
            I learn systems by building them: a relational database engine and a Redis server in Java, a Linux sandbox in C, and a hybrid search engine. Open to SDE and applied AI roles, and I can join immediately.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <a href="#work" className="btn-primary">See my work</a>
            <a href={RESUME_URL} download className="btn-quiet">Download resume</a>
          </div>
          <div className="mt-7 flex flex-wrap gap-x-5 gap-y-2 text-sm font-medium">
            <ExtLink href={GH}>GitHub</ExtLink>
            <ExtLink href={LINKEDIN}>LinkedIn</ExtLink>
            <ExtLink href={LEETCODE}>LeetCode</ExtLink>
          </div>
        </div>

        <figure className="relative mx-auto w-full max-w-[320px] sm:max-w-[400px] md:max-w-none">
          <div className="rounded-panel bg-marigold p-3 sm:p-4">
            <img
              src={profile}
              alt="Rishikesh Sarangi, smiling, in a tan jacket outdoors"
              width="660" height="824"
              fetchpriority="high"
              className="aspect-[4/5] w-full rounded-[16px] object-cover object-top sm:rounded-[14px]"
            />
          </div>
          <figcaption className="mt-3 flex justify-between text-sm text-faint">
            <span>Bengaluru, India</span>
            <span>LFCS certified</span>
          </figcaption>
        </figure>
      </div>

      <div className="wrap mt-14 md:mt-20">
        <dl className="grid grid-cols-2 gap-x-6 gap-y-8 border-t border-rule pt-8 md:grid-cols-4">
          {PROOF.map(([n, label, sub]) => (
            <div key={label}>
              <dt className="sr-only">{label}</dt>
              <dd>
                <span className="num block font-display text-4xl font-medium tracking-tight sm:text-5xl">{n}</span>
                <span className="mt-2 block font-medium">{label}</span>
                <span className="block text-sm text-faint">{sub}</span>
              </dd>
            </div>
          ))}
        </dl>
      </div>
      <div className="h-20 md:h-28" />
    </section>
  )
}

function FeatureRow({ p, flip }) {
  return (
    <article data-reveal className="grid gap-6 rounded-panel border border-rule bg-card p-6 sm:p-8 md:grid-cols-2 md:gap-10 md:p-10">
      <div className={flip ? 'md:order-2' : ''}>
        <div className="flex items-center gap-4">
          <AppIcon id={p.id} />
          <div>
            <p className="label">{p.kind}</p>
            <h3 className="font-display text-4xl font-medium tracking-tight">{p.title}</h3>
          </div>
        </div>
        <p className="mt-4 text-graphite leading-relaxed">{p.desc}</p>
        <ul className="mt-5 space-y-2.5 text-[0.95rem] text-graphite">
          {p.points.map((pt) => (
            <li key={pt} className="grid grid-cols-[0.9rem_1fr] gap-2"><span aria-hidden="true" className="mt-[0.6em] h-1.5 w-1.5 rounded-full bg-marigold" />{pt}</li>
          ))}
        </ul>
        <p className="mt-5 text-sm text-faint">{p.stack}</p>
        <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm font-medium">
          {CASE_STUDIES[p.id] && <a href={`#/work/${p.id}`} className="btn-primary py-2.5">Read the case study</a>}
          {p.links.map(([label, href]) => <ExtLink key={label} href={href}>{label}</ExtLink>)}
        </div>
      </div>
      <div className={`flex flex-col justify-center gap-6 rounded-[20px] bg-sunk p-4 sm:p-6 ${flip ? 'md:order-1' : ''}`}>
        <div data-tilt="5"><ProjectPreview id={p.id} /></div>
        {p.figures.length > 0 && <dl className={`grid gap-4 px-2 ${p.figures.length > 1 ? 'grid-cols-2' : ''}`}>
          {p.figures.map(([n, l]) => (
            <div key={l}>
              <dt className="sr-only">{l}</dt>
              <dd>
                <span className="num block font-display text-4xl font-medium leading-none tracking-tight sm:text-5xl">{n}</span>
                <span className="mt-2 block text-sm text-graphite">{l}</span>
              </dd>
            </div>
          ))}
        </dl>}
      </div>
    </article>
  )
}

function Work() {
  return (
    <section id="work" aria-labelledby="work-h" className="py-24 md:py-32">
      <div className="wrap">
        <SectionHead id="work-h" label="Selected work" title="Things I’ve built and measured.">
          Each one links to its code or a live demo. The numbers come from the projects themselves.
        </SectionHead>
        <div className="mt-12 space-y-5">
          {FEATURED.map((p, i) => <FeatureRow key={p.id} p={p} flip={i % 2 === 1} />)}
        </div>

        <h3 data-reveal className="mt-20 font-display text-2xl font-medium">More projects</h3>
        <ul className="mt-4 grid border-t border-rule md:grid-cols-2 md:gap-x-10">
          {MORE.map((m) => (
            <li key={m.title} data-reveal className="border-b border-rule py-6">
              <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                <h4 className="font-display text-xl font-medium">{m.title}</h4>
                <div className="flex gap-4 text-sm font-medium">
                  {m.links.map(([label, href]) => <ExtLink key={label} href={href}>{label}</ExtLink>)}
                </div>
              </div>
              <p className="mt-1 text-sm text-faint">{m.kind}</p>
              <p className="mt-2 text-graphite leading-relaxed">{m.desc}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

function Research() {
  const studies = ['studypilot', 'waves', 'safesteel']
  return (
    <section id="research" aria-labelledby="research-h" className="bg-card py-24 md:py-32">
      <div className="wrap">
        <SectionHead id="research-h" label="Research and case studies" title="Find the cause, then explain it.">
          Two peer-reviewed papers and four written case studies.
        </SectionHead>

        <div className="mt-12 grid gap-5 md:grid-cols-2">
          {PAPERS.map((r) => (
            <article key={r.title} data-reveal className="flex flex-col overflow-hidden rounded-panel border border-rule bg-paper">
              <a href={r.link} target="_blank" rel="noopener noreferrer" tabIndex={-1} aria-hidden="true" className="paper-cover group relative flex h-56 flex-col justify-between overflow-hidden bg-ink p-6 text-paper sm:p-7">
                <span className="flex items-center justify-between text-[0.8125rem] font-medium text-paper/70">
                  <span>{r.publisher} · Conference paper</span>
                  <span className="num">{r.year}</span>
                </span>
                <span className="font-display text-[1.35rem] font-medium leading-[1.12] tracking-tight sm:text-[1.55rem]">{r.title}</span>
                <span aria-hidden="true" className="h-2.5 w-10 rounded-full bg-marigold transition-[width] duration-300 group-hover:w-14" />
              </a>
              <div className="flex flex-1 flex-col p-6 sm:p-7">
                <p className="text-sm font-medium text-teal">{r.venue}</p>
                <h3 className="sr-only">{r.title}</h3>
                <p className="mt-1 text-sm text-faint">{r.meta}</p>
                <p className="mt-3 text-graphite leading-relaxed">{r.desc}</p>
                <div className="mt-auto pt-5 text-sm font-medium"><ExtLink href={r.link}>{r.linkLabel}</ExtLink></div>
              </div>
            </article>
          ))}
        </div>

        <div className="mt-16 grid gap-10 md:grid-cols-[1fr_1.1fr] md:items-start">
          <a href="#/work/twt" data-reveal className="group block overflow-hidden rounded-panel border border-rule bg-paper">
            <img src={twtCover} alt="Title slide of the deck: The Whole Truth, AI Visibility Audit" width="1200" height="675" loading="lazy" className="w-full" />
            <div className="p-6 sm:p-7">
              <p className="text-sm font-medium text-teal">Brand audit · July 2026</p>
              <h3 className="mt-2 font-display text-2xl font-medium leading-tight group-hover:underline decoration-marigold decoration-2 underline-offset-4">The Whole Truth: AI visibility audit</h3>
              <p className="mt-2 text-graphite leading-relaxed">Asked four AI engines what a real buyer would ask. The brand was missing or misrepresented in 20 of 24 answers. Three root causes, five fixes, a 90-day plan.</p>
            </div>
          </a>
          <div>
            <h3 data-reveal className="font-display text-2xl font-medium">More case studies</h3>
            <ol className="mt-4 border-t border-rule">
              {studies.map((k, i) => {
                const c = CASE_STUDIES[k]
                return (
                  <li key={k} data-reveal className="border-b border-rule">
                    <a href={`#/work/${k}`} className="group grid grid-cols-[2rem_1fr_auto] items-baseline gap-3 py-5">
                      <span className="num text-sm font-medium text-faint">{String(i + 1).padStart(2, '0')}</span>
                      <span>
                        <span className="block font-display text-xl font-medium group-hover:underline decoration-marigold decoration-2 underline-offset-4">{c.short || c.title}</span>
                        <span className="mt-0.5 block text-sm text-graphite">{c.kicker.replace(/^Case study · /, '')}</span>
                      </span>
                      <span aria-hidden="true" className="text-teal transition-transform group-hover:translate-x-1">→</span>
                    </a>
                  </li>
                )
              })}
            </ol>
          </div>
        </div>
      </div>
    </section>
  )
}

function Experience() {
  return (
    <section id="experience" aria-labelledby="exp-h" className="py-24 md:py-32">
      <div className="wrap">
        <SectionHead id="exp-h" label="Experience and education" title="Where I’ve learned and shipped." />

        <ol className="mt-12 border-t border-rule">
          <li data-reveal className="grid gap-4 border-b border-rule py-8 md:grid-cols-[12rem_1fr] md:gap-10">
            <p className="num font-medium text-faint">Dec 2026 – now</p>
            <div>
              <h3 className="font-display text-2xl font-medium">Founder, StudyPilot</h3>
              <p className="text-sm text-faint">Bhubaneswar, India</p>
              <p className="mt-3 text-graphite leading-relaxed">Building and launching a study coach that turns a student’s goal into a day-by-day plan. <a href="#/studypilot" className="link">See StudyPilot</a></p>
            </div>
          </li>
          <li data-reveal className="grid gap-4 border-b border-rule py-8 md:grid-cols-[12rem_1fr] md:gap-10">
            <p className="num font-medium text-faint">May – June 2024</p>
            <div>
              <h3 className="font-display text-2xl font-medium">Web Development Intern, Rhyno EV</h3>
              <p className="text-sm text-faint">Through Teachnook · Remote · React.js, JavaScript, Python, REST APIs</p>
              <ul className="mt-4 space-y-2.5 text-graphite">
                {[
                  'Traced data-pipeline defects to their root cause through log analysis; the fixes cut end-to-end latency by 25%.',
                  'Refactored React rendering and data-flow logic on critical user paths for a 30% performance improvement.',
                  'Standardised handling of structured and semi-structured data, reducing runtime inconsistencies.',
                  'Shipped features in an Agile team of 20 alongside senior developers, keeping cross-browser compatibility.',
                ].map((t) => <li key={t} className="grid grid-cols-[0.9rem_1fr] gap-2"><span aria-hidden="true" className="mt-[0.6em] h-1.5 w-1.5 rounded-full bg-marigold" />{t}</li>)}
              </ul>
            </div>
          </li>
          <li data-reveal className="grid gap-4 border-b border-rule py-8 md:grid-cols-[12rem_1fr] md:gap-10">
            <p className="num font-medium text-faint">2026</p>
            <div className="grid gap-6 sm:grid-cols-[1fr_220px] sm:items-start">
              <div>
                <h3 className="font-display text-2xl font-medium">Semi-finalist, ET AI Hackathon</h3>
                <p className="mt-2 text-graphite leading-relaxed">Reached the semi-final of The Economic Times’ GenAI hackathon, out of 500+ teams.</p>
              </div>
              <img src={etHackathon} alt="The Economic Times AI Hackathon 2026 banner" width="638" height="480" loading="lazy" className="w-full rounded-2xl border border-rule" />
            </div>
          </li>
          <li data-reveal className="grid gap-4 border-b border-rule py-8 md:grid-cols-[12rem_1fr] md:gap-10">
            <p className="num font-medium text-faint">2022 – 2026</p>
            <div className="grid gap-6 sm:grid-cols-[1fr_220px] sm:items-start">
              <div>
                <h3 className="font-display text-2xl font-medium">B.Tech (Hons), Computer Science and Engineering</h3>
                <p className="mt-1 text-graphite">KIIT University, Bhubaneswar · CGPA 7.28</p>
                <p className="mt-3 text-graphite leading-relaxed">Data structures and algorithms, operating systems, DBMS and computer networks, plus a Digital Logic course where I designed an ALU in Verilog.</p>
              </div>
              <img src={kiitCampus} alt="The KIIT convention centre on the KIIT University campus at dusk" width="2018" height="700" loading="lazy" className="h-36 w-full rounded-2xl border border-rule object-cover" />
            </div>
          </li>
        </ol>

        <div data-reveal className="mt-16">
          <h3 className="font-display text-2xl font-medium">Languages</h3>
          <div className="mt-4"><LanguageTiles /></div>
        </div>

        <div className="mt-14 grid gap-12 md:grid-cols-[1.2fr_1fr] md:gap-16">
          <div data-reveal>
            <h3 className="font-display text-2xl font-medium">Tools and fields</h3>
            <dl className="mt-4 border-t border-rule">
              {SKILLS.map(([k, v]) => (
                <div key={k} className="grid gap-1 border-b border-rule py-3.5 sm:grid-cols-[10rem_1fr] sm:gap-4">
                  <dt className="font-medium">{k}</dt>
                  <dd><SkillRow items={v} /></dd>
                </div>
              ))}
            </dl>
          </div>
          <div data-reveal>
            <h3 className="font-display text-2xl font-medium">Certifications</h3>
            <dl className="mt-4 border-t border-rule">
              {CERTS.map(([t, by]) => (
                <div key={t} className="border-b border-rule py-3.5">
                  <dt>{t}</dt>
                  <dd className="text-sm text-faint">{by}</dd>
                </div>
              ))}
            </dl>
            <blockquote className="mt-10 border-l-2 border-marigold pl-5">
              <p className="font-display text-2xl font-medium leading-snug">“Great things start in a little room.”</p>
              <footer className="mt-2 text-sm text-faint">
                André 3000, and the closest thing I have to a motto. <ExtLink href="https://www.youtube.com/shorts/Eh63BLNgDYQ">Watch the clip</ExtLink>
              </footer>
            </blockquote>
          </div>
        </div>
      </div>
    </section>
  )
}

function Contact() {
  return (
    <section id="contact" aria-labelledby="contact-h" className="pb-24 md:pb-32">
      <div className="wrap">
        <div className="grid gap-10 rounded-panel bg-ink p-7 text-paper sm:p-10 md:grid-cols-[1fr_1fr] md:gap-14 md:p-14">
          <div data-reveal>
            <p className="text-[0.8125rem] font-medium text-paper/70">Contact</p>
            <h2 id="contact-h" className="mt-3 font-display text-[2.4rem] font-medium leading-[1] tracking-tight sm:text-[3.4rem]">
              Hiring for backend, systems or applied AI?
            </h2>
            <p className="mt-5 text-lg text-paper/75 leading-relaxed">I’m a 2026 graduate based in Bengaluru, open to relocating, and I can start right away.</p>
            <a href={`mailto:${EMAIL}`} className="mt-8 inline-block [overflow-wrap:anywhere] font-display text-lg font-medium text-marigold underline decoration-marigold/40 underline-offset-4 hover:decoration-marigold sm:text-2xl">{EMAIL}</a>
            <div className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-sm font-medium">
              <ExtLink href={LINKEDIN} className="tap text-paper underline decoration-paper/30 underline-offset-4 hover:decoration-paper">LinkedIn</ExtLink>
              <ExtLink href={GH} className="tap text-paper underline decoration-paper/30 underline-offset-4 hover:decoration-paper">GitHub</ExtLink>
              <a href={RESUME_URL} download className="tap text-paper underline decoration-paper/30 underline-offset-4 hover:decoration-paper">Resume (PDF)</a>
            </div>
          </div>
          <div data-reveal className="rounded-[20px] bg-paper p-6 text-ink sm:p-7">
            <h3 className="font-display text-xl font-medium">Or leave a message</h3>
            <div className="mt-4"><ContactForm /></div>
          </div>
        </div>
      </div>
    </section>
  )
}

function Footer() {
  return (
    <footer className="border-t border-rule">
      <div className="wrap flex flex-wrap items-center justify-between gap-4 py-8 text-sm text-faint">
        <span className="flex items-center gap-2"><Mark className="h-4 w-4 text-amber" /> © {new Date().getFullYear()} Rishikesh Sarangi</span>
        <a href="#top" className="tap font-medium text-graphite hover:text-ink">Back to top ↑</a>
      </div>
    </footer>
  )
}
