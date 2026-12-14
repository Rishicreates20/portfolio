import { useEffect, useRef } from 'react'

/*
  The cursor is the loader's ball: a small shaded marigold sphere on the
  pointer, and a glass lens that trails it, stretches along its velocity and
  opens up over anything clickable. It also drives [data-tilt] surfaces, which
  lean toward the pointer in 3D.

  Mouse/trackpad only. Touch devices and reduced motion keep the system cursor.
*/
export default function Cursor() {
  const dot = useRef(null)
  const lens = useRef(null)

  useEffect(() => {
    const fine = window.matchMedia('(pointer: fine)').matches
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (!fine || reduced) return
    document.documentElement.classList.add('has-cursor')

    let x = -100, y = -100, lx = x, ly = y, raf, hot = false, down = false, shown = false
    const move = (e) => {
      x = e.clientX; y = e.clientY
      if (!shown) { shown = true; lx = x; ly = y; dot.current.style.opacity = 1; lens.current.style.opacity = 1 }
      const t = e.target.closest?.('a, button, [role="button"], input, textarea, select, label, summary, [data-tilt]')
      hot = !!t && !t.matches('input, textarea')
    }
    const leave = () => { shown = false; dot.current.style.opacity = 0; lens.current.style.opacity = 0 }
    const press = () => { down = true }
    const release = () => { down = false }

    const tick = () => {
      lx += (x - lx) * 0.2; ly += (y - ly) * 0.2
      const vx = x - lx, vy = y - ly
      const speed = Math.min(Math.hypot(vx, vy), 60)
      const angle = Math.atan2(vy, vx)
      const size = hot ? 52 : 34
      const s = down ? 0.85 : 1
      dot.current.style.transform = `translate3d(${x}px, ${y}px, 0) scale(${hot ? 0.6 : 1})`
      lens.current.style.transform =
        `translate3d(${lx}px, ${ly}px, 0) rotate(${angle}rad) scale(${(1 + speed / 120) * s}, ${(1 - speed / 260) * s})`
      lens.current.style.width = lens.current.style.height = `${size}px`
      lens.current.style.margin = `${-size / 2}px 0 0 ${-size / 2}px`
      raf = requestAnimationFrame(tick)
    }

    // 3D tilt on any [data-tilt] surface.
    let tiltEl = null
    const tilt = (e) => {
      const el = e.target.closest?.('[data-tilt]')
      if (tiltEl && tiltEl !== el) { tiltEl.style.transform = ''; tiltEl = null }
      if (!el) return
      tiltEl = el
      const r = el.getBoundingClientRect()
      const px = (e.clientX - r.left) / r.width - 0.5
      const py = (e.clientY - r.top) / r.height - 0.5
      const max = Number(el.dataset.tilt) || 6
      el.style.transform = `perspective(900px) rotateX(${(-py * max).toFixed(2)}deg) rotateY(${(px * max).toFixed(2)}deg)`
      el.style.setProperty('--mx', `${((px + 0.5) * 100).toFixed(1)}%`)
      el.style.setProperty('--my', `${((py + 0.5) * 100).toFixed(1)}%`)
    }

    window.addEventListener('pointermove', move, { passive: true })
    window.addEventListener('pointermove', tilt, { passive: true })
    document.addEventListener('pointerleave', leave)
    window.addEventListener('pointerdown', press)
    window.addEventListener('pointerup', release)
    raf = requestAnimationFrame(tick)
    return () => {
      cancelAnimationFrame(raf)
      document.documentElement.classList.remove('has-cursor')
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointermove', tilt)
      document.removeEventListener('pointerleave', leave)
      window.removeEventListener('pointerdown', press)
      window.removeEventListener('pointerup', release)
    }
  }, [])

  return (
    <>
      <div ref={lens} aria-hidden="true" className="cursor-lens" />
      <div ref={dot} aria-hidden="true" className="cursor-dot" />
    </>
  )
}
