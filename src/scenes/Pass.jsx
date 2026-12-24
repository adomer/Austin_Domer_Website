import { useCallback, useEffect, useRef, useState } from 'react'
import { currentStop, stops } from '../content.js'
import { usePhone } from '../hooks/useMedia.js'
import { useLook } from '../hooks/useLook.js'
import { useSheet } from '../hooks/useSheet.js'
import route from '../art/route.json'
import ridge from '../art/ridge.json'
import stars from '../art/pass-sky.webp'
import moon from '../art/pass-moon.webp'
import town from '../art/pass-town.webp'
import mountain from '../art/pass-mountain.webp'
import carSheet from '../art/pass-car.webp'

/** Fetches the artwork while the car is still leaving the city, so the mountain is there when the scene changes. */
export const preloadPass = () => {
  for (const src of [stars, moon, town, mountain, carSheet]) new Image().src = src
}

/** `route` holds [x, y, angle] for every half percent of the road, plus the road's size where it narrows toward the ridge.
    Anything in between is blended, so the car glides instead of stepping. */
function pointAt(percent) {
  const at = (percent / 100) * (route.length - 1)
  const from = route[Math.floor(at)]
  const to = route[Math.ceil(at)]
  const t = at - Math.floor(at)
  const turn = ((((to[2] - from[2]) % 360) + 540) % 360) - 180 // the short way around
  const mix = (a, b) => a + (b - a) * t
  return [mix(from[0], to[0]), mix(from[1], to[1]), from[2] + turn * t, mix(from[3] ?? 1, to[3] ?? 1)]
}

const FOOT = route[0][1]
const TOP = route.at(-1)[1]

/** Pixels per unit of the drawing on phones, where it is always 570 pixels tall */
const PHONE_SCALE = 570 / 720

/** Looking around drifts to here, left to right, where every sign fits across a phone. */
const MIDDLE = 511

/** The stop nearest to a point on the road */
const nearest = (percent) => stops.reduce((best, s) => (Math.abs(s.at - percent) < Math.abs(best.at - percent) ? s : best))

/** Milliseconds it takes to drive a stretch of the road */
const driveTime = (percent) => 300 + Math.abs(percent) * 45

/** The last stop the car has reached, with a little slack for a hand-dragged slider. */
const stopAt = (percent) => Math.max(0, stops.findLastIndex((s) => percent >= s.at - 4))

