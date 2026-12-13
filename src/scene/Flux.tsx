import { useEffect, useRef } from 'react'
import gsap from 'gsap'

const { PI, sin, cos } = Math
const tau = PI * 2

// Each exhibit is a continuous family of curves. A common point ordering lets
// the same wire structure fold into the next one without a cut or a reload.
function sample(index: number, u: number, v: number): [number, number, number] {
  const a = tau * u,
    b = tau * v,
    q = v - 0.5
  const ca = cos(a),
    sa = sin(a),
    cb = cos(b),
    sb = sin(b)
  const wave = sin(3 * a + b)
  switch (index) {
    case 0: {
      const r = 0.67 + 0.22 * cos(3 * a + b)
      return [r * ca, r * sa, 0.38 * wave + 0.33 * sa]
    }
    case 1: {
      const r = 0.45 + v * 0.48
      return [ca * r, sa * r, 0.38 * sin(4 * a) + q * 0.6]
    }
    case 2:
      return [0.82 * ca, 0.49 * sin(a * 2 + q * 1.5), 0.25 * sa + q * 1.1]
    case 3:
      return [Math.tanh(ca * 2) * 0.64, Math.tanh(sa * 2) * 0.65, q * 1.32 + 0.14 * cos(a * 4 + b)]
    case 4:
      return [ca * (0.56 + q * q), q * 1.38 + 0.15 * sa, sa * (0.56 + q * q)]
    case 5:
      return [0.9 * sin(a) * cb, 0.9 * cos(a), 0.9 * sin(a) * sb]
    case 6: {
      const r = 0.54 + 0.19 * cos(3 * a + b)
      return [r * cos(a * 2), r * sin(a * 2), 0.5 * sin(a * 3) + 0.2 * wave]
    }
    case 7:
      return [(u - 0.5) * 1.8, q * 0.9 + 0.33 * sin(a + q * 2), q * 0.6 + 0.4 * sin(a * 2 + b)]
    case 8: {
      const r = 0.67 + 0.24 * cos(a * 5 + q * 2.8)
      return [r * ca, r * sa, q * 0.92]
    }
    case 9:
      return [sa * (0.65 + 0.22 * cb), cos(2 * a + q) * 0.5, 0.62 * ca + 0.23 * sb]
    case 10:
      return [ca * (0.31 + v * 0.64), sa * (0.31 + v * 0.64), 0.55 * sin(1.25 * b + 2 * a)]
    case 11:
      return [0.45 * cos(a + b) + 0.45 * sa, 0.52 * sin(2 * a) + 0.2 * cb, 0.69 * ca]
    case 12:
      return [0.75 * ca * cos(q * PI), 0.75 * sa * cos(q * PI), 0.75 * sin(q * PI)]
    case 13:
      return [ca * (0.65 + 0.25 * cb), sa * (0.65 + 0.25 * cb), 0.42 * sb + 0.16 * cos(a * 3)]
    case 14:
      return [0.64 * Math.tanh(ca * 2.1), 0.64 * Math.tanh(sa * 2.1), q * 1.4]
    case 15:
      return [0.67 * ca + 0.2 * cos(a * 3 + b), 0.67 * sa + 0.2 * sin(a * 3 + b), 0.34 * sin(a * 3)]
    default:
      return [ca * (0.8 - q * q), sa * (0.8 - q * q), 0.45 * sin(5 * a + b) + q * 0.6]
  }
}

const colors = [
  '#4869ff',
  '#1f9bfc',
  '#965aff',
  '#5c7aff',
  '#3290f0',
  '#696bff',
  '#9f65ff',
  '#267cfc',
  '#be6dff',
  '#8069fa',
  '#6696ff',
  '#5d6aff',
]

function geometry(index: number, rows: number, cols: number) {
  const points = new Float32Array(rows * cols * 3)
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      points.set(sample(index, c / (cols - 1), r / rows), (r * cols + c) * 3)
    }
  }
  return points
}

