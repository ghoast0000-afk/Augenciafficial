import { useLayoutEffect } from 'react'
import articles from './content/articles.json'
import { services, projects } from './content/studio'

const base = 'https://augencia.com'
const titles: Record<string, [string, string]> = {
  '/': [
    'Augencia | Digital Growth & AI Engineering Agency',
    'Augencia builds intelligent digital ecosystems, immersive web experiences and AI-powered systems that move ambitious businesses forward.',
  ],
  '/about': [
    'About the studio',
    'Meet the founders and the Lahore studio behind Augencia, a digital growth and AI engineering agency serving teams in six regions.',
  ],
  '/services': [
    'Our services',
    'Explore our specialist services in AI agents, automation, search, digital engineering, performance marketing, branding and motion.',
  ],
  '/work': [
    'Selected work',
    'Selected projects in AI lead generation, conversational AI, brand strategy and web development.',
  ],
  '/process': [
    'Our delivery process',
    'From the first diagnostic workshop to launch and expansion, see how Augencia plans, builds and measures each engagement.',
  ],
  '/testimonials': [
    'Success stories',
    'Read client-approved results and first-hand accounts of our work in marketing, AI automation, design and development.',
  ],
  '/contact': [
    'Start a project',
    'Send a project brief or contact our Lahore studio by email, phone or WhatsApp. Get a diagnosis and an estimate within 48 working hours.',
  ],
  '/blog': [
    'Insights',
    'Research, teardowns and operating playbooks from the Augencia strategy, engineering and creative teams.',
  ],
  '/class': [
    'Augencia Class',
    'Live masterclasses in AI, search, performance marketing and workflow engineering for in-house teams.',
  ],
  '/privacy': [
    'Privacy policy',
    'How this website handles your contact details, project brief, browser preferences and links to other services.',
  ],
  '/terms': ['Terms of service', 'Terms of use for Augencia content, enquiries and published case studies.'],
}
for (const [id, service] of Object.entries(services)) titles[`/services/${id}`] = [service.title, service.intro]
for (const post of articles) titles[`/blog/${post.slug}`] = [post.title, post.intro]
for (const project of projects) titles[`/work/${project.slug}`] = [project.company, project.description]

export const publicPaths = Object.keys(titles)
export function pageMeta(path: string) {
  const [name, summary] = titles[path] ?? [
    'Page not found',
    'Return to Augencia or browse the service directory.',
  ]
  const title = path === '/' ? name : `${name} | Augencia`
  const description = summary.length > 165 ? summary.slice(0, 161).replace(/\s+\S*$/, '') + '...' : summary
  const url = `${base}${path === '/' ? '' : path}/`
  const type = path.startsWith('/blog/') ? 'article' : 'website'
  const work = projects.find((p) => path === `/work/${p.slug}`)
  const image = work ? `${base}/images/${work.image}.webp` : `${base}/brand/social.jpg`
  return { title, description, url, image, type }
}

export function useMetadata(path: string) {
  useLayoutEffect(() => {
    const data = pageMeta(path)
    document.title = data.title
    document.querySelector('link[rel=canonical]')?.setAttribute('href', data.url)
    document.querySelector('meta[name=description]')?.setAttribute('content', data.description)
    for (const [key, value] of Object.entries(data))
      document.querySelector(`meta[property="og:${key}"]`)?.setAttribute('content', value)
  }, [path])
}