export default function Pass({ climb, still, onCity, onHello }) {
  const [position, setPosition] = useState(climb ? 0 : stops[currentStop].at)
  const positionRef = useRef(position)
  const frame = useRef(0)
  const slider = useRef(null)
  const [driving, setDriving] = useState(climb)
  const phone = usePhone()

  const move = useCallback((value) => {
    positionRef.current = value
    setPosition(value)
  }, [])

  const driveTo = useCallback(
    (target) => {
      cancelAnimationFrame(frame.current)
      if (still || target === positionRef.current) {
        move(target)
        setDriving(false)
        return
      }
      setDriving(true)
      const from = positionRef.current
      const start = performance.now()
      const duration = driveTime(target - from)
      const tick = (now) => {
        const t = Math.min(1, Math.max(0, (now - start) / duration))
        move(from + (target - from) * t * t * (3 - 2 * t))
        if (t < 1) frame.current = requestAnimationFrame(tick)
        else setDriving(false)
      }
      frame.current = requestAnimationFrame(tick)
    },
    [move, still],
  )

  useEffect(() => {
    const wait = climb ? setTimeout(() => driveTo(stops[currentStop].at), 700) : 0
    return () => {
      clearTimeout(wait)
      cancelAnimationFrame(frame.current)
    }
  }, [climb, driveTo])

  // On phones a released slider rolls on to the nearest stop, where the card comes up.
  useEffect(() => {
    if (!phone) return
    const input = slider.current
    const park = () => driveTo(nearest(positionRef.current).at)
    input.addEventListener('change', park)
    return () => input.removeEventListener('change', park)
  }, [phone, driveTo])

  const active = stopAt(position)
  const stop = stops[active]
  const [x, y, angle, size] = pointAt(position)
  const sheet = useSheet({ enabled: phone, away: driving, content: active })
  const { room, close, closed } = sheet

  // On phones a swipe scrolls the mountain, to look at the other stops while the car stays parked. The card makes room.
  const [hold, setHold] = useState(0)
  const { look, comeBack, swipe } = useLook({
    enabled: phone,
    still,
    scale: PHONE_SCALE,
    middle: MIDDLE,
    onStart: () => {
      if (driving) return null
      setHold(sheet.height)
      close()
      return [x, y]
    },
    // Up to the last stop, and down until the foot of the mountain sits on the card. The same sums as .view in pass.css.
    limits: () => {
      const space = room.current.clientHeight
      const stand = Math.min(space * 0.84, Math.max(space * 0.42, hold + 46))
      const card = room.current.parentElement.querySelector('.card').offsetHeight
      return [pointAt(100)[1], 732 - (stand - card) / PHONE_SCALE]
    },
  })
  const looking = look !== null

  // Opening the card brings the view back to the car.
  useEffect(() => {
    if (looking && !closed && !driving) comeBack()
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only when the card opens
  }, [closed])

  const shiftTo = (target) => {
    sheet.open() // so the gear the car is already in brings a closed card back
    if (looking && target !== position) comeBack(pointAt(target), driveTime(target - position))
    driveTo(target)
  }

  /** Moves the car by hand, from the slider. */
  const roll = (value) => {
    cancelAnimationFrame(frame.current)
    if (looking && !look.back) comeBack()
    setDriving(phone)
    move(value)
  }

  // The view is on the car, or wherever the visitor is looking.
  const [lookX, lookY] = look?.at ?? [x, y]
  const [backX, backY] = look?.to ?? [x, y]
  const back = look?.back ?? 1
  const viewX = lookX + (backX - lookX) * back
  const viewY = lookY + (backY - lookY) * back
  // How high the view is, from 0 at the foot to 1 at the top. The scenery moves with it.
  const height = (FOOT - viewY) / (FOOT - TOP)

  return (
    <section
      className={`pass ${climb ? 'from-city' : ''} ${sheet.dragging ? 'dragging' : ''}`}
      style={{ '--climb': height, '--view-x': viewX, '--view-y': viewY, '--sheet': `${sheet.height}px`, '--hold': `${looking ? hold : 0}px` }}
    >
      <div className="scene" aria-hidden="true">
        <img className="stars" src={stars} alt="" />
        <div className="twinkle" />
        <div className="moon">
          <img src={moon} alt="" />
        </div>
        <img className="town" src={town} alt="" />
      </div>

      <h1>Career, one hairpin at a time</h1>

      <div className="mountain" ref={room} {...swipe}>
        <div className="view">
          <svg viewBox="0 0 900 720" preserveAspectRatio="xMidYMax meet" role="img" aria-label="A mountain road with a sign for each step of my career">
            <image href={mountain} x="-430" y="-150" width="1740" height="890" />
          </svg>
          {/* On its own layer, so a moving car doesn't make the browser redraw the mountain. */}
          <svg className="traffic" viewBox="0 0 900 720" preserveAspectRatio="xMidYMax meet">
            <Car x={x} y={y} angle={angle} size={size} />
            {stops.map((s, i) => (
              <RoadSign key={s.sign} stop={s} active={i === active} onClick={() => shiftTo(s.at)} />
            ))}
          </svg>
        </div>
      </div>

      <div className="chapter">
        <div className="controls">
          <div className="shifter" role="group" aria-label="Shift to a stop">
            {stops.map((s, i) => (
              <button key={s.sign} aria-pressed={i === active} aria-label={`Gear ${i + 1}: ${s.title}`} onClick={() => shiftTo(s.at)}>
                {i + 1}
              </button>
            ))}
            <button className="reverse" aria-label="Reverse: back down to the city" onClick={onCity}>
              R
            </button>
          </div>
          <label>
            Shift or drag to climb
            <input
              ref={slider}
              type="range"
              min="0"
              max="100"
              step="0.5"
              value={position}
              aria-valuetext={stop.title}
              onChange={(event) => roll(Number(event.target.value))}
            />
            <small>R takes you back to the city.</small>
          </label>
        </div>

        {/* On phones this is a sheet above the gearbox. Its bar can be tapped or pulled. */}
        <article className={`card ${phone && sheet.more ? 'more' : ''}`} key={phone ? 'sheet' : active} inert={phone && driving}>
          <header {...sheet.bar}>
            <h2>{stop.title}</h2>
            <p className="where">{[stop.where, stop.when].filter(Boolean).join(', ')}</p>
            {phone && (
              <button className="pull" aria-expanded={!sheet.closed} aria-label={sheet.closed ? 'Show the details' : 'Hide the details'} onClick={sheet.toggle}>
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d={sheet.closed ? 'M5 15 L12 8 L19 15' : 'M5 9 L12 16 L19 9'} />
                </svg>
              </button>
            )}
          </header>
          <div className="details" {...sheet.body}>
            <div>
              {stop.points.length > 0 && (
                <ul>
                  {stop.points.map((point) => (
                    <li key={point}>{point}</li>
                  ))}
                </ul>
              )}
              {stop.skills.length > 0 && (
                <ul className="chips" aria-label="Tools">
                  {stop.skills.map((skill) => (
                    <li key={skill}>{skill}</li>
                  ))}
                </ul>
              )}
              {stop.contact && (
                <button className="button dark" onClick={onHello}>
                  Say hello
                </button>
              )}
            </div>
          </div>
        </article>
      </div>
    </section>
  )
}

