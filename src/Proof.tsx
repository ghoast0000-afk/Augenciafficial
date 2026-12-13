import { useLayoutEffect, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react'
import gsap from 'gsap'
import { faqs, formatChange, outcomes, projects } from './content/studio'
import articles from './content/articles.json'
import { Accordion, Heading, Label, TextLink, number } from './ui'
import './proof.css'

function Measure({ label, size, value }: { label: string; size: number; value: number }) {
  return (
    <div className="measure">
      <div className="flex items-center justify-between">
        <span>{label}</span>
        <span>{value}</span>
      </div>
      <div className="meter" aria-hidden>
        <div style={{ width: `${size * 100}%` }}>
          <i />
        </div>
      </div>
    </div>
  )
}

export function Impact({ animated }: { animated: boolean }) {
  const [active, setActive] = useState(0)
  const root = useRef<HTMLElement>(null)
  const { change, metric, company, slug } = projects[active]
  const after = 100 + change
  const max = Math.max(100, after)

  useLayoutEffect(() => {
    if (!animated) return
    const section = root.current!
    const counter = section.querySelector<HTMLElement>('.result-number')!
    const value = { n: 0 }
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ scrollTrigger: { trigger: counter, start: 'top 93%', once: true } })
      tl.fromTo('.meter i', { scaleX: 0 }, { scaleX: 1, duration: 1, stagger: 0.13, ease: 'power3.inOut' }).to(
        value,
        {
          n: change,
          duration: 1.16,
          ease: 'power3.out',
          onUpdate: () => {
            counter.textContent = formatChange(value.n)
          },
        },
        0,
      )
    }, root)
    return () => {
      ctx.revert()
      counter.textContent = formatChange(change)
    }
  }, [animated, change])

  return (
    <section className="impact shell" id="impact" aria-label="Impact and performance" ref={root}>
      <div className="chapter-row">
        <div>
          <Label>Performance</Label>
          <Heading>Measured impact.</Heading>
        </div>
        <TextLink href="/testimonials/">All success stories</TextLink>
      </div>
      <div className="metric-selector" role="group" aria-label="Choose a client's results">
        {projects.map((project, i) => (
          <button type="button" key={project.slug} aria-pressed={i === active} onClick={() => setActive(i)}>
            {project.company}
          </button>
        ))}
      </div>
      <div className="chart" key={slug} aria-live="polite" aria-atomic="true">
        <div>
          <span className="sr-only">
            {company}, {metric}: {formatChange(change)}
          </span>
          <div className="result-number chromatic" aria-hidden>
            {formatChange(change)}
          </div>
          <h3 aria-hidden>{metric}</h3>
        </div>
        <div className="graph">
          <Measure label="Before" size={100 / max} value={100} />
          <Measure label="After" size={after / max} value={after} />
          <p>Relative change in {metric.toLowerCase()}, indexed to a starting value of 100.</p>
          <TextLink href={`/work/${slug}/`}>View project</TextLink>
        </div>
      </div>
    </section>
  )
}

export function Attribution({ person }: { person: (typeof outcomes)[number] }) {
  return (
    <div className="attribution">
      <strong>{person.name}</strong>
      <span>
        {person.role}, {person.company}
      </span>
    </div>
  )
}

export function Testimonials({ animated }: { animated: boolean }) {
  const [quote, setQuote] = useState(0)
  const region = useRef<HTMLElement>(null)
  const touch = useRef([0, 0])
  const change = (dir: number) => setQuote((pos) => (pos + outcomes.length + dir) % outcomes.length)
  useLayoutEffect(() => {
    if (!animated) return
    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.sound-light',
        { xPercent: -8, rotate: -5 },
        {
          xPercent: 6,
          yPercent: -14,
          rotate: 12,
          ease: 'none',
          scrollTrigger: { trigger: region.current, start: 'top bottom', end: 'bottom top', scrub: 0.5 },
        },
      )
      gsap.from('.quote-text', {
        y: 52,
        scale: 0.94,
        opacity: 0,
        duration: 0.96,
        ease: 'power3.out',
        scrollTrigger: { trigger: region.current, start: 'top 62%', once: true },
      })
    }, region)
    return () => ctx.revert()
  }, [animated])
  return (
    <section
      id="testimonials"
      ref={region}
      tabIndex={-1}
      aria-label="Client testimonials"
      className="testimonials shell"
      onTouchStart={(e) => {
        touch.current = [e.touches[0].clientX, e.touches[0].clientY]
      }}
      onTouchEnd={(e) => {
        const dx = e.changedTouches[0].clientX - touch.current[0]
        const dy = e.changedTouches[0].clientY - touch.current[1]
        if (Math.abs(dx) > Math.max(Math.abs(dy) * 1.4, 55)) change(dx < 0 ? 1 : -1)
      }}
    >
      <div aria-hidden className="sound-light">
        <img src="/images/motion-card.webp" alt="" width="1672" height="941" loading="lazy" />
      </div>
      <Label>Client voices</Label>
      <div className="quote-text" aria-live="polite" aria-atomic="true">
        {outcomes.map((person, i) => (
          <figure key={person.name} aria-hidden={i !== quote}>
            <blockquote>&ldquo;{person.quote}&rdquo;</blockquote>
            <figcaption>
              <Attribution person={person} />
            </figcaption>
          </figure>
        ))}
      </div>
      <div className="quote-nav flex items-center gap-5">
        <button
          type="button"
          className="round-control magnetic"
          aria-label="Previous testimonial"
          onClick={() => change(-1)}
        >
          <ArrowLeft aria-hidden size={21} strokeWidth={1.5} />
        </button>
        <span className="micro">
          {number(quote + 1)} / {number(outcomes.length)}
        </span>
        <button
          type="button"
          className="round-control magnetic"
          aria-label="Next testimonial"
          onClick={() => change(1)}
        >
          <ArrowRight aria-hidden size={21} strokeWidth={1.5} />
        </button>
      </div>
    </section>
  )
}

export function ArticleList({ posts }: { posts: typeof articles }) {
  return (
    <div className="article-list rule-list">
      {posts.map((post) => (
        <a className="article-link" href={`/blog/${post.slug}/`} key={post.slug}>
          <span className="micro">{post.category}</span>
          <h3>{post.title}</h3>
          <span className="duration micro">{post.byline.split(' / ')[1]}</span>
          <ArrowUpRight aria-hidden strokeWidth={1.4} />
        </a>
      ))}
    </div>
  )
}

export function Insights() {
  return (
    <section id="insights" tabIndex={-1} aria-label="Insights" className="insights shell">
      <div className="chapter-row">
        <div>
          <Label>Studio journal</Label>
          <Heading>Insights.</Heading>
        </div>
        <TextLink href="/blog/">All insights</TextLink>
      </div>
      <div data-rise>
        <ArticleList posts={[articles[0], articles[2], articles[4]]} />
      </div>
    </section>
  )
}

export function Questions() {
  return (
    <section className="faqs shell" aria-label="Frequently asked questions">
      <div>
        <Label>FAQ</Label>
        <Heading>Working with Augencia.</Heading>
      </div>
      <div data-rise>
        <Accordion items={faqs} />
      </div>
    </section>
  )
}
