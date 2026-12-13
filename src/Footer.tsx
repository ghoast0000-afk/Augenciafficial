import { useLayoutEffect, useState } from 'react'
import { ArrowUp } from 'lucide-react'
import { contact } from './content/studio'
import { sections } from './navigation'
import { SoundSwitch, type SoundProps } from './sound'
import { Brand } from './ui'

type FooterProps = { audio: SoundProps; animated: boolean; toggleMotion: () => void; home: boolean }

const services = [
  ['ai', 'AI Automation'],
  ['web-dev', 'Web Development'],
  ['seo', 'SEO'],
  ['geo-optimization', 'GEO & AEO'],
  ['performance-marketing', 'Performance Marketing'],
  ['motion-graphics-video-editing', 'Motion & 3D'],
]

export function Footer({ audio, animated, toggleMotion, home }: FooterProps) {
  // Match the static document until the local motion preference is available.
  const [motion, setMotion] = useState(true)
  useLayoutEffect(() => setMotion(animated), [animated])
  return (
    <footer className="site-footer shell">
      <div className="footer-header">
        <Brand />
        <a href={home ? '/#home' : '#main'} className="round-control magnetic" aria-label="Back to top">
          <ArrowUp size={21} aria-hidden />
        </a>
      </div>
      <div className="footer-main">
        <div>
          <h2 className="micro">Studio</h2>
          <address>
            H-18, Phase 1, DHA
            <br />
            Lahore, Pakistan
          </address>
          <a className="under" href={`mailto:${contact.email}`}>
            {contact.email}
          </a>
          <a className="under" href={contact.tel}>
            {contact.phone}
          </a>
          <a className="under" href={contact.whatsapp} target="_blank" rel="noopener noreferrer">
            WhatsApp
          </a>
        </div>
        <nav aria-label="Footer">
          <h2 className="micro">Explore</h2>
          {sections.map((name) => (
            <a key={name} className="under" href={`/#${name.toLowerCase()}`}>
              {name}
            </a>
          ))}
        </nav>
        <nav aria-label="Popular services">
          <h2 className="micro">Services</h2>
          {services.map(([slug, name]) => (
            <a className="under" key={slug} href={`/services/${slug}/`}>
              {name}
            </a>
          ))}
          <a href="/services/" className="under">
            All services
          </a>
        </nav>
        <div>
          <h2 className="micro">Connect</h2>
          <a className="under" href={contact.linkedin} target="_blank" rel="noopener noreferrer">
            LinkedIn
          </a>
          <a className="under" href={contact.instagram} target="_blank" rel="noopener noreferrer">
            Instagram
          </a>
          <a className="under" href="/class/">
            Augencia Class
          </a>
          <a className="under" href="/testimonials/">
            Success stories
          </a>
        </div>
      </div>
      <div className="footer-base">
        <p>&copy; {new Date().getFullYear()} Augencia. All rights reserved.</p>
        <div className="flex gap-x-6">
          <a className="under" href="/privacy/">
            Privacy policy
          </a>
          <a className="under" href="/terms/">
            Terms of service
          </a>
        </div>
        <div className="flex items-center gap-7">
          <button
            className="micro"
            type="button"
            aria-label="Motion"
            aria-pressed={motion}
            onClick={toggleMotion}
          >
            Motion {motion ? 'on' : 'off'}
          </button>
          <SoundSwitch {...audio} />
        </div>
      </div>
    </footer>
  )
}
