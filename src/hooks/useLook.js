import { useCallback, useEffect, useRef, useState } from 'react'

const TAP = 8 // pixels a finger can wander and still count as a tap
const mix = (a, b, t) => a + (b - a) * t
const ease = (t) => t * t * (3 - 2 * t)

/** Looking around the mountain on phones. A swipe scrolls the view up or down while the car stays where it is.
    `look` is null while the view is on the car. Otherwise it holds the point the view is `at`, in the drawing's units, how far
    it is on its way `back`, and where back is (`to`, or the car itself). `scale` is pixels per unit, `middle` is where the
    view drifts to sideways, `limits()` gives the highest and lowest point, and `onStart` returns where the view is, or null
    to ignore the swipe. */
export function useLook({ enabled, still, scale, middle, limits, onStart }) {
  const [look, setLook] = useState(null)
  const at = useRef([0, 0])
  const frame = useRef(0)
  const held = useRef(null)

  const stop = () => cancelAnimationFrame(frame.current)
  useEffect(() => stop, [])

  const scroll = (pixels) => {
    const [top, bottom] = limits()
    const [x, y] = at.current
    const next = Math.max(top, Math.min(bottom, y - pixels / scale))
    at.current = [mix(middle, x, Math.exp(-Math.abs(next - y) / 50)), next]
    setLook({ at: at.current, back: 0 })
    return next !== y
  }

  /** Lets go of the view with some speed, so it rolls to a stop like any page. */
  const coast = (speed) => {
    let last = performance.now()
    const tick = (now) => {
      const passed = Math.max(0, now - last)
      last = now
      const moved = scroll(speed * passed)
      speed *= Math.exp(-passed / 325)
      if (Math.abs(speed) > 0.02 && (moved || passed === 0)) frame.current = requestAnimationFrame(tick)
    }
    frame.current = requestAnimationFrame(tick)
  }

  /** Brings the view back to the car, or to the point the car is driving to. */
  const comeBack = useCallback(
    (to, duration = 450) => {
      cancelAnimationFrame(frame.current)
      held.current = null
      if (still) {
        setLook(null)
        return
      }
      const start = performance.now()
      const tick = (now) => {
        const t = Math.min(1, Math.max(0, (now - start) / duration))
        setLook((current) => (current && t < 1 ? { ...current, to, back: ease(t) } : null))
        if (t < 1) frame.current = requestAnimationFrame(tick)
      }
      frame.current = requestAnimationFrame(tick)
    },
    [still],
  )

  const release = (event) => {
    const swipe = held.current
    held.current = null
    // A finger that rested before letting go leaves the view where it is.
    if (swipe?.moved && !still && event.timeStamp - swipe.time < 80) coast(swipe.speed)
  }

  const swipe = enabled && {
    onPointerDown: (event) => {
      if (event.isPrimary === false || (look?.back ?? 0) > 0) return
      stop()
      held.current = { y: event.clientY, time: event.timeStamp, speed: 0, moved: false }
    },
    onPointerMove: (event) => {
      const swipe = held.current
      if (!swipe || event.isPrimary === false) return
      const distance = event.clientY - swipe.y
      if (!swipe.moved) {
        if (Math.abs(distance) < TAP) return
        const from = look ? look.at : onStart()
        if (from === null) {
          held.current = null
          return
        }
        // From here on it's a swipe, so a sign under the finger isn't tapped.
        event.currentTarget.setPointerCapture(event.pointerId)
        swipe.moved = true
        at.current = from
      }
      swipe.speed = mix(swipe.speed, distance / Math.max(1, event.timeStamp - swipe.time), 0.6)
      swipe.y = event.clientY
      swipe.time = event.timeStamp
      scroll(distance)
    },
    onPointerUp: release,
    onPointerCancel: release,
  }

  return { look, comeBack, swipe }
}
