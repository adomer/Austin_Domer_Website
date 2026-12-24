import { useRef } from 'react'
import { useCanvas } from '../hooks/useCanvas.js'
import { toScreen } from './cityRoadShape.js'

const FAR = 46 // the road goes out of sight behind the wall about here

const makeTraffic = () =>
  Array.from({ length: 6 }, (_, i) => ({
    oncoming: i % 3 !== 2, // the left lane comes toward us, the right lane drives away
    z: 4 + Math.random() * (FAR - 4),
    pace: 0.8 + Math.random() * 0.5,
  }))
const makeRipples = () => Array.from({ length: 40 }, () => ({ x: Math.random(), y: Math.random(), age: Math.random(), size: 4 + Math.random() * 7 }))

/** Headlights, tail lights and rain ripples on the road. Sits behind the car, so nothing runs across it. `speed` 0 stops the traffic. */
export default function CityRoad({ speed, still }) {
  const world = useRef(null)

  const draw = (ctx, { width, height, dt }) => {
    world.current ??= { traffic: makeTraffic(), ripples: makeRipples(), speed: 0 }
    const w = world.current
    w.speed += (speed - w.speed) * Math.min(1, dt * 1.5)
    ctx.lineCap = 'round'

    const trail = (side, lamp, near, far, color, alpha) => {
      const [fromX, fromY, size] = toScreen(side, near, lamp)
      const [toX, toY] = toScreen(side, far, lamp)
      const fade = ctx.createLinearGradient(fromX * width, fromY * width, toX * width, toY * width)
      fade.addColorStop(0, `rgba(${color},${alpha})`)
      fade.addColorStop(1, `rgba(${color},0)`)
      ctx.strokeStyle = fade
      ctx.lineWidth = Math.max(1, 0.1 * size * width)
      ctx.beginPath()
      ctx.moveTo(fromX * width, fromY * width)
      for (let i = 1; i <= 6; i++) {
        const [x, y] = toScreen(side, near + ((far - near) * i) / 6, lamp)
        ctx.lineTo(x * width, y * width)
      }
      ctx.stroke()
    }

    if (!still && w.speed > 0.01) {
      for (const t of w.traffic) {
        t.z += dt * w.speed * t.pace * (t.oncoming ? -15 : 11)
        if (t.z < 1.6) t.z = FAR + Math.random() * 30
        if (!t.oncoming && t.z > FAR) t.z = 3.4
        if (t.z > FAR) continue
        const alpha = Math.min(1, (FAR - t.z) / 12) * Math.min(1, w.speed) * (t.oncoming ? 0.95 : Math.min(1, (t.z - 3.4) / 4))
        const color = t.oncoming ? '255,241,205' : '255,60,80'
        const tail = t.z * (1 + 0.16 * w.speed) + 0.4
        for (const lamp of [-0.6, 0.6]) {
          const side = (t.oncoming ? -3.45 : 0) + lamp
          trail(side, 0.62, t.z, tail, color, alpha)
          trail(side, -0.5, t.z, tail, color, alpha * 0.28) // the same light on the wet road
        }
      }
    }

    ctx.strokeStyle = '#bfe9ee'
    ctx.lineWidth = 1
    for (const r of w.ripples) {
      if (!still) r.age += dt * 1.6
      if (r.age > 1) Object.assign(r, { x: Math.random(), y: Math.random(), age: 0 })
      ctx.globalAlpha = 0.4 * (1 - r.age)
      ctx.beginPath()
      ctx.ellipse(r.x * width, height * (0.82 + r.y * 0.17), (r.age * r.size * width) / 1280, (r.age * r.size * width) / 5120, 0, 0, 7)
      ctx.stroke()
    }
    ctx.globalAlpha = 1
  }

  return <canvas className="layer" ref={useCanvas(draw, still)} aria-hidden="true" />
}
