import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { ScrollSmoother } from 'gsap/ScrollSmoother'

gsap.registerPlugin(ScrollTrigger, ScrollSmoother)

export const prefersReduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

let smoother = null

/* Smooth scrolling on pointer devices only. Touch keeps native scrolling, and
   "reduce motion" turns it off entirely. */
export function startSmoothScroll() {
  if (smoother || prefersReduced()) return null
  smoother = ScrollSmoother.create({
    wrapper: '#smooth-wrapper',
    content: '#smooth-content',
    smooth: 0.9,
    smoothTouch: 0,
    effects: false,
    normalizeScroll: false,
  })
  return smoother
}

export function scrollToId(id, instant = false) {
  const el = id === 'top' ? document.body : document.getElementById(id)
  if (!el) return
  if (smoother) smoother.scrollTo(id === 'top' ? 0 : el, !instant, 'top 72px')
  else if (id === 'top') window.scrollTo({ top: 0, behavior: instant || prefersReduced() ? 'auto' : 'smooth' })
  else el.scrollIntoView({ behavior: instant || prefersReduced() ? 'auto' : 'smooth' })
}

export function scrollTop() {
  if (smoother) smoother.scrollTop(0)
  else window.scrollTo(0, 0)
}

/* One quiet rise per block as it enters. Content is visible without JS; the
   tween only runs when motion is allowed. */
export function revealOnScroll(root = document) {
  const mm = gsap.matchMedia()
  mm.add('(prefers-reduced-motion: no-preference)', () => {
    root.querySelectorAll('[data-reveal]').forEach((el) => {
      gsap.from(el, {
        y: 28, autoAlpha: 0, duration: 0.8, ease: 'power3.out',
        scrollTrigger: { trigger: el, start: 'top 88%', once: true },
      })
    })
  })
  return () => mm.revert()
}

export { gsap, ScrollTrigger }