export function Flux({ index, animated }: { index: number; animated: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const exhibit = useRef(index)
  useEffect(() => {
    exhibit.current = index
  }, [index])

  useEffect(() => {
    const el = canvas.current!
    const ctx = el.getContext('2d')
    if (!ctx) return
    const compact = innerWidth < 761
    const rows = compact ? 42 : 72,
      cols = compact ? 65 : 97
    let current = exhibit.current
    let target = geometry(current, rows, cols)
    const points = target.slice()
    let frame = 0,
      time = 0,
      size = 0,
      height = 0,
      w = 0
    let stroke: CanvasGradient
    const paint = () => {
      stroke = ctx.createLinearGradient(-w * 0.37, -w * 0.27, w * 0.35, w * 0.29)
      stroke.addColorStop(0, '#f3f6ff')
      stroke.addColorStop(0.29, '#72caff')
      stroke.addColorStop(0.54, colors[current % colors.length])
      stroke.addColorStop(0.8, '#a68cff')
      stroke.addColorStop(1, '#ffeaff')
    }
    const render = () => {
      if (current !== exhibit.current) {
        current = exhibit.current
        target = geometry(current, rows, cols)
        paint()
      }
      const a = 0.6 + 0.31 * sin(time * 0.54)
      const b = 0.5 + time * 0.22
      const tilt = -0.34 + sin(time * 0.32) * 0.31
      const ca = cos(a),
        sa = sin(a),
        cb = cos(b),
        sb = sin(b),
        ct = cos(tilt),
        st = sin(tilt)
      ctx.clearRect(-size / 2, -height / 2, size, height)
      ctx.strokeStyle = stroke
      ctx.globalCompositeOperation = 'lighter'
      ctx.lineWidth = Math.max(0.65, w * 0.0016)
      for (let r = 0; r < rows; r++) {
        ctx.beginPath()
        let depth = 0
        for (let c = 0; c < cols; c++) {
          let p = (r * cols + c) * 3
          for (let k = p; k < p + 3; k++) points[k] += (target[k] - points[k]) * (animated ? 0.155 : 1)
          const x = points[p++],
            y = points[p++],
            z = points[p]
          const xx = x * cb + z * sb
          const zz = z * cb - x * sb
          const yy = y * ca - zz * sa
          const dz = zz * ca + y * sa
          const scale = (w * 0.432) / (1 - dz * 0.23)
          ctx.lineTo((xx * ct - yy * st) * scale, (yy * ct + xx * st) * scale)
          depth += dz
        }
        const highlight = Math.pow(0.5 + 0.5 * cos((r / rows) * tau + time * 1.2), 9)
        ctx.globalAlpha = Math.max(0.09, 0.29 + (depth / cols) * 0.39 + 0.45 * highlight)
        ctx.stroke()
      }
    }
    const tick = () => {
      const now = performance.now()
      if (now - frame < (compact ? 39 : 30)) return
      time += Math.min(0.065, (now - frame) * 0.001)
      frame = now
      render()
    }
    const resize = new ResizeObserver(() => {
      const ratio = Math.min(2, devicePixelRatio)
      size = el.clientWidth
      height = el.clientHeight
      if (!size || !height) return
      w = Math.min(size, height)
      el.width = size * ratio
      el.height = height * ratio
      ctx.setTransform(ratio, 0, 0, ratio, el.width / 2, el.height / 2)
      paint()
      render()
    })
    let stopped = false
    const visibility = new IntersectionObserver(([entry]) => {
      gsap.ticker.remove(tick)
      if (!stopped && animated && entry.isIntersecting) gsap.ticker.add(tick)
    })
    resize.observe(el)
    visibility.observe(el)
    return () => {
      stopped = true
      resize.disconnect()
      visibility.disconnect()
      gsap.ticker.remove(tick)
    }
  }, [animated, animated ? -1 : index])

  return <canvas aria-hidden className="flux" ref={canvas} />
}
