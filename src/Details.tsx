import { useState, type ReactNode } from 'react'
import { ArrowLeft, ArrowUpRight, ChevronDown } from 'lucide-react'
import { contact, exhibits, formatChange, outcomes, projects, services, type Service } from './content/studio'
import articles from './content/articles.json'
import notes from './content/notes.json'
import { Accordion, Action, Heading, Label, number, TextLink, Words } from './ui'
import { ArticleList, Attribution } from './Proof'
import { ProjectArt } from './Exhibition'
import { Flux } from './scene/Flux'
import { Contact } from './Contact'
import './details.css'

function PageTitle({
  label,
  title,
  children,
  back,
}: {
  label: string
  title: string
  children?: ReactNode
  back?: [string, string]
}) {
  return (
    <div className="page-heading">
      {back && (
        <a className="back" href={back[0]}>
          <ArrowLeft aria-hidden size={17} />
          {back[1]}
        </a>
      )}
      <Label>{label}</Label>
      <h1 className="display" data-split>
        <Words text={title} />
      </h1>
      {children}
    </div>
  )
}

function Endnote() {
  return (
    <div className="endnote" data-rise>
      <p>Let&rsquo;s engineer what&rsquo;s next.</p>
      <Action href="/contact/">Start a Project</Action>
    </div>
  )
}

function Background({ title, entries }: { title: string; entries: string[][] }) {
  return (
    <section className="detail-block" data-rise>
      <h2>{title}</h2>
      <div className="rule-list">
        {entries.map(([term, description, subtitle]) => (
          <div className="scope" key={term}>
            {subtitle && <span className="micro">{subtitle}</span>}
            <h3>{term}</h3>
            <p className="body-text">{description}</p>
          </div>
        ))}
      </div>
    </section>
  )
}

function DirectoryFilter({
  all,
  items,
  value,
  set,
}: {
  all: string
  items: string[]
  value: string
  set: (item: string) => void
}) {
  return (
    <label className="directory-filter">
      <span>Filter by</span>
      <select aria-label={`Filter ${all.toLowerCase()}`} value={value} onChange={(e) => set(e.target.value)}>
        <option value="">{all}</option>
        {Array.from(new Set(items)).map((item) => (
          <option key={item}>{item}</option>
        ))}
      </select>
      <ChevronDown size={17} aria-hidden />
    </label>
  )
}

function ServiceLinks({ slugs }: { slugs: string[] }) {
  return (
    <div className="service-directory rule-list">
      {slugs.map((key) => (
        <a href={`/services/${key}/`} key={key}>
          <span className="micro">{services[key].group}</span>
          <span>{services[key].title}</span>
          <ArrowUpRight aria-hidden strokeWidth={1.4} />
        </a>
      ))}
    </div>
  )
}

function ServiceDirectory() {
  const [group, setGroup] = useState('')
  return (
    <>
      <PageTitle label="Capabilities" title="Our services." back={['/#services', 'Service gallery']} />
      <DirectoryFilter
        all="All disciplines"
        items={Object.values(services).map((item) => item.group)}
        value={group}
        set={setGroup}
      />
      <ServiceLinks slugs={Object.keys(services).filter((key) => !group || services[key].group === group)} />
    </>
  )
}

function ServicePage({ service, slug, animated }: { service: Service; slug: string; animated: boolean }) {
  const index = exhibits.findIndex(([id]) => id === slug)
  const interest = index === -1 ? service.title : exhibits[index][1]
  return (
    <>
      <div className="service-top">
        <PageTitle label={service.group} title={service.title} back={['/services/', 'All services']}>
          <p className="body-text">{service.intro}</p>
          <Action href={`/contact/?service=${encodeURIComponent(interest)}`}>Start a Project</Action>
        </PageTitle>
        <div className="service-art">
          <Flux index={index === -1 ? Object.keys(services).indexOf(slug) % 12 : index} animated={animated} />
        </div>
      </div>
      <Background title="What you get" entries={service.scope} />
      <section className="detail-block" data-rise>
        <h2>How we build</h2>
        <Accordion items={service.process} />
      </section>
      <section className="detail-block" data-rise>
        <h2>Common questions</h2>
        <Accordion items={service.faq} />
      </section>
      <section className="more-reading" data-rise>
        <h2>Related services</h2>
        <ServiceLinks slugs={service.related} />
      </section>
    </>
  )
}

