import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import Lenis from 'lenis'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

export const sections = ['Home', 'About', 'Services', 'Work', 'Process', 'Insights', 'Contact']

let smooth: Lenis | undefined

export function scrollToY(y: number, instant = false, finished?: () => void) {
  if (smooth) {
    smooth.resize()
    smooth.scrollTo(y, {
      immediate: instant,
      duration: Math.min(1.45, 0.65 + Math.abs(y - window.scrollY) / 5000),
      easing: (n) => 1 - Math.pow(1 - n, 4),
      onComplete: finished,
    })
  } else {
    const animate = !instant && !document.documentElement.hasAttribute('data-still')
    window.scrollTo({ top: y, behavior: animate ? 'smooth' : 'instant' })
    finished?.()
  }
}

function toSection(hash: string, instant = false) {
  const target = document.getElementById(hash.slice(1) || 'home') ?? document.getElementById('main')
  if (!target) return
  const y = hash && hash !== '#home' ? target.getBoundingClientRect().top + scrollY : 0
  scrollToY(y, instant, () => target.focus({ preventScroll: true }))
}

export function useMotionPreference() {
  const [animated, setAnimated] = useState(
    () => typeof window === 'undefined' || !window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  )
  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)')
    const update = () => setAnimated(!query.matches)
    query.addEventListener('change', update)
    return () => query.removeEventListener('change', update)
  }, [])
  useLayoutEffect(() => {
    // Removing the pinned chapter changes document length. Keep the current
    // reading position if motion is switched from further down the page.
    const process = document.getElementById('process')
    const previousBottom = process?.getBoundingClientRect().bottom ?? Infinity
    const previousY = window.scrollY
    document.documentElement.toggleAttribute('data-still', !animated)
    if (process && previousBottom <= innerHeight) {
      const delta = process.getBoundingClientRect().bottom + scrollY - previousY - previousBottom
      if (delta) window.scrollTo({ top: previousY + delta, behavior: 'instant' })
    }
    const desktop = window.matchMedia('(hover: hover) and (pointer: fine)')
    if (!animated) return
    const tick = (time: number) => smooth?.raf(time * 1000)
    const update = () => {
      gsap.ticker.remove(tick)
      smooth?.destroy()
      smooth = undefined
      if (desktop.matches) {
        smooth = new Lenis({ lerp: 0.11, autoRaf: false })
        smooth.on('scroll', ScrollTrigger.update)
        gsap.ticker.lagSmoothing(0)
        gsap.ticker.add(tick)
      }
    }
    update()
    desktop.addEventListener('change', update)
    return () => {
      desktop.removeEventListener('change', update)
      gsap.ticker.remove(tick)
      gsap.ticker.lagSmoothing(500, 33)
      smooth?.destroy()
      smooth = undefined
    }
  }, [animated])
  return { animated, toggleMotion: () => setAnimated((on) => !on) }
}

const normalize = (path: string) => path.replace(/\/+$/, '') || '/'

export function useRoute(initialPath: string) {
  const [path, setPath] = useState(normalize(initialPath))
  const restore = useRef<number | undefined>(undefined)
  const previousPath = useRef(path)

  useLayoutEffect(() => {
    history.scrollRestoration = 'manual'
    const move = (back = false) => {
      const next = normalize(location.pathname)
      const savedY: number | undefined = back ? history.state?.y : undefined
      if (path !== next) {
        restore.current = savedY
        setPath(next)
      } else if (savedY !== undefined) {
        scrollToY(savedY, true)
      } else {
        toSection(location.hash)
      }
    }
    const onPop = () => move(true)
    const onClick = (event: MouseEvent) => {
      if (
        event.defaultPrevented ||
        event.button ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      )
        return
      const anchor = event.target instanceof Element && event.target.closest<HTMLAnchorElement>('a[href]')
      if (!anchor || anchor.target || anchor.hasAttribute('download') || anchor.origin !== location.origin)
        return
      if (!anchor.getAttribute('href')?.match(/^\/(?!\/)|^#/)) return
      event.preventDefault()
      const destination = new URL(anchor.getAttribute('href')!, location.href)
      if (location.href !== destination.href) {
        history.replaceState({ y: scrollY }, '', location.href)
        history.pushState({}, '', destination.href)
      }
      move()
    }
    document.addEventListener('click', onClick)
    window.addEventListener('popstate', onPop)
    if (restore.current !== undefined) {
      scrollToY(restore.current, true)
      restore.current = undefined
      document.getElementById('main')?.focus({ preventScroll: true })
    } else if (previousPath.current !== path || location.hash) {
      toSection(location.hash, true)
    }
    previousPath.current = path
    return () => {
      document.removeEventListener('click', onClick)
      window.removeEventListener('popstate', onPop)
    }
  }, [path])
  return path
}
