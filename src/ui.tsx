import { Fragment, useState, type ReactNode } from 'react'
import { ArrowDownRight, ArrowRight, ArrowUpRight, Plus } from 'lucide-react'
import { cn } from './utils/cn'

export const number = (n: number) => String(n).padStart(2, '0')

export function Brand() {
  return (
    <a href="/#home" className="brand" aria-label="Augencia home">
      <img src="/brand/augencia-logo.png" width="760" height="171" alt="Augencia" />
    </a>
  )
}

type ActionProps = {
  href: string
  children: ReactNode
  variant?: 'solid' | 'line' | 'white'
  direction?: 'up' | 'down' | 'right'
  className?: string
}

export function Action({ href, children, variant = 'solid', direction = 'up', className }: ActionProps) {
  const Icon = direction === 'down' ? ArrowDownRight : direction === 'right' ? ArrowRight : ArrowUpRight
  return (
    <a className={cn('action magnetic', `action-${variant}`, className)} href={href}>
      <span>{children}</span>
      <Icon aria-hidden size={20} strokeWidth={1.8} />
    </a>
  )
}

export function TextLink({ children, href, className }: Pick<ActionProps, 'children' | 'href' | 'className'>) {
  return (
    <a href={href} className={cn('text-link', className)}>
      <span>{children}</span>
      <ArrowUpRight aria-hidden size={19} strokeWidth={1.7} />
    </a>
  )
}

export function Label({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <p className={cn('eyebrow micro', className)}>
      <i aria-hidden="true" />
      {children}
    </p>
  )
}

export function Words({ text }: { text: string }) {
  return text.split(' ').map((word, i) => (
    <Fragment key={i}>
      {i > 0 ? ' ' : null}
      <span className="word-wrap">
        <span className="word">{word}</span>
      </span>
    </Fragment>
  ))
}

export function Heading({ children, className }: { children: string; className?: string }) {
  return (
    <h2 className={cn('headline', className)} data-split>
      <Words text={children} />
    </h2>
  )
}

export function Accordion({ items }: { items: string[][] }) {
  const [open, setOpen] = useState(-1)
  return (
    <div className="accordion rule-list">
      {items.map(([label, text], index) => (
        <div key={label} className={open === index ? 'expanded' : ''}>
          <h3>
            <button
              type="button"
              aria-expanded={open === index}
              onClick={() => setOpen(open === index ? -1 : index)}
            >
              {label}
              <Plus aria-hidden strokeWidth={1.5} />
            </button>
          </h3>
          <div className="accordion-body" aria-hidden={open !== index}>
            <div>
              <p className="body-text">{text}</p>
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}