function Journal() {
  const [category, setCategory] = useState('')
  return (
    <>
      <PageTitle label="Studio journal" title="Insights." back={['/#insights', 'Back to Augencia']}>
        <p className="body-text">
          Research, teardowns and operating playbooks from our strategy and engineering teams.
        </p>
      </PageTitle>
      <DirectoryFilter
        all="All topics"
        items={articles.map((item) => item.category)}
        value={category}
        set={setCategory}
      />
      <h2 className="sr-only">{category || 'All articles'}</h2>
      <ArticleList posts={articles.filter((post) => !category || post.category === category)} />
    </>
  )
}

function Article({ post }: { post: (typeof articles)[number] }) {
  return (
    <>
      <article>
        <PageTitle label={post.category} title={post.title} back={['/blog/', 'All insights']}>
          <p className="body-text">{post.intro}</p>
          <p className="byline">{post.byline}</p>
        </PageTitle>
        <div className="prose">
          <h2>Key takeaways</h2>
          <ul>
            {post.blocks.slice(0, 5).map(([, text], i) => (
              <li key={i}>{text}</li>
            ))}
          </ul>
          {post.blocks.slice(5).map(([kind, text], i) =>
            kind === 'h2' ? (
              <h2 key={i}>{text}</h2>
            ) : kind === 'li' ? (
              <p className="indent" key={i}>
                {text}
              </p>
            ) : (
              <p key={i}>{text}</p>
            ),
          )}
          <details className="field-notes">
            <summary>Studio delivery notes</summary>
            {notes.map(([, text], i) => (
              <p key={i}>{text}</p>
            ))}
          </details>
        </div>
      </article>
      <section className="more-reading">
        <h2>Further reading</h2>
        <ArticleList posts={articles.filter((p) => p !== post).slice(0, 2)} />
      </section>
    </>
  )
}

function ProjectPage({ project }: { project: (typeof projects)[number] }) {
  const next = projects[(projects.indexOf(project) + 1) % projects.length]
  return (
    <>
      <PageTitle title={project.company} label={project.category} back={['/#work', 'Selected work']}>
        <p className="body-text">{project.description}</p>
      </PageTitle>
      <figure className="detail-picture">
        <div>
          <div data-depth>
            <ProjectArt project={project} />
          </div>
        </div>
        <figcaption>Concept visual for this project. Not client artwork.</figcaption>
      </figure>
      <section className="detail-block">
        <h2>The project</h2>
        <p className="body-text">{project.story}</p>
      </section>
      <section className="detail-block" data-rise>
        <h2>Client impact</h2>
        <div>
          <p className="detail-metric chromatic">{formatChange(project.change)}</p>
          <h3>{project.metric}</h3>
          <p className="body-text">{project.result}</p>
        </div>
      </section>
      <figure className="account" data-rise>
        <blockquote>&ldquo;{project.quote}&rdquo;</blockquote>
        <figcaption>
          <Attribution person={project} />
        </figcaption>
      </figure>
      <section className="more-reading">
        <h2>Services</h2>
        <ServiceLinks slugs={project.scope} />
      </section>
      <TextLink href={`/work/${next.slug}/`}>Next project: {next.company}</TextLink>
    </>
  )
}

function Stories() {
  return (
    <>
      <PageTitle title="Success stories." label="Verified performance" back={['/#work', 'Selected work']}>
        <p className="body-text">
          Results from client-approved performance reports, in the words of the people we worked with.
        </p>
      </PageTitle>
      {outcomes.map((outcome, i) => (
        <section className="detail-block story" key={outcome.company} data-rise>
          <div>
            <h2>{outcome.company}</h2>
            <div className="detail-metric chromatic">{formatChange(outcome.change, outcome.multiplier)}</div>
            <p>{outcome.metric}</p>
          </div>
          <figure>
            <blockquote>&ldquo;{outcome.quote}&rdquo;</blockquote>
            <figcaption>
              <Attribution person={outcome} />
            </figcaption>
            {i < projects.length && <TextLink href={`/work/${projects[i].slug}/`}>View project</TextLink>}
          </figure>
        </section>
      ))}
    </>
  )
}