/** The car, seen from above. The sheet holds it at 48 headings, 8 to a row, starting at 0 degrees and turning clockwise. */
const HEADINGS = 48
const STEP = 360 / HEADINGS

function Car({ x, y, angle, size }) {
  const heading = (((angle % 360) + 360) % 360) / STEP
  const first = Math.floor(heading)
  const blend = heading - first
  const radians = (angle * Math.PI) / 180
  const lane = 7 * size
  const place = `translate(${x - Math.sin(radians) * lane} ${y + Math.cos(radians) * lane}) scale(${size})`
  return (
    <>
      <radialGradient id="beam" gradientUnits="userSpaceOnUse" cx="16" cy="0" r="92">
        <stop offset="0" stopColor="#ffe9b0" stopOpacity="0.75" />
        <stop offset="1" stopColor="#ffe9b0" stopOpacity="0" />
      </radialGradient>
      {/* The headlights only show where there is mountain to light up, never against the sky. */}
      <clipPath id="ground">
        <path d={`M${ridge.join(' L')} V900 H${ridge[0][0]}Z`} />
      </clipPath>
      <g clipPath="url(#ground)">
        <path d="M16 -6 L104 -26 Q114 0 104 26 L16 6Z" fill="url(#beam)" transform={`${place} rotate(${angle})`} />
      </g>
      <g transform={place}>
        <Heading index={first} turn={blend * STEP} />
        <Heading index={(first + 1) % HEADINGS} turn={(blend - 1) * STEP} opacity={blend} />
      </g>
    </>
  )
}

/** One picture from the sheet, turned the last few degrees by hand. */
const Heading = ({ index, turn, opacity }) => (
  <g transform={`rotate(${turn})`} opacity={opacity}>
    <svg x="-28" y="-28" width="56" height="56" viewBox={`${(index % 8) * 132} ${Math.floor(index / 8) * 132} 132 132`} overflow="hidden">
      <image href={carSheet} width="1056" height="792" />
    </svg>
  </g>
)

/** Where a post at `x` meets the ground: the uphill edge of the road just below `y`, or a post's length down where there is none. */
function roadside(x, y) {
  const below = route.filter((point) => Math.abs(point[0] - x) < 9 && point[1] > y)
  return Math.min(y + 34, ...below.map((point) => point[1] - 22))
}

/** A sign on two posts beside the road. The shifter does the same job for keyboards and screen readers. */
function RoadSign({ stop, active, onClick }) {
  const [left, top] = stop.board
  const width = stop.sign.length * 11.5 + 30
  const bottom = top + 38
  return (
    <g className={`road-sign ${active ? 'active' : ''}`} onClick={onClick}>
      {[left + width * 0.2, left + width * 0.8].map((x) => (
        <path key={x} d={`M${x} ${bottom} V${roadside(x, bottom)}`} />
      ))}
      <rect x={left} y={top} width={width} height="38" rx="6" />
      <text x={left + width / 2} y={top + 26} textAnchor="middle">
        {stop.sign}
      </text>
    </g>
  )
}
