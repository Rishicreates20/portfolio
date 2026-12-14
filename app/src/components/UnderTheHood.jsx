import { useEffect, useRef, useState } from 'react'
import { gsap, ScrollTrigger, prefersReduced } from '../lib/motion'

/*
  The page's one special moment: a server drawn as a stack of layers that pull
  apart as you scroll. Each layer names the project where Rishi built it.
  Every layer and component name comes from the master profile.
*/
export const LAYERS = [
  { name: 'Network', what: 'A non-blocking network layer that takes client connections.',
    where: 'Redis Server for the JVM', blocks: 3 },
  { name: 'Parsing', what: 'Redis command handling, and a SQL query parser.',
    where: 'Redis Server · Database engine', blocks: 4 },
  { name: 'Execution', what: 'A query execution layer, and a lock-free, multi-threaded core on java.util.concurrent.',
    where: 'Database engine · Redis Server', blocks: 6 },
  { name: 'Indexing', what: 'B-tree indexes, and BM25 keyword search fused with dense vectors through Reciprocal Rank Fusion.',
    where: 'Database engine · Veilo', blocks: 5 },
  { name: 'Storage', what: 'A storage engine, and key expiry by TTL.',
    where: 'Database engine · Redis Server', blocks: 4 },
  { name: 'Isolation', what: 'Untrusted code runs in its own Linux namespaces, under cgroup limits and a default-deny seccomp filter.',
    where: 'runbox (C)', blocks: 2 },
]

const COLORS = { paper: 0xfbf8f2, edge: 0x1a1917, ink: 0x1a1917, graphite: 0x4a463f, teal: 0x1d4e4a, marigold: 0xe9a23b }

async function buildScene(host) {
  const THREE = await import('three')
  const { RoundedBoxGeometry } = await import('three/examples/jsm/geometries/RoundedBoxGeometry.js')

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
  renderer.outputColorSpace = THREE.SRGBColorSpace
  host.appendChild(renderer.domElement)
  renderer.domElement.setAttribute('aria-hidden', 'true')

  const scene = new THREE.Scene()
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 100)
  camera.position.set(9, 7.2, 9)
  camera.lookAt(0, 0, 0)

  scene.add(new THREE.HemisphereLight(0xffffff, 0xd9cfbd, 2.2))
  const sun = new THREE.DirectionalLight(0xffffff, 1.6)
  sun.position.set(4, 10, 2)
  scene.add(sun)

  const W = 4, H = 0.34
  const slabGeo = new RoundedBoxGeometry(W, H, W, 3, 0.12)
  const edgeGeo = new THREE.EdgesGeometry(new THREE.BoxGeometry(W, H, W))
  const stack = new THREE.Group()
  scene.add(stack)

  const slabs = LAYERS.map((layer, i) => {
    const g = new THREE.Group()
    const mat = new THREE.MeshStandardMaterial({ color: COLORS.paper, roughness: 0.9 })
    const slab = new THREE.Mesh(slabGeo, mat)
    const edges = new THREE.LineSegments(edgeGeo, new THREE.LineBasicMaterial({ color: COLORS.edge, transparent: true, opacity: 0.35 }))
    g.add(slab, edges)
    // Small blocks on top of each slab stand in for that layer's parts.
    const n = layer.blocks
    const cols = Math.ceil(Math.sqrt(n))
    for (let b = 0; b < n; b++) {
      const r = Math.floor(b / cols), c = b % cols
      const s = 2.8 / cols
      const bh = 0.14 + ((b * 7 + i * 3) % 4) * 0.06
      const blockMat = new THREE.MeshStandardMaterial({ color: i === LAYERS.length - 1 ? COLORS.teal : COLORS.graphite, roughness: 0.8 })
      const block = new THREE.Mesh(new THREE.BoxGeometry(s * 0.5, bh, s * 0.5), blockMat)
      block.position.set(-1.4 + s * (c + 0.5), H / 2 + bh / 2, -1.4 + s * (r + 0.5))
      g.add(block)
    }
    stack.add(g)
    return { g, mat }
  })

  let size = { w: 1, h: 1 }
  const resize = () => {
    const { clientWidth: w, clientHeight: h } = host
    if (!w || !h) return
    size = { w, h }
    renderer.setSize(w, h, false)
    const aspect = w / h
    const view = 8.6
    camera.left = (-view * aspect) / 2
    camera.right = (view * aspect) / 2
    camera.top = view / 2
    camera.bottom = -view / 2
    camera.updateProjectionMatrix()
  }

  const marigold = new THREE.Color(COLORS.marigold)
  const paper = new THREE.Color(COLORS.paper)

  // progress 0 = closed stack, 1 = fully apart. active = highlighted layer index (or -1).
  const draw = (progress, active) => {
    const gap = 0.42 + progress * 0.62
    const total = gap * (LAYERS.length - 1)
    slabs.forEach(({ g, mat }, i) => {
      g.position.y = total / 2 - i * gap
      g.position.x = (i % 2 ? 1 : -1) * progress * 0.18
      mat.color.copy(i === active ? marigold : paper)
    })
    stack.rotation.y = -0.25 + progress * 0.35
    renderer.render(scene, camera)
  }

  resize()
  return {
    draw,
    resize: () => { resize(); },
    dispose: () => {
      renderer.dispose()
      renderer.domElement.remove()
      scene.traverse((o) => { o.geometry?.dispose?.(); o.material?.dispose?.() })
    },
    get size() { return size },
  }
}

