import { useRef } from 'react'
import { useCanvas } from '../hooks/useCanvas.js'

const makeRain = () => Array.from({ length: 170 }, () => ({ x: Math.random(), y: Math.random(), near: 0.4 + Math.random() * 0.6 }))

/** Rain falling in front of the whole scene. */
export default function CityRain({ still }) {
  const rain = useRef(null)

  const draw = (ctx, { width, height, dt }) => {
    rain.current ??= makeRain()
    ctx.lineCap = 'round'
    ctx.strokeStyle = '#bfe9ee'
    for (const drop of rain.current) {
      if (!still) {
        drop.y += dt * (1.1 + drop.near)
        drop.x -= dt * 0.06
        if (drop.y > 1) {
          drop.y -= 1.05
          drop.x = Math.random() * 1.1
        }
      }
      const length = 20 * drop.near
      ctx.globalAlpha = 0.14 + 0.26 * drop.near
      ctx.lineWidth = drop.near * 1.3
      ctx.beginPath()
      ctx.moveTo(drop.x * width, drop.y * height)
      ctx.lineTo(drop.x * width - length * 0.12, drop.y * height + length)
      ctx.stroke()
    }
    ctx.globalAlpha = 1
  }

  return <canvas className="weather" ref={useCanvas(draw, still)} aria-hidden="true" />
}
