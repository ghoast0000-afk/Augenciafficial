import { useLayoutEffect, useRef, useState, type PointerEvent } from 'react'
import { ArrowUpRight } from 'lucide-react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { exhibits, projects, stages } from './content/studio'
import { scrollToY } from './navigation'
import { Flux } from './scene/Flux'
import { Heading, Label, number, TextLink, Words } from './ui'
import './exhibition.css'

type MotionProps = { animated: boolean }

export function Capabilities({ animated }: MotionProps) {
  const [index, setIndex] = useState(0)
  const columns = useRef<HTMLDivElement>(null)
  const [slug, name, intro] = exhibits[index]
  useLayoutEffect(() => {
    if (!animated) return
    const rows = columns.current!.querySelectorAll<HTMLElement>('.capability')
    const ctx = gsap.context(() => {
      rows.forEach((row, i) => {
        ScrollTrigger.create({
          trigger: row,
          start: 'top 52%',
          end: 'bottom 52%',
          onEnter: () => setIndex(i),
          onEnterBack: () => setIndex(i),
        })
      })
      gsap.from(rows, {
        x: 55,
        opacity: 0,
        duration: 0.6,
        stagger: 0.04,
        ease: 'power3.out',
        scrollTrigger: { trigger: rows[0], start: 'top 92%', once: true },
      })
    })
    return () => ctx.revert()
  }, [animated])

  return (
    <section className="capabilities shell" id="services" tabIndex={-1} aria-label="Services">
      <div className="chapter-row">
        <div>
          <Label>Services</Label>
          <Heading>Our capabilities.</Heading>
        </div>
        <TextLink href="/services/">All services</TextLink>
      </div>
      <div className="exhibits" ref={columns}>
        <div className="exhibit-visual">
          <Flux index={index} animated={animated} />
          <div className="exhibit-copy" key={slug}>
            <p className="micro">
              {number(index + 1)} &nbsp; / &nbsp; {name}
            </p>
            <p>{intro}</p>
          </div>
        </div>
        <div className="capability-list">
          {exhibits.map(([id, title], i) => (
            <a
              href={`/services/${id}/`}
              className={`capability${i === index ? ' current' : ''}`}
              key={id}
              onPointerEnter={(e) => {
                if (e.pointerType === 'mouse') setIndex(i)
              }}
              onFocus={() => setIndex(i)}
            >
              <span className="micro">{number(i + 1)}</span>
              <h3>{title}</h3>
              <ArrowUpRight aria-hidden strokeWidth={1.4} />
            </a>
          ))}
        </div>
      </div>
    </section>
  )
}

export function ProjectArt({ project }: { project: (typeof projects)[number] }) {
  return (
    <picture>
      <source media="(max-width: 760px)" srcSet={`/images/${project.image}-sm.webp`} />
      <img
        loading="lazy"
        decoding="async"
        width="1774"
        height="887"
        src={`/images/${project.image}.webp`}
        alt={project.alt}
      />
    </picture>
  )
}

