import { useEffect, useRef, useState } from 'react'
import { email, github, intro, projects, signs } from '../content.js'
import street from '../art/city-street.webp'
import car from '../art/city-car.webp'
import carEdge from '../art/city-car-edge.webp'
import PassReport from '../PassReport.jsx'
import CityRain from './CityRain.jsx'
import CityRoad from './CityRoad.jsx'
import { usePhone } from '../hooks/useMedia.js'
import { toScreen } from './cityRoadShape.js'

// The arrow boards around the bend: left, top and glow size, in percent of the drawing. They light up one after another.
const bendLights = [21, 24.4, 27.8, 31.2, 34.6].map((z) => {
  const [x, y, scale] = toScreen(5.3, z, 1.35)
  return [x * 100, y * 160, scale * 2.4 * 100]
})

export default function City({ sign: id, leaving, still, onSign, onLeave }) {
  const sign = signs.find((s) => s.id === id)
  const parked = id !== 'start'
  const story = useRef(null)
  const phone = usePhone()

  // On phones the signs can be scrolled into view with the panel partly above the screen.
  useEffect(() => {
    if (parked) story.current.scrollIntoView?.({ block: 'nearest', behavior: still ? 'auto' : 'smooth' })
  }, [id, parked, still])

  return (
    <section className={`city ${leaving ? 'leaving' : ''}`} style={{ '--sign': sign.color }} inert={leaving}>
      <div className="scene">
        <div className="stage">
          <img className="layer" src={street} alt="" />
          <div className="layer haze" />
          <div className="layer glow" />
          {bendLights.map(([left, top, size], i) => (
            <span key={left} className="bend-light" style={{ left: `${left}%`, top: `${top}%`, width: `${size}%`, animationDelay: `${i * 0.16}s` }} />
          ))}
          <CityRoad speed={leaving ? 2.6 : parked ? 0 : 1} still={still} />
          <div className={`layer car-rear ${parked ? 'parked' : ''}`}>
            <div className="idle">
              <img src={car} alt="Rear of a blue 2005-style rally sedan on a wet road at the edge of town, two pugs in the back window" />
              <div className="edge" style={{ maskImage: `url("${carEdge}")` }} />
              <div className="brake" />
            </div>
          </div>
        </div>
        <CityRain still={still} />
      </div>

      <div className="city-ui">
        <div className="story" ref={story} aria-live="polite">
          {parked ? <Panel key={id} sign={sign} /> : <Hero />}
          <button className={`button primary ${parked ? 'wide-only' : ''}`} onClick={onLeave}>
            Head for the pass
          </button>
        </div>
        <div className="signs" role="group" aria-label="Pick a sign">
          {signs.map((s, i) => (
            // On phones, picking the open sign again closes its panel. Bigger screens keep it open.
            <button key={s.id} className="sign" style={{ '--color': s.color }} aria-pressed={s.id === id} onClick={() => onSign(s.id === id && phone ? 'start' : s.id)}>
              <svg className="tube" viewBox="0 0 260 62" preserveAspectRatio="none" aria-hidden="true">
                {/* Every other arrow points right. The wide, faint copies are the glow on phones. */}
                {[13.5, 11, 8.5, 6, 4.5, 0].map((width) => (
                  <path key={width} className={width ? 'halo' : 'line'} strokeWidth={width || undefined} d={i % 2 ? 'M8 7H224L252 31L224 55H8Z' : 'M252 7H36L8 31L36 55H252Z'} />
                ))}
              </svg>
              <svg className="icon" viewBox="0 0 32 32" aria-hidden="true">
                <path d={s.icon} />
                {s.iconSolid && <path className="solid" d={s.iconSolid} />}
                {s.iconDark && <path className="dark" d={s.iconDark} />}
              </svg>
              <span>{s.label}</span>
            </button>
          ))}
        </div>
      </div>
    </section>
  )
}

const Hero = () => (
  <>
    <h1>
      Austin <br />
      Domer
    </h1>
    <p className="intro">{intro}</p>
  </>
)

function Panel({ sign }) {
  if (sign.projects) return <Projects />
  return (
    <article className={`panel ${sign.portrait ? 'wide' : ''}`}>
      {sign.photo && <img className="picture photo" src={sign.photo.src} alt={sign.photo.alt} />}
      {sign.art && (
        <div className="picture drawing">
          {sign.art.map((src) => (
            <img key={src} src={src} alt="" />
          ))}
        </div>
      )}
      <div className="words">
        {sign.portrait && <img className="portrait" src={sign.portrait.src} alt={sign.portrait.alt} />}
        <h2>{sign.label}</h2>
        <p>{sign.text}</p>
        {sign.contact && <Contact />}
      </div>
    </article>
  )
}

function Projects() {
  const [{ index, last }, setPage] = useState({ index: 0 })
  const project = projects[index]
  const step = (by) => setPage({ index: (index + by + projects.length) % projects.length, last: by })
  // The report is a different panel, so the pressed button is made anew. autoFocus keeps the keyboard on it.
  const pager = (
    <div className="pager">
      <button onClick={() => step(-1)} aria-label="Previous project" autoFocus={last === -1}>
        <Chevron flip />
      </button>
      <span>
        {index + 1} of {projects.length}
      </span>
      <button onClick={() => step(1)} aria-label="Next project" autoFocus={last === 1}>
        <Chevron />
      </button>
    </div>
  )
  if (project.report) return <PassReport project={project} pager={pager} />

  return (
    <article className="panel">
      <img className="picture" src={project.image} alt={project.alt} />
      <div className="words">
        <h2>{project.title}</h2>
        <p>{project.text}</p>
        <p className="links">
          {project.links.map((link) => (
            <a key={link.href} href={link.href} target="_blank" rel="noreferrer">
              {link.label}
            </a>
          ))}
        </p>
        {pager}
      </div>
    </article>
  )
}

const Chevron = ({ flip }) => (
  <svg viewBox="0 0 24 24" aria-hidden="true" style={flip && { transform: 'scaleX(-1)' }}>
    <path d="M9 5 L16 12 L9 19" />
  </svg>
)

const Contact = () => (
  <p className="links">
    <a href={`mailto:${email}`}>{email}</a>
    <a href={github} target="_blank" rel="noreferrer">
      GitHub
    </a>
  </p>
)
