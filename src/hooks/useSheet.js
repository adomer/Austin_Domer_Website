import { useEffect, useLayoutEffect, useRef, useState } from 'react'

const HALF = 0.54 // of the space above the gearbox
const TAP = 6 // pixels a finger can wander and still count as a tap

/** The resume card on phones: a sheet that is `away` while the car drives, then sits at `half`. From there it can be
    pulled up to `full` or down to its `bar`. Returns its height in pixels and the props for its parts. */
export function useSheet({ enabled, away, content }) {
  const [place, setPlace] = useState('half')
  const [size, setSize] = useState({ bar: 0, half: 0, full: 0 })
  const [drag, setDrag] = useState(null)
  const room = useRef(null)
  const bar = useRef(null)
  const body = useRef(null)
  const grip = useRef(null)
  const dragged = useRef(false)
  const swipe = useRef(null)

  // Every stop starts with the card half open and scrolled to the top.
  useEffect(() => {
    if (away) return
    setPlace('half')
    if (body.current) body.current.scrollTop = 0
  }, [away, content])

  useLayoutEffect(() => {
    if (!enabled) return
    const measure = () => {
      const space = room.current.clientHeight
      const all = bar.current.offsetHeight + body.current.firstElementChild.offsetHeight
      const full = Math.min(all, space - 8)
      const half = Math.max(172, Math.round(space * HALF))
      // A card that nearly fits opens all the way.
      setSize({ bar: bar.current.offsetHeight, half: full - half < 40 ? full : half, full })
    }
    measure()
    if (!window.ResizeObserver) return
    const observer = new ResizeObserver(measure)
    for (const part of [room.current, bar.current, body.current.firstElementChild]) observer.observe(part)
    return () => observer.disconnect()
  }, [enabled, content])

  const settle = (height, speed) => {
    const aim = height + speed * 160
    const places = ['bar', 'half', 'full']
    setPlace(places.reduce((best, name) => (Math.abs(size[name] - aim) < Math.abs(size[best] - aim) ? name : best)))
  }

  const release = () => {
    const held = grip.current
    if (!held) return
    grip.current = null
    if (!held.moved) return
    settle(held.height, held.speed)
    setDrag(null)
    // The click some browsers send at the end of a drag isn't a tap.
    dragged.current = true
    setTimeout(() => (dragged.current = false))
  }

  const height = !enabled || away ? 0 : (drag ?? size[place])

  return {
    height,
    room,
    dragging: drag !== null,
    closed: place === 'bar',
    more: place !== 'bar' && size[place] < size.full, // there is more to read than fits
    open: () => setPlace('half'),
    close: () => setPlace('bar'),
    toggle: () => {
      if (!dragged.current) setPlace(place === 'bar' ? 'half' : 'bar')
    },
    bar: enabled
      ? {
          ref: bar,
          onPointerDown: (event) => {
            grip.current = { y: event.clientY, from: height, height, lastY: event.clientY, time: event.timeStamp, speed: 0, moved: false }
          },
          onPointerMove: (event) => {
            const held = grip.current
            if (!held) return
            if (!held.moved && Math.abs(event.clientY - held.y) < TAP) return
            if (!held.moved) event.currentTarget.setPointerCapture(event.pointerId)
            held.moved = true
            held.speed = (held.lastY - event.clientY) / Math.max(1, event.timeStamp - held.time)
            held.lastY = event.clientY
            held.time = event.timeStamp
            held.height = Math.min(size.full, Math.max(size.bar, held.from + held.y - event.clientY))
            setDrag(held.height)
          },
          onPointerUp: release,
          onPointerCancel: release,
        }
      : { ref: bar },
    body: enabled
      ? {
          ref: body,
          // Reading on pulls the card up. Swiping down from its first line lowers it.
          onScroll: () => {
            if (place === 'half' && body.current.scrollTop > 6) setPlace('full')
          },
          onTouchStart: (event) => {
            swipe.current = body.current.scrollTop <= 0 ? event.touches[0].clientY : null
          },
          onTouchEnd: (event) => {
            if (swipe.current === null || event.changedTouches[0].clientY - swipe.current < 50) return
            setPlace(place === 'full' && size.full > size.half ? 'half' : 'bar')
          },
        }
      : { ref: body },
  }
}