export function SelectedWork({ animated }: MotionProps) {
  const root = useRef<HTMLElement>(null)
  useLayoutEffect(() => {
    if (!animated) return
    const ctx = gsap.context(() => {
      const panels = root.current!.querySelectorAll<HTMLElement>('.project')
      panels.forEach((panel) => {
        gsap.from(panel.querySelector('.art-window'), {
          clipPath: 'inset(0 12% 24% 12%)',
          ease: 'none',
          scrollTrigger: { trigger: panel, start: 'top 98%', end: 'top 22%', scrub: 0.4 },
        })
        gsap.from(panel.querySelectorAll('.project-meta, .project-blurb, .project-link'), {
          x: -44,
          opacity: 0,
          duration: 0.75,
          stagger: 0.095,
          ease: 'power3.out',
          scrollTrigger: { trigger: panel, start: 'top 46%', once: true },
        })
        gsap.to(root.current, {
          backgroundColor: panel.dataset.hue,
          ease: 'none',
          scrollTrigger: { trigger: panel, start: 'top bottom', end: 'center center', scrub: true },
        })
      })
    }, root)
    return () => ctx.revert()
  }, [animated])

  const look = (event: PointerEvent<HTMLAnchorElement>) => {
    if (event.pointerType !== 'mouse' || !animated) return
    const el = event.currentTarget
    const rect = el.getBoundingClientRect()
    el.style.setProperty('--px', `${(event.clientX / rect.width - 0.5) * -3}%`)
    el.style.setProperty('--py', `${((event.clientY - rect.top) / rect.height - 0.5) * -4}%`)
    el.style.setProperty('--tilt', `${(event.clientX / rect.width - 0.5) * 2.6}deg`)
  }
  return (
    <section className="work" id="work" tabIndex={-1} aria-label="Selected work" ref={root}>
      <div className="chapter-row shell">
        <div>
          <Label>Portfolio</Label>
          <Heading>Selected work.</Heading>
        </div>
        <TextLink href="/testimonials/">All success stories</TextLink>
      </div>
      {projects.map((project, i) => (
        <a
          className={`project shell ${project.image}`}
          href={`/work/${project.slug}/`}
          key={project.slug}
          onPointerMove={look}
          data-hue={['#271912', '#092325', '#242032'][i]}
        >
          <div className="art-window">
            <div className="art-depth" data-depth>
              <ProjectArt project={project} />
            </div>
          </div>
          <div className="project-text">
            <div className="project-meta micro">
              {number(i + 1)} &nbsp; / &nbsp; {project.category}
            </div>
            <h3 className="display" data-split>
              <Words text={project.company} />
            </h3>
            <p className="project-blurb">{project.description}</p>
            <span className="project-link">
              View Project <ArrowUpRight aria-hidden strokeWidth={1.7} />
            </span>
          </div>
          <span className="project-caption micro">Concept visual</span>
        </a>
      ))}
    </section>
  )
}

export function Process({ animated }: MotionProps) {
  const root = useRef<HTMLElement>(null)
  const [index, setIndex] = useState(0)
  const range = useRef<ScrollTrigger | undefined>(undefined)
  useLayoutEffect(() => {
    if (!animated) return
    const el = root.current!
    const media = gsap.matchMedia()
    media.add('(min-height: 690px)', () => {
      let current = -1
      function showStage({ progress }: ScrollTrigger) {
        const selected = Math.round(progress * (stages.length - 1))
        if (selected !== current) {
          current = selected
          setIndex(selected)
        }
        el.style.setProperty('--progress', `${progress * 100}%`)
      }
      range.current = ScrollTrigger.create({
        trigger: el,
        start: 'top top',
        end: 'bottom bottom',
        onUpdate: showStage,
        onRefresh: showStage,
      })
      return () => {
        range.current = undefined
        el.style.removeProperty('--progress')
      }
    })
    return () => media.revert()
  }, [animated])
  function goToStage(i: number) {
    const trigger = range.current
    if (!trigger) {
      setIndex(i)
      return
    }
    scrollToY(trigger.start + ((trigger.end - trigger.start) * i) / (stages.length - 1))
  }
  return (
    <section className="process" ref={root} id="process" aria-label="Our approach" tabIndex={-1}>
      <div className="process-pin shell">
        <div className="process-main">
          <div className="process-title">
            <Label>Our approach</Label>
            <Heading>Strategy meets intelligent execution.</Heading>
          </div>
          <div className="process-visual" aria-hidden="true">
            <span className="stage-number" key={index}>
              {number(index + 1)}
            </span>
            <Flux index={index + 12} animated={animated} />
          </div>
          <div className="stage-copy" aria-live="polite" aria-atomic="true">
            <div key={index}>
              <h3>{stages[index][0]}</h3>
              <p className="body-text">{stages[index][1]}</p>
            </div>
          </div>
          <TextLink href="/process/">Our delivery process</TextLink>
        </div>
        <div className="stages" role="group" aria-label="Jump to process stage">
          <div className="stage-line" aria-hidden="true">
            <span style={{ width: `var(--progress, ${index * 25}%)` }} />
          </div>
          {stages.map(([title], i) => (
            <button
              type="button"
              key={title}
              aria-label={`${number(i + 1)} ${title}`}
              aria-pressed={i === index}
              className={i <= index ? 'reached' : ''}
              onClick={() => goToStage(i)}
            >
              <i />
              <span className="micro">{number(i + 1)}</span>
              <span>{title}</span>
            </button>
          ))}
        </div>
      </div>
    </section>
  )
}
