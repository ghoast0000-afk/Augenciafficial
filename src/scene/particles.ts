import type { Painter } from './Environment'

function mote(color: string) {
  const surface = document.createElement('canvas')
  surface.width = surface.height = 36
  const ctx = surface.getContext('2d')!
  const glow = ctx.createRadialGradient(18, 18, 0, 18, 18, 18)
  glow.addColorStop(0, '#ffffff')
  glow.addColorStop(0.15, color + 'ff')
  glow.addColorStop(0.31, color + '80')
  glow.addColorStop(1, color + '00')
  ctx.fillStyle = glow
  ctx.fillRect(0, 0, 36, 36)
  return surface
}

export function particles(canvas: HTMLCanvasElement, lite: boolean): Painter | undefined {
  const ctx = canvas.getContext('2d')
  if (!ctx) return
  const sprites = ['#527bfc', '#8168ff', '#e1e7ff', '#6b9aff'].map(mote)
  let width = 0,
    height = 0,
    count = 0
  const resize = new ResizeObserver(() => {
    const ratio = Math.min(devicePixelRatio, lite ? 1 : 1.3)
    width = canvas.clientWidth
    height = canvas.clientHeight
    canvas.width = Math.round(width * ratio)
    canvas.height = Math.round(height * ratio)
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0)
    count = Math.min(lite ? 105 : 375, Math.floor((width * height) / 2900))
  })
  resize.observe(canvas)

  const dots = Array.from({ length: lite ? 105 : 375 }, (_, i) => ({
    x: Math.random(),
    y: Math.random(),
    phase: Math.random() * 6.283,
    size: Math.pow(Math.random(), 3) * 7 + 2.5,
    z: Math.random() + 0.2,
    color: sprites[i % 4],
  }))
  return {
    draw({ time, x, y, travel }) {
      ctx.clearRect(0, 0, width, height)
      const narrow = width < 761
      const cx = narrow ? 0.5 : 0.74
      const cy = narrow ? 0.25 : 0.54
      for (let i = 0; i < count; i++) {
        const p = dots[i]
        const t = time * 0.22 + p.phase
        const depth = p.z * (1 + travel * 0.65)
        const tx = (p.x + time * 0.003 * p.z) % 1
        const ty = (p.y + 1 - ((time * 0.009 * p.z) % 1)) % 1
        const px = tx * width + ((tx - cx) * travel * 310 - x * 23 + Math.sin(t) * 18) * depth
        const py = ty * height + ((ty - cy) * travel * 270 - y * 18 + Math.cos(t) * 14) * depth
        const intensity = Math.max(0.08, 1 - Math.hypot(tx - cx, ty - cy) * 1.55)
        const size = p.size * depth * (narrow ? 0.84 : 1)
        ctx.globalAlpha = Math.min(1, (0.73 + 0.38 * Math.sin(t * 4)) * intensity)
        ctx.drawImage(p.color, px - size / 2, py - size / 2, size, size)
      }
    },
    destroy() {
      resize.disconnect()
      ctx.clearRect(0, 0, width, height)
    },
  }
}
