import { useEffect, useRef, useState, type FormEvent } from 'react'
import { ArrowUpRight, Check, ChevronDown, Mail, MessageCircle } from 'lucide-react'
import { contact, exhibits, services } from './content/studio'
import { Environment } from './scene/Environment'
import { Label, Words } from './ui'
import './contact.css'

const budgets = [
  'Under \u00a310,000',
  '\u00a310,000 to \u00a325,000',
  '\u00a325,000 to \u00a375,000',
  '\u00a375,000+',
  'Monthly retainer',
]
const interests = new Set([...exhibits.map(([, title]) => title), 'Augencia Class', 'Something else'])
type Status = 'initial' | 'sending' | 'received' | 'choose' | 'offline'

function Brief() {
  const [status, setStatus] = useState<Status>('initial')
  const [destinations, setDestinations] = useState({ email: '', whatsapp: '' })
  const [interest, setInterest] = useState('')
  const [requested, setRequested] = useState('')
  const [registered, setRegistered] = useState(false)
  const request = useRef<AbortController | null>(null)
  const feedback = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const params = new URLSearchParams(location.search)
    const choice = params.get('service')
    if (choice && interests.has(choice)) setInterest(choice)
    else if (choice && Object.values(services).some((s) => s.title === choice)) {
      setRequested(choice)
      setInterest(choice)
    }
    setRegistered(Boolean(document.querySelector('#form-blueprint input[name="form-name"]')))
    return () => request.current?.abort()
  }, [])

  useEffect(() => {
    if (status !== 'initial' && status !== 'sending') feedback.current?.focus()
  }, [status])

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (status === 'sending') return
    const form = event.currentTarget
    const data = new FormData(form)
    const get = (name: string) => String(data.get(name) ?? '').trim()
    if (get('bot-field')) return
    for (const key of ['name', 'message']) {
      const field = form.elements.namedItem(key) as HTMLInputElement | HTMLTextAreaElement
      field.setCustomValidity(get(key) ? '' : 'Please fill out this field.')
      if (!field.reportValidity()) return
    }
    const brief = [
      `Project brief from ${get('name')}`,
      get('email'),
      get('company'),
      '',
      `Interest: ${get('service') || 'To discuss'}`,
      `Budget: ${get('budget') || 'To discuss'}`,
      '',
      get('message'),
    ].join('\n')
    const encoded = encodeURIComponent(brief)
    setDestinations({
      email: `mailto:${contact.email}?subject=${encodeURIComponent(`Project brief: ${get('name')}`)}&body=${encoded}`,
      whatsapp: `${contact.whatsapp}?text=${encoded}`,
    })

    // Netlify injects form-name when it registers the static blueprint. A
    // generic static host must not report a successful POST to the SPA shell.
    const method = (event.nativeEvent as SubmitEvent).submitter?.getAttribute('value')
    if (method === 'direct' || !document.querySelector('#form-blueprint input[name="form-name"]')) {
      setStatus('choose')
      return
    }
    setStatus('sending')
    const body = new URLSearchParams()
    data.forEach((value, key) => body.set(key, String(value).trim()))
    request.current = new AbortController()
    const timer = window.setTimeout(() => request.current?.abort(), 15000)
    try {
      const result = await fetch('/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body,
        signal: request.current.signal,
      })
      setStatus(result.ok ? 'received' : 'offline')
    } catch {
      setStatus('offline')
    } finally {
      window.clearTimeout(timer)
    }
  }

  if (status === 'received') {
    return (
      <div ref={feedback} className="brief-received" role="status" tabIndex={-1}>
        <Check size={48} strokeWidth={1.3} aria-hidden />
        <h3>Brief received.</h3>
        <p className="body-text">Thank you. We will reply to your email within 48 working hours.</p>
        <button
          type="button"
          className="text-link"
          onClick={() => {
            setStatus('initial')
            setInterest('')
          }}
        >
          Send another brief <ArrowUpRight aria-hidden size={18} />
        </button>
      </div>
    )
  }
  const ready = status === 'choose' || status === 'offline'
  return (
    <form
      aria-label="Project enquiry"
      className="brief"
      onSubmit={submit}
      method="post"
      onInput={(e) => {
        if (ready) setStatus('initial')
        if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement)
          e.target.setCustomValidity('')
      }}
    >
      <input name="form-name" type="hidden" value="contact" />
      <label hidden>
        Leave blank
        <input name="bot-field" tabIndex={-1} autoComplete="off" />
      </label>
      <fieldset className="brief-fields" disabled={status === 'sending'}>
        <legend className="sr-only">Project brief</legend>
        <label>
          Full name *<input name="name" placeholder="Your name" autoComplete="name" required maxLength={100} />
        </label>
        <label>
          Business email *
          <input
            name="email"
            type="email"
            placeholder="you@company.com"
            autoComplete="email"
            required
            maxLength={180}
          />
        </label>
        <label className="full">
          Company
          <input name="company" placeholder="Company name" autoComplete="organization" maxLength={120} />
        </label>
        <label>
          Primary interest
          <select name="service" value={interest} onChange={(e) => setInterest(e.target.value)}>
            <option value="">Select a service</option>
            {requested && <option>{requested}</option>}
            {Array.from(interests).map((title) => (
              <option key={title}>{title}</option>
            ))}
          </select>
          <ChevronDown aria-hidden size={16} />
        </label>
        <label>
          Indicative budget
          <select name="budget" defaultValue="">
            <option value="">Select a range</option>
            {budgets.map((b) => (
              <option key={b}>{b}</option>
            ))}
          </select>
          <ChevronDown aria-hidden size={16} />
        </label>
        <label className="full">
          Project details *
          <textarea
            name="message"
            rows={3}
            placeholder="What would you like to build or improve?"
            required
            maxLength={1500}
          />
        </label>
      </fieldset>
      <p className="brief-note">
        By sharing your details, you agree to our{' '}
        <a href="/privacy/" target="_blank" rel="noopener" className="underline underline-offset-2">
          privacy policy
        </a>
        .
      </p>
      {ready ? (
        <div ref={feedback} className="handoff" tabIndex={-1} role="status">
          <p>
            {status === 'offline'
              ? 'We could not confirm delivery. Send your brief directly instead.'
              : 'Your brief is ready. Choose where to send it.'}
          </p>
          <div className="flex gap-4 flex-wrap">
            <a href={destinations.email} className="action action-solid">
              <Mail size={18} aria-hidden />
              Send by email
            </a>
            <a
              href={destinations.whatsapp}
              target="_blank"
              rel="noopener noreferrer"
              className="action action-line"
            >
              <MessageCircle size={18} aria-hidden />
              WhatsApp
            </a>
          </div>
          {registered && (
            <button type="button" className="text-link mt-3" onClick={() => setStatus('initial')}>
              Back to form
            </button>
          )}
        </div>
      ) : (
        <>
          <button type="submit" disabled={status === 'sending'} className="action action-solid magnetic">
            {status === 'sending' ? 'Sending...' : 'Send project brief'}
            <ArrowUpRight size={20} aria-hidden />
          </button>
          {registered && (
            <button type="submit" value="direct" className="send-direct under" disabled={status === 'sending'}>
              Send via email or WhatsApp
            </button>
          )}
        </>
      )}
    </form>
  )
}

export function Contact({ animated, standalone = false }: { animated: boolean; standalone?: boolean }) {
  const Title = standalone ? 'h1' : 'h2'
  return (
    <section className="finale shell" id="contact" tabIndex={-1} aria-label="Start a project">
      <Environment animated={animated} closing />
      <div className="finale-title">
        <Label>Start a project</Label>
        <Title className="display" data-split>
          <Words text={'Let\u2019s engineer'} /> <Words text={'what\u2019s next.'} />
        </Title>
        <p className="body-text">
          Tell us what&rsquo;s holding you back. You&rsquo;ll get a written diagnosis, a plan and an estimate
          within 48 working hours.
        </p>
        <div className="contact-direct flex flex-wrap items-center">
          <a href={`mailto:${contact.email}`} className="under">
            {contact.email}
          </a>
          <a
            href={contact.whatsapp}
            className="inline-flex items-center gap-2 under"
            target="_blank"
            rel="noopener noreferrer"
          >
            WhatsApp <ArrowUpRight aria-hidden size={18} />
          </a>
        </div>
      </div>
      <div className="form-zone" data-rise>
        <Brief />
      </div>
    </section>
  )
}
