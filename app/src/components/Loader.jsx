import { useEffect, useRef, useState } from 'react'

/*
  The loading screen is a small training run: a marigold ball runs gradient
  descent (with momentum) on a 3D loss surface, and the loss readout is the
  progress. Drawn on a 2D canvas with a hand-rolled projection, so it needs no
  library and paints on the first frame.

  Shown once per browser session; skipped entirely with reduced motion.
*/

const SEEN = 'gd-loader-seen'

// The loss: a tilted bowl with a gentle ripple, minimum at (0, 0).
const f = (x, y) => 0.28 * x * x + 0.55 * y * y + 0.22 * Math.sin(1.6 * x) * Math.sin(1.3 * y) + 0.02
const grad = (x, y) => [
  0.56 * x + 0.22 * 1.6 * Math.cos(1.6 * x) * Math.sin(1.3 * y),
  1.1 * y + 0.22 * 1.3 * Math.sin(1.6 * x) * Math.cos(1.3 * y),
]

export const shouldShowLoader = () => {
  if (typeof window === 'undefined') return false
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false
  try { return !sessionStorage.getItem(SEEN) } catch { return true }
}

export default function Loader({ onDone }) {
  const canvas = useRef(null)
  const [loss, setLoss] = useState(f(2.6, -1.4))
  const [step, setStep] = useState(0)
  const [leaving, setLeaving] = useState(false)

  useEffect(() => {
    const c = canvas.current
    const ctx = c.getContext('2d')
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    const W = 360, H = 260
    c.width = W * dpr; c.height = H * dpr
    ctx.scale(dpr, dpr)

    const N = 22, R = 3.2
    let px = 2.6, py = -1.4, vx = 0, vy = 0
    const trail = []
    let t0 = performance.now(), raf, n = 0, done = false
    const loaded = new Promise((r) => (document.readyState === 'complete' ? r() : window.addEventListener('load', r, { once: true })))
    let pageReady = false
    loaded.then(() => { pageReady = true })

    const project = (x, y, z, yaw) => {
      const cx = x * Math.cos(yaw) - y * Math.sin(yaw)
      const cy = x * Math.sin(yaw) + y * Math.cos(yaw)
      const tilt = 0.95
      const sx = cx * 34
      const sy = cy * 34 * Math.cos(tilt) - z * 26 * Math.sin(tilt)
      const depth = cy * Math.sin(tilt) + z * Math.cos(tilt)
      return [W / 2 + sx, H / 2 + 50 + sy, depth]
    }

    const draw = (now) => {
      const t = (now - t0) / 1000
      const yaw = -0.6 + t * 0.25
      ctx.clearRect(0, 0, W, H)

      // Wireframe surface: rows and columns, fainter toward the back.
      ctx.lineWidth = 1
      for (let dir = 0; dir < 2; dir++) {
        for (let i = 0; i <= N; i++) {
          ctx.beginPath()
          let a = 0
          for (let j = 0; j <= N; j++) {
            const u = -R + (2 * R * i) / N, v = -R + (2 * R * j) / N
            const [x, y] = dir ? [u, v] : [v, u]
            const z = Math.min(f(x, y), 3.4)
            const [sx, sy, d] = project(x, y, z, yaw)
            a += d
            j ? ctx.lineTo(sx, sy) : ctx.moveTo(sx, sy)
          }
          const alpha = Math.max(0.12, Math.min(0.55, 0.34 - a / N / 6))
          ctx.strokeStyle = `rgba(92, 87, 78, ${alpha})`
          ctx.stroke()
        }
      }

      // One optimiser step every ~45 ms.
      if (!done && now - (draw.last || 0) > 45) {
        draw.last = now
        const [gx, gy] = grad(px, py)
        vx = 0.82 * vx - 0.09 * gx
        vy = 0.82 * vy - 0.09 * gy
        px += vx; py += vy
        trail.push([px, py])
        n += 1
        setStep(n)
        setLoss(f(px, py))
        // Stop when converged and the page has loaded (or after a hard cap).
        if ((n > 26 && Math.hypot(vx, vy) < 0.012 && pageReady) || n > 70) done = true
      }

      // Trail.
      ctx.beginPath()
      trail.forEach(([x, y], i) => {
        const [sx, sy] = project(x, y, f(x, y), yaw)
        i ? ctx.lineTo(sx, sy) : ctx.moveTo(sx, sy)
      })
      ctx.strokeStyle = '#8A5A0B'
      ctx.lineWidth = 1.6
      ctx.stroke()

      // Ball, shaded like a sphere.
      const [bx, by] = project(px, py, f(px, py), yaw)
      const g = ctx.createRadialGradient(bx - 3, by - 10, 1, bx, by - 6, 9)
      g.addColorStop(0, '#FCE2B3'); g.addColorStop(0.45, '#E9A23B'); g.addColorStop(1, '#8A5A0B')
      ctx.fillStyle = 'rgba(26,25,23,.18)'
      ctx.beginPath(); ctx.ellipse(bx, by + 1, 8, 3, 0, 0, Math.PI * 2); ctx.fill()
      ctx.fillStyle = g
      ctx.beginPath(); ctx.arc(bx, by - 6, 8, 0, Math.PI * 2); ctx.fill()

      if (done && !draw.finished) {
        draw.finished = true
        setTimeout(() => setLeaving(true), 260)
        setTimeout(() => { try { sessionStorage.setItem(SEEN, '1') } catch {} ; onDone() }, 260 + 560)
      }
      raf = requestAnimationFrame(draw)
    }
    raf = requestAnimationFrame(draw)
    return () => cancelAnimationFrame(raf)
  }, [onDone])

  return (
    <div
      role="status"
      aria-label="Loading the portfolio"
      className={`fixed inset-0 z-[90] grid place-items-center bg-paper transition-[opacity,transform] duration-500 ease-[cubic-bezier(.2,.7,.2,1)] ${leaving ? 'pointer-events-none -translate-y-3 opacity-0' : ''}`}
    >
      <div className="flex flex-col items-center">
        <canvas ref={canvas} style={{ width: 360, height: 260 }} className="max-w-[86vw]" aria-hidden="true" />
        <div className="mt-2 grid w-[280px] grid-cols-2 border-t border-rule pt-3 text-sm">
          <span className="text-faint">step <span className="num text-ink">{String(step).padStart(2, '0')}</span></span>
          <span className="text-right text-faint">loss <span className="num text-ink">{loss.toFixed(3)}</span></span>
        </div>
        <p className="mt-4 text-sm text-graphite">Minimising loss before the page loads</p>
      </div>
    </div>
  )
}
