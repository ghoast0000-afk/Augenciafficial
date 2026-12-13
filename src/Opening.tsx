import { ArrowDown } from 'lucide-react'
import { SoundSwitch, type SoundProps } from './sound'
import { Action, Label, TextLink, Words } from './ui'
import { Environment } from './scene/Environment'

const headline = 'Growth engineered beyond limits.'
export const description =
  'We build intelligent digital ecosystems, immersive web experiences and AI-powered systems that move ambitious businesses forward.'

export function Opening({ audio, animated }: { audio: SoundProps; animated: boolean }) {
  return (
    <div className="opening">
      <Environment animated={animated} />
      <section id="home" className="hero" aria-label="Introduction" tabIndex={-1}>
        <div className="hero-copy">
          <Label>Digital Growth &amp; AI Engineering Agency</Label>
          <h1 aria-label={headline}>
            <span aria-hidden className="line-mask">
              <span className="line first-word">
                {'Growth'.split('').map((c, i) => (
                  <span key={i}>{c}</span>
                ))}
              </span>
            </span>{' '}
            <span aria-hidden className="line-mask">
              <span className="line">engineered</span>
            </span>{' '}
            <span aria-hidden className="line-mask">
              <span className="line chromatic">beyond limits.</span>
            </span>
          </h1>
          <p className="hero-description">{description}</p>
          <div className="hero-actions flex items-center">
            <Action href="/#contact">Start a Project</Action>
            <Action href="/#work" variant="line" direction="down">
              Explore Our Work
            </Action>
          </div>
        </div>
        <div className="hero-controls flex items-center justify-between">
          <a href="/#about" className="scroll-button micro">
            <span>
              <ArrowDown aria-hidden strokeWidth={1.5} size={17} />
            </span>
            Scroll to explore
          </a>
          <SoundSwitch {...audio} />
        </div>
      </section>
      <section id="about" className="philosophy shell" tabIndex={-1} aria-labelledby="philosophy-heading">
        <Label>Augencia Philosophy</Label>
        <h2 id="philosophy-heading" className="display" data-split>
          <span className="soft">
            <Words text="Most agencies deliver activity." />
          </span>{' '}
          <span>
            <Words text="We engineer growth." />
          </span>
        </h2>
        <div className="philosophy-note" data-rise>
          <p className="body-text">
            A campaign can bring people to your door. What happens next depends on the systems behind it. At
            Augencia, our designers, engineers and marketers build that entire journey together.
          </p>
          <TextLink href="/about/">About the studio</TextLink>
        </div>
      </section>
    </div>
  )
}
