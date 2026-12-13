import { useLayoutEffect, useRef, useState } from 'react'
import { ArrowUpRight } from 'lucide-react'
import { sections } from './navigation'
import { SoundSwitch, type SoundProps } from './sound'
import { Action, Brand, number } from './ui'

function useHeader(path: string) {
  const [active, setActive] = useState('Home')
  useLayoutEffect(() => {
    const header = document.querySelector<HTMLElement>('.site-bar')!
    const bar = document.querySelector<HTMLElement>('.progress')!
    const root = document.documentElement
    let height = 1
    let positions: [string, number][] = []
    let last: string | undefined
    let frame = 0

    const update = () => {
      const y = window.scrollY
      header.classList.toggle('has-scrolled', y > 40 || path !== '/')
      bar.style.transform = `scaleX(${Math.max(0, Math.min(1, y / height))})`
      const section =
        path === '/'
          ? positions.find(([, top]) => y + innerHeight * 0.4 >= top)?.[0] || 'Home'
          : sections.find((s) => path.startsWith(`/${s.toLowerCase()}`)) ||
            (path.startsWith('/blog') ? 'Insights' : path === '/testimonials' ? 'Work' : '')
      if (section !== last) {
        setActive(section)
        last = section
      }
      frame = 0
    }
    const scroll = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }
    const measure = () => {
      height = Math.max(1, root.scrollHeight - innerHeight)
      positions = []
      for (const section of sections) {
        const element = document.getElementById(section.toLowerCase())
        if (element) positions.unshift([section, element.getBoundingClientRect().top + scrollY])
      }
      const results = document.getElementById('impact')
      if (results) {
        positions.push(['Work', results.getBoundingClientRect().top + scrollY])
        positions.sort((a, b) => b[1] - a[1])
      }
      scroll()
    }
    const observer = new ResizeObserver(measure)
    observer.observe(document.body)
    window.addEventListener('scroll', scroll, { passive: true })
    window.addEventListener('resize', measure)
    measure()
    return () => {
      window.removeEventListener('scroll', scroll)
      window.removeEventListener('resize', measure)
      observer.disconnect()
      cancelAnimationFrame(frame)
    }
  }, [path])
  return active
}

export function Header({ path, audio }: { path: string; audio: SoundProps }) {
  const active = useHeader(path)
  const menu = useRef<HTMLDialogElement>(null)
  const [opened, setOpened] = useState(false)

  useLayoutEffect(() => {
    const wide = window.matchMedia('(min-width: 1001px)')
    const close = () => menu.current?.close()
    wide.addEventListener('change', close)
    window.addEventListener('popstate', close)
    return () => {
      wide.removeEventListener('change', close)
      window.removeEventListener('popstate', close)
    }
  }, [])

  return (
    <>
      <header className="site-bar">
        <div className="site-inner">
          <Brand />
          <nav aria-label="Main" className="desktop-links">
            {sections.slice(0, -1).map((name) => (
              <a
                key={name}
                className="nav-item"
                href={`/#${name.toLowerCase()}`}
                aria-current={active === name ? 'location' : undefined}
              >
                {name}
              </a>
            ))}
          </nav>
          <div className="flex items-center justify-end gap-3">
            {audio.sound && <SoundSwitch {...audio} />}
            <Action className="nav-contact" href="/#contact" variant="line">
              Contact
            </Action>
            <button
              type="button"
              className="menu-button"
              aria-label="Open menu"
              aria-expanded={opened}
              aria-controls="mobile-nav"
              onClick={() => {
                menu.current?.showModal()
                setOpened(true)
              }}
            >
              <span />
              <span />
            </button>
          </div>
        </div>
        <div className="progress" aria-hidden />
      </header>
      <dialog
        id="mobile-nav"
        aria-label="Navigation"
        ref={menu}
        data-lenis-prevent
        onClose={() => setOpened(false)}
        onClick={(e) => {
          if (e.target instanceof Element && e.target.closest('a')) menu.current?.close()
        }}
      >
        <div className="site-inner">
          <Brand />
          <button
            className="menu-button close-menu"
            type="button"
            aria-label="Close menu"
            onClick={() => menu.current?.close()}
          >
            <span />
            <span />
          </button>
        </div>
        <nav aria-label="Mobile">
          {sections.map((name, i) => (
            <a
              key={name}
              href={`/#${name.toLowerCase()}`}
              aria-current={active === name ? 'location' : undefined}
              style={{ transitionDelay: `${i * 35 + 65}ms` }}
            >
              <span className="micro">{number(i + 1)}</span>
              {name}
              <ArrowUpRight aria-hidden />
            </a>
          ))}
        </nav>
        <div className="menu-foot flex justify-between items-center">
          <a href="mailto:hello@augencia.com">hello@augencia.com</a>
          <SoundSwitch {...audio} />
        </div>
      </dialog>
    </>
  )
}
