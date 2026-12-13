import { useLayoutEffect } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

function bindPointer() {
  const cursor = document.querySelector<HTMLElement>('.cursor')!
  const root = document.documentElement
  const x = gsap.quickSetter(cursor, 'x', 'px')
  const y = gsap.quickSetter(cursor, 'y', 'px')
  let magnet: HTMLElement | null = null

  function reset() {
    magnet?.style.removeProperty('--mx')
    magnet?.style.removeProperty('--my')
    magnet = null
  }
  function move(e: PointerEvent) {
    if (!(e.target instanceof Element) || e.pointerType !== 'mouse') return
    const child = e.target.closest<HTMLElement>('.magnetic')
    if (magnet && magnet !== child) reset()
    magnet = child
    if (magnet) {
      const r = magnet.getBoundingClientRect()
      magnet.style.setProperty('--mx', `${(e.clientX - r.left - r.width * 0.5) * 0.1}px`)
      magnet.style.setProperty('--my', `${(e.clientY - r.top - r.height * 0.5) * 0.17}px`)
    }
    root.classList.toggle(
      'cursor-ready',
      !e.target.closest('input, textarea, dialog, select, [contenteditable]'),
    )
    cursor.classList.toggle('hovered', Boolean(e.target.closest('a, button, summary')))
    x(e.clientX)
    y(e.clientY)
  }
  function hide() {
    reset()
    root.classList.remove('cursor-ready')
  }
  window.addEventListener('pointermove', move, { passive: true })
  document.addEventListener('pointerleave', hide)
  window.addEventListener('blur', hide)
  return () => {
    window.removeEventListener('pointermove', move)
    document.removeEventListener('pointerleave', hide)
    window.removeEventListener('blur', hide)
    hide()
  }
}

function openingTitles() {
  const enter = gsap.timeline({ defaults: { ease: 'power3.out', duration: 0.8 } })
  enter
    .from('.site-bar .brand', { clipPath: 'inset(0 100% 0 0)', duration: 0.72 }, 0)
    .from('.hero .eyebrow', { opacity: 0, x: -20, duration: 0.55 }, 0.04)
    .from('.hero .first-word span', { yPercent: 125, stagger: 0.028 }, 0.02)
    .from('.hero .line:not(.first-word)', { yPercent: 125, stagger: 0.085, duration: 0.9 }, 0.15)
    .from('.hero-description, .hero-actions', { opacity: 0, y: 16, stagger: 0.07, duration: 0.7 }, 0.32)
    .from('.hero-controls', { opacity: 0, duration: 0.7 }, 0.45)
  gsap.to('.hero-copy', {
    yPercent: 14,
    scale: 0.93,
    opacity: 0,
    ease: 'power1.in',
    scrollTrigger: { trigger: '.hero', start: 'top top', end: '82% top', scrub: 0.25 },
  })
  gsap.to('.hero-controls > *', {
    autoAlpha: 0,
    ease: 'none',
    scrollTrigger: { trigger: '.hero', start: 'top top', end: '16% top', scrub: true },
  })
  gsap.from('.philosophy h2', {
    scale: 0.89,
    xPercent: 2,
    transformOrigin: '0 50%',
    ease: 'none',
    scrollTrigger: { trigger: '.philosophy', start: 'top bottom', end: '45% 50%', scrub: true },
  })
}

function revealSections() {
  for (const el of document.querySelectorAll<HTMLElement>('[data-split]')) {
    gsap.from(el.querySelectorAll('.word'), {
      yPercent: 133,
      rotate: 3,
      stagger: 0.055,
      duration: 0.85,
      ease: 'power3.out',
      scrollTrigger: { trigger: el, start: 'top 92%', once: true },
    })
  }
  for (const el of document.querySelectorAll<HTMLElement>('[data-rise]')) {
    gsap.from(el, {
      opacity: 0,
      y: 34,
      duration: 0.85,
      ease: 'power3.out',
      scrollTrigger: { trigger: el, start: 'top 93%', once: true },
    })
  }
  for (const el of document.querySelectorAll<HTMLElement>('[data-wipe]')) {
    gsap.from(el, {
      clipPath: 'inset(0 0 0 100%)',
      duration: 1.1,
      ease: 'power3.inOut',
      scrollTrigger: { trigger: el, start: 'top 98%', once: true },
    })
  }
  for (const el of document.querySelectorAll<HTMLElement>('[data-depth]')) {
    gsap.fromTo(
      el,
      { yPercent: -6, scale: 1.13 },
      {
        yPercent: 6,
        scale: 1.15,
        ease: 'none',
        scrollTrigger: { trigger: el.parentElement, start: 'top bottom', end: 'bottom top', scrub: 0.3 },
      },
    )
  }
}

export function useChoreography(path: string, animated: boolean) {
  useLayoutEffect(() => {
    if (!animated) return
    let timer = 0
    let live = true
    const queueRefresh = () => {
      if (!live) return
      window.clearTimeout(timer)
      timer = window.setTimeout(() => ScrollTrigger.refresh(), 100)
    }
    const context = gsap.context(() => {
      if (path === '/') openingTitles()
      else gsap.from('#main', { opacity: 0.3, y: 24, duration: 0.65, ease: 'power3.out' })
      revealSections()
    })
    const pointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches ? bindPointer() : undefined
    const observer = new ResizeObserver(queueRefresh)
    observer.observe(document.body)
    document.fonts.ready.then(queueRefresh)
    return () => {
      live = false
      window.clearTimeout(timer)
      observer.disconnect()
      context.revert()
      pointer?.()
    }
  }, [path, animated])
}
