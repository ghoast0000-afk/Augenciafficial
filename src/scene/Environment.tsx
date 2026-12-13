import { useLayoutEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import './scene.css'

gsap.registerPlugin(ScrollTrigger)

export type View = { x: number; y: number; time: number; travel: number }
export type Painter = { draw: (view: View) => void; destroy: () => void }

function runStage(element: HTMLDivElement, closing: boolean) {
  const rig = element.querySelector<HTMLElement>('.rig')!
  const glint = element.querySelector<HTMLElement>('.glint')!
  const vapor = element.querySelector<HTMLElement>('.vapor')!
  const image = element.querySelector('img')!
  const mobile = window.matchMedia('(max-width: 760px), (pointer: coarse)')
  const lite = mobile.matches || (navigator.hardwareConcurrency || 6) < 3
  const view: View = { x: 0, y: 0, time: closing ? 4 : 0, travel: 0 }
  const target = { x: 0, y: 0 }
  let prism: Painter | undefined
  let dust: Painter | undefined
  let destroyed = false
  let active = false
  let last = 0
  let interval = lite ? 1000 / 31 : 1000 / 61
  let slowFrames = 0

  const play = () => {
    const now = performance.now()
    if (now - last < interval) return
    const step = Math.min(60, now - last)
    last = now
    view.time += step * 0.001
    const ease = 1 - Math.exp(-step / 270)
    view.x += (target.x - view.x) * ease
    view.y += (target.y - view.y) * ease
    const { time: t, x, y, travel } = view
    const float = Math.sin(t * 0.88) * 1.07
    const rotation = Math.sin(t * 0.47 + 0.2) * 1.7
    rig.style.transform = `translate3d(${x * 1.6}%,${float + y * 1.3}%,0) rotate(${rotation}deg)`
    if (!prism) {
      image.style.transform = `perspective(900px) rotateY(${x * 12 + Math.sin(t * 0.61) * 5 - travel * 30}deg) rotateX(${-y * 10 + 3 * Math.sin(t * 0.45)}deg)`
    }
    glint.style.transform = `translate3d(${x * 20 - 7}%,${y * 18}%,0) scale(${1 + 0.15 * Math.sin(t * 0.75)})`
    vapor.style.transform = `translate3d(${-x * 2}%,${-y * 2}%,0) rotate(${Math.cos(t * 0.19) * 6}deg) scale(${1.1 + 0.08 * Math.sin(t * 0.45)})`
    dust?.draw(view)
    prism?.draw(view)
    if (step > 48 && interval < 34) {
      if (++slowFrames > 28) interval = 1000 / 25
    } else slowFrames = Math.max(0, slowFrames - 1)
  }
  const pointer = (e: PointerEvent) => {
    target.x = (e.clientX / innerWidth) * 2 - 1
    target.y = (e.clientY / innerHeight) * 2 - 1
  }
  const clock = () => {
    gsap.ticker.remove(play)
    window.removeEventListener('pointermove', pointer)
    if (active && !document.hidden && !destroyed) {
      last = performance.now() - interval
      gsap.ticker.add(play)
      if (!mobile.matches) window.addEventListener('pointermove', pointer, { passive: true })
    }
  }
  const observer = new IntersectionObserver(([entry]) => {
    active = entry.isIntersecting
    clock()
  })
  observer.observe(element)
  document.addEventListener('visibilitychange', clock)

  const ctx = gsap.context(() => {
    const timeline = gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: closing
        ? { trigger: element.parentElement, start: 'top bottom', end: 'bottom top', scrub: 0.4 }
        : { trigger: element.parentElement, start: 'top top', end: 'bottom bottom', scrub: 0.38 },
    })
    if (closing) {
      timeline
        .to(view, { travel: 0.62, duration: 1 }, 0)
        .fromTo('.focus', { rotate: -38, yPercent: -36 }, { rotate: 8, yPercent: -60, duration: 1 }, 0)
    } else {
      timeline
        .to(view, { travel: 1, duration: 1 }, 0)
        .to('.focus', { rotate: 18, yPercent: -53, xPercent: -39, scale: 1.31, duration: 0.52 }, 0)
        .to('.focus', { rotate: 47, xPercent: -17, yPercent: -47, scale: 1.62, duration: 0.48 }, 0.52)
        .to('.focus', { opacity: 0.12, duration: 0.58 }, 0.22)
        .to('.terrain', { yPercent: 26, opacity: 0, duration: 0.73 }, 0)
        .to('.sky', { yPercent: -58, scale: 1.37, opacity: 0.33, duration: 1 }, 0)
        .to('.field', { yPercent: -8, scale: 1.16, duration: 1 }, 0)
      gsap.from('.focus-arrival', { scale: 0.87, rotate: -7, duration: 1.6, ease: 'power3.out' })
    }
  }, element)

  import('./particles')
    .then(({ particles }) => {
      if (!destroyed) dust = particles(element.querySelector<HTMLCanvasElement>('.field')!, lite)
    })
    .catch(() => {
      /* The sky plate is the offline particle fallback. */
    })
  if (!lite) {
    Promise.all([import('./prism'), image.decode()])
      .then(([{ mountPrism }]) => {
        if (destroyed) return
        prism = mountPrism(element.querySelector<HTMLCanvasElement>('.mesh')!, image)
        if (!prism) return
        prism.draw(view)
        element.classList.add('lit')
      })
      .catch(() => element.classList.remove('lit'))
  }
  return () => {
    destroyed = true
    clock()
    document.removeEventListener('visibilitychange', clock)
    observer.disconnect()
    ctx.revert()
    prism?.destroy()
    dust?.destroy()
    element.classList.remove('lit')
    for (const item of [image, rig, glint, vapor]) item.style.removeProperty('transform')
  }
}

export function Environment({ animated, closing = false }: { animated: boolean; closing?: boolean }) {
  const stage = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    const el = stage.current
    if (!animated || !el) return
    if (!closing) return runStage(el, false)
    let dispose: ReturnType<typeof runStage> | undefined
    const prewarm = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        prewarm.disconnect()
        dispose = runStage(el, true)
      },
      { rootMargin: '300px' },
    )
    prewarm.observe(el)
    return () => {
      prewarm.disconnect()
      dispose?.()
    }
  }, [animated, closing])
  return (
    <div ref={stage} aria-hidden="true" className={`environment${closing ? ' closing-scene' : ''}`}>
      <div className="terrain" />
      <div className="sky">
        <div className="vapor" />
        <div className="glint" />
      </div>
      <canvas className="field" />
      <div className="focus">
        <div className="focus-arrival">
          <div className="rig">
            <picture>
              <source media="(max-width:760px)" srcSet="/images/prism-sm.webp" />
              <img
                width="1254"
                height="1254"
                src="/images/prism.webp"
                alt=""
                fetchPriority={closing ? 'low' : 'high'}
                loading={closing ? 'lazy' : 'eager'}
              />
            </picture>
            <canvas className="mesh" />
            <div className="spark spark-one" />
            <div className="spark spark-two" />
          </div>
        </div>
      </div>
    </div>
  )
}