function Studio() {
  return (
    <>
      <PageTitle
        label="About Augencia"
        title="One studio for growth, design and engineering."
        back={['/#about', 'Our philosophy']}
      >
        <p className="body-text">
          Augencia began in 2024 as a two-person performance team. We kept seeing good campaigns lose customers
          to broken operations. So we built a studio that could fix both.
        </p>
      </PageTitle>
      <section className="detail-block">
        <h2>Our team</h2>
        <p className="body-text">
          Today, 28 specialists in strategy, AI, engineering, media, brand and motion work together from our
          headquarters in Lahore. Our clients are based in the UK, US, Canada, Europe, the Middle East and
          Pakistan.
        </p>
      </section>
      <div className="founders">
        {[
          [
            'Syed Asad Ali',
            'CEO & Co-founder',
            'syed-asad-ali',
            '766477402',
            'Asad leads strategy, partnerships and the growth practice across six regions.',
          ],
          [
            'Tanzeel Azeem',
            'Co-CEO & Partner',
            'tanzeel-azeem',
            '641389416',
            'Tanzeel leads product, motion and engineering, from the first prototype to client handover.',
          ],
        ].map(([name, role, image, linkedin, bio]) => (
          <article key={name}>
            <div data-wipe>
              <img
                loading="lazy"
                width="800"
                height="800"
                src={`/images/${image}.webp`}
                alt={`Portrait of ${name}`}
              />
            </div>
            <p className="micro">{role}</p>
            <h2>{name}</h2>
            <p className="body-text">{bio}</p>
            <TextLink href={`https://www.linkedin.com/in/${image}-${linkedin}`}>LinkedIn</TextLink>
          </article>
        ))}
      </div>
      <section className="detail-block">
        <h2>Our studio</h2>
        <div className="body-text">
          <p>{contact.address}</p>
          <p>Monday to Friday, 09:00 to 18:00 PKT</p>
          <TextLink href="/class/">Augencia Class</TextLink>
        </div>
      </section>
    </>
  )
}

function Method() {
  return (
    <>
      <PageTitle title="From diagnosis to scale." label="Delivery process" back={['/#process', 'Our approach']}>
        <p className="body-text">
          Your senior lead coordinates six delivery phases. You receive weekly written reporting and retain
          ownership of the code, data, accounts and documentation.
        </p>
      </PageTitle>
      <Background
        title="Delivery phases"
        entries={[
          [
            'Diagnose',
            'Workshops and a funnel, tools and spend audit. We quantify lost opportunities and rank them by value.',
            '01 / Week 1',
          ],
          [
            'Architect',
            'Agree the positioning, system design, automation plan, measurement model and commercial forecast.',
            '02 / Week 2',
          ],
          [
            'Build',
            'Design, engineering and automation sprints run in parallel, with weekly demos and testing on staging.',
            '03 / Weeks 3 to 6',
          ],
          [
            'Launch',
            'A controlled rollout with monitoring, rollback planning, tracking validation and training.',
            '04 / Week 7',
          ],
          [
            'Optimize',
            'Review contribution margin, prioritize experiments and refresh creative each week.',
            '05 / Ongoing',
          ],
          [
            'Scale',
            'Expand into new markets, channels and workflows once unit economics are proven.',
            '06 / Quarterly',
          ],
        ]}
      />
    </>
  )
}

function Classes() {
  return (
    <>
      <PageTitle label="Team training" title="Augencia Class." back={['/#about', 'About the studio']}>
        <p className="body-text">
          Train your marketing, revenue or engineering team on the systems we build. Learn live in a small
          cohort or arrange a private programme in English or Portuguese, remotely or at your office.
        </p>
        <Action href="/contact/?service=Augencia%20Class">Request the syllabus</Action>
      </PageTitle>
      <Background
        title="Programmes"
        entries={[
          [
            'AI Automation for Marketing Teams',
            'Build three production workflows, write an internal usage policy and ship a qualification agent.',
            'Foundation / 6 sessions / 9 hours',
          ],
          [
            'GEO & AEO Certification',
            'Build a prompt panel, structure entity data and measure your presence in AI answers.',
            'Advanced / 4 sessions / 8 hours',
          ],
          [
            'Performance Media Intensive',
            'Rebuild a live ad account, design a lift test and prepare a dashboard for leadership.',
            'Practitioner / 5 sessions / 10 hours',
          ],
          [
            'n8n & Workflow Engineering',
            'Deploy a self-hosted environment, build a custom node and monitor workflows in production.',
            'Engineering / 6 sessions / 12 hours',
          ],
        ]}
      />
    </>
  )
}

