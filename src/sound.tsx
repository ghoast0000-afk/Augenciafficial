import { useEffect, useRef, useState } from 'react'

function buildAudio() {
  const ctx = new AudioContext()
  const master = ctx.createGain()
  master.gain.value = 0
  master.connect(ctx.destination)

  // A quiet slowly shifting chord, synthesized only after an explicit gesture.
  ;[65.406, 98, 130.81, 164.81, 246.94, 261.9].forEach((hz, i) => {
    const osc = ctx.createOscillator()
    const amp = ctx.createGain()
    const lfo = ctx.createOscillator()
    const depth = ctx.createGain()
    osc.frequency.value = hz
    lfo.frequency.value = 0.035 + i * 0.013
    amp.gain.value = 0.055 / (i + 1)
    depth.gain.value = amp.gain.value * 0.85
    lfo.connect(depth).connect(amp.gain)
    osc.connect(amp).connect(master)
    osc.start()
    lfo.start()
  })
  let timer = 0
  function volume(on: boolean) {
    window.clearTimeout(timer)
    if (on) void ctx.resume()
    master.gain.setTargetAtTime(on ? 0.64 : 0, ctx.currentTime, on ? 0.7 : 0.08)
    if (!on) timer = window.setTimeout(() => void ctx.suspend(), 500)
  }
  function note(e: MouseEvent) {
    if (!(e.target instanceof Element) || !e.target.closest('a, button') || ctx.state !== 'running') return
    const osc = ctx.createOscillator()
    const env = ctx.createGain()
    const t = ctx.currentTime
    osc.frequency.value = e.target.closest('.action') ? 659.25 : 493.88
    env.gain.setValueAtTime(0, t)
    env.gain.linearRampToValueAtTime(0.028, t + 0.025)
    env.gain.exponentialRampToValueAtTime(0.0001, t + 0.6)
    osc.connect(env).connect(master)
    osc.start(t)
    osc.stop(t + 0.62)
  }
  function dispose() {
    window.clearTimeout(timer)
    void ctx.close()
  }
  return { volume, note, dispose }
}

export function useSound() {
  const audio = useRef<ReturnType<typeof buildAudio> | null>(null)
  const [sound, setSound] = useState(false)

  function toggle() {
    if (!window.AudioContext) return
    audio.current ??= buildAudio()
    audio.current.volume(!sound)
    setSound(!sound)
  }

  useEffect(() => {
    if (!sound || !audio.current) return
    const { note, volume } = audio.current
    const onVisibility = () => volume(!document.hidden)
    document.addEventListener('visibilitychange', onVisibility)
    document.addEventListener('click', note)
    return () => {
      document.removeEventListener('visibilitychange', onVisibility)
      document.removeEventListener('click', note)
    }
  }, [sound])

  useEffect(() => () => audio.current?.dispose(), [])
  return { sound, toggle }
}

export type SoundProps = ReturnType<typeof useSound>

export function SoundSwitch({ sound, toggle }: SoundProps) {
  return (
    <button
      type="button"
      aria-label="Sound"
      aria-pressed={sound}
      onClick={toggle}
      className="audio-control micro"
    >
      <span className="waveform" aria-hidden="true">
        <i />
        <i />
        <i />
        <i />
        <i />
        <i />
        <i />
      </span>
      Sound {sound ? 'on' : 'off'}
    </button>
  )
}