export default function UnderTheHood() {
  const sectionRef = useRef(null)
  const canvasRef = useRef(null)
  const [active, setActive] = useState(-1)
  const [live, setLive] = useState(false)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    const section = sectionRef.current
    const host = canvasRef.current
    let scene = null
    let st = null
    let disposed = false
    let ro = null
    let state = { p: 0, a: -1 }

    const start = async () => {
      try {
        scene = await buildScene(host)
      } catch {
        setFailed(true)
        return
      }
      if (disposed) { scene.dispose(); return }

      // Pin only where the whole list fits beside the stack.
      const wide = window.matchMedia('(min-width: 900px) and (min-height: 780px)').matches
      if (prefersReduced() || !wide) {
        // Still diagram: layers apart, nothing highlighted, no pinning.
        state = { p: 1, a: -1 }
        scene.draw(1, -1)
      } else {
        setLive(true)
        st = ScrollTrigger.create({
          trigger: section,
          start: 'top top',
          end: '+=160%',
          pin: true,
          scrub: 0.6,
          onUpdate: (self) => {
            const p = self.progress
            const open = gsap.utils.clamp(0, 1, p / 0.35)
            const a = p < 0.3 ? -1 : Math.min(LAYERS.length - 1, Math.floor(((p - 0.3) / 0.7) * LAYERS.length))
            state = { p: open, a }
            scene.draw(open, a)
            setActive(a)
          },
        })
        scene.draw(0, -1)
      }
      ro = new ResizeObserver(() => { scene.resize(); scene.draw(state.p, state.a) })
      ro.observe(host)
    }

    // Load three.js only when the section is close.
    const io = new IntersectionObserver((entries) => {
      if (entries.some((e) => e.isIntersecting)) { io.disconnect(); start() }
    }, { rootMargin: '600px 0px' })
    io.observe(section)

    return () => {
      disposed = true
      io.disconnect()
      ro?.disconnect()
      st?.kill()
      scene?.dispose()
    }
  }, [])

  return (
    <section id="systems" ref={sectionRef} aria-labelledby="systems-h" className={`relative bg-sunk ${live ? 'hood-live' : ''}`}>
      <div className="wrap grid min-h-[100svh] items-center gap-8 py-20 md:grid-cols-[1.05fr_1fr] md:gap-14 md:pb-8 md:pt-20">
        <div className="md:order-2">
          <p className="label">Under the hood</p>
          <h2 id="systems-h" className="mt-3 font-display text-[2.6rem] leading-[0.98] font-semibold tracking-tight sm:text-[3.4rem]">
            One server, taken apart.
          </h2>
          <p className="mt-4 max-w-md text-graphite leading-relaxed">
            The layers most people treat as magic. I have built a version of each one, and this is where.
          </p>
          <ol className="mt-6 divide-y divide-rule border-y border-rule">
            {LAYERS.map((l, i) => (
              <li key={l.name} className={`hood-layer grid grid-cols-[2rem_1fr] gap-x-3 py-3.5 md:py-2.5 ${active === i ? 'is-on' : ''}`}>
                <span className={`num pt-0.5 text-sm font-semibold ${active === i ? 'text-amber' : 'text-faint'}`}>{String(i + 1).padStart(2, '0')}</span>
                <div>
                  <div className="flex flex-wrap items-baseline justify-between gap-x-4">
                    <h3 className="font-display text-lg font-semibold">{l.name}</h3>
                    <span className="text-[0.8rem] font-medium text-teal">{l.where}</span>
                  </div>
                  <p className="mt-0.5 text-sm text-graphite leading-relaxed">{l.what}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
        <div
          ref={canvasRef}
          className={`hood-canvas relative aspect-square w-full max-w-[560px] justify-self-center md:order-1 ${failed ? 'hidden' : ''}`}
        />
      </div>
    </section>
  )
}