function Policies({ privacy }: { privacy: boolean }) {
  return (
    <>
      <PageTitle
        label="Augencia"
        title={privacy ? 'Privacy policy' : 'Terms of service'}
        back={['/', 'Home']}
      />
      <div className="prose">
        {privacy ? (
          <>
            <h2>Enquiries</h2>
            <p>
              We use the name, email, company, interests, budget and message you submit to evaluate your brief,
              provide an estimate and reply. Please do not send passwords, account credentials or sensitive
              personal information.
            </p>
            <p>
              Website submissions are processed through our hosting provider, Netlify, where form handling is
              enabled. If you choose email or WhatsApp, your brief is passed to your chosen app. Its privacy
              terms apply. You control whether to send the message there.
            </p>
            <h2>Browsing</h2>
            <p>
              This site loads its visual assets and fonts directly and does not set advertising or analytics
              cookies. Motion and sound controls operate in your browser. Our hosting provider may process
              technical information such as IP addresses and access logs to deliver and secure the site.
            </p>
            <h2>Questions and requests</h2>
            <p>
              To ask about the information you provided, request a correction or request deletion, email{' '}
              <a href={`mailto:${contact.email}`}>{contact.email}</a>.
            </p>
          </>
        ) : (
          <>
            <h2>Using the website</h2>
            <p>
              The information here describes our services. You may use it to evaluate working with Augencia.
              Please respect the rights of Augencia, our clients and the other owners of the text, names and
              artwork featured here.
            </p>
            <h2>Projects and estimates</h2>
            <p>
              An enquiry does not start a paid engagement. Services, deliverables, timelines, fees and ownership
              for any project are covered by the written agreement for that project.
            </p>
            <h2>Published results</h2>
            <p>
              Outcomes refer to the named engagements, not a promise of future performance. Concept visuals
              illustrate project themes and are not representations of client assets.
            </p>
            <h2>External services</h2>
            <p>
              Linked websites and communications platforms are governed by their own terms. Please direct
              questions about this website to <a href={`mailto:${contact.email}`}>{contact.email}</a>.
            </p>
          </>
        )}
      </div>
    </>
  )
}

function Page({ path, animated }: { path: string; animated: boolean }) {
  const slug = path.slice(path.lastIndexOf('/') + 1)
  const service = Object.prototype.hasOwnProperty.call(services, slug) && services[slug]
  if (service && path === `/services/${slug}`)
    return <ServicePage slug={slug} service={service} animated={animated} />
  const article = articles.find((post) => path === `/blog/${post.slug}`)
  if (article) return <Article post={article} />
  const project = projects.find((p) => path === `/work/${p.slug}`)
  if (project) return <ProjectPage project={project} />
  switch (path) {
    case '/work':
      return (
        <>
          <PageTitle title="Selected work." label="Portfolio" />
          <div className="service-directory rule-list">
            {projects.map((p, i) => (
              <a href={`/work/${p.slug}/`} key={p.slug}>
                <span className="micro">{number(i + 1)}</span>
                <span>{p.company}</span>
                <ArrowUpRight aria-hidden />
              </a>
            ))}
          </div>
        </>
      )
    case '/services':
      return <ServiceDirectory />
    case '/about':
      return <Studio />
    case '/testimonials':
      return <Stories />
    case '/blog':
      return <Journal />
    case '/process':
      return <Method />
    case '/class':
      return <Classes />
    case '/privacy':
    case '/terms':
      return <Policies privacy={path === '/privacy'} />
    default:
      return (
        <PageTitle title="Page not found." label="404" back={['/', 'Back to Augencia']}>
          <Action href="/services/">Browse services</Action>
        </PageTitle>
      )
  }
}

export function Details({ path, animated }: { path: string; animated: boolean }) {
  if (path === '/contact') {
    return (
      <>
        <Contact animated={animated} standalone />
        <section className="contact-location shell">
          <Heading>Global headquarters.</Heading>
          <p>{contact.address}</p>
          <p>Monday to Friday, 09:00 to 18:00 PKT</p>
          <TextLink href={contact.tel}>{contact.phone}</TextLink>
          <TextLink
            href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(contact.address)}`}
          >
            Map
          </TextLink>
        </section>
      </>
    )
  }
  return (
    <div className="detail shell">
      <Page path={path} animated={animated} />
      <Endnote />
    </div>
  )
}
