import { useCallback, useEffect, useRef, useState } from 'react'
import { name, radioUrl, signs } from './content.js'
import { useCoverColor } from './hooks/useCoverColor.js'
import { useRadio } from './hooks/useRadio.js'
import { useReducedMotion } from './hooks/useMedia.js'
import Radio from './Radio.jsx'
import './styles/light.css'
import City from './scenes/City.jsx'
import Pass, { preloadPass } from './scenes/Pass.jsx'

const LEAVE_MS = 1450

/** #career opens the pass, #projects and friends open the city at that sign. */
function readHash() {
  const id = window.location.hash.slice(1)
  if (id === 'career') return { scene: 'pass', sign: 'start' }
  return { scene: 'city', sign: signs.some((s) => s.id === id) ? id : 'start' }
}

export default function App() {
  const reduced = useReducedMotion()
  const track = useRadio(radioUrl)
  const light = useCoverColor(track?.cover)
  const [{ scene, sign }, setPlace] = useState(readHash)
  // True when the car should climb from the bottom instead of already being parked.
  const [climb, setClimb] = useState(false)
  const timer = useRef(0)
  const main = useRef(null)
  const lastScene = useRef(scene)

  const show = useCallback((place) => {
    clearTimeout(timer.current)
    setPlace((now) => ({ ...now, ...place }))
  }, [])

  useEffect(() => {
    const onHash = () => {
      setClimb(false)
      show(readHash())
    }
    window.addEventListener('hashchange', onHash)
    window.addEventListener('popstate', onHash)
    return () => {
      window.removeEventListener('hashchange', onHash)
      window.removeEventListener('popstate', onHash)
      clearTimeout(timer.current)
    }
  }, [show])

  const setHash = (id) => window.history.pushState(null, '', id ? `#${id}` : window.location.pathname + window.location.search)

  const goCareer = () => {
    if (scene !== 'city') return
    setHash('career')
    if (reduced) {
      setClimb(false)
      show({ scene: 'pass' })
      return
    }
    show({ scene: 'leaving' })
    preloadPass()
    timer.current = setTimeout(() => {
      setClimb(true)
      show({ scene: 'pass' })
    }, LEAVE_MS)
  }

  const goCity = (id = 'start') => {
    setHash(id === 'start' ? '' : id)
    show({ scene: 'city', sign: id })
  }

  // The button that was pressed goes away with its scene, so hand keyboard focus to the new one.
  useEffect(() => {
    if (lastScene.current === scene) return
    lastScene.current = scene
    main.current.focus({ preventScroll: true })
    window.scrollTo(0, 0)
  }, [scene])

  const inCity = scene === 'city' || scene === 'leaving'

  return (
    <div className={`site ${inCity ? 'in-city' : 'on-pass'} ${light ? 'lit' : ''}`} style={light ? { '--song': light } : undefined}>
      <header className="top">
        {/* The start view already has the name in neon. */}
        <button className={`name ${scene === 'city' && sign === 'start' ? 'spare' : ''}`} onClick={() => goCity()}>
          {name}
        </button>
        <Radio track={track} />
        <nav aria-label="Main">
          <button aria-current={scene === 'city' ? 'page' : undefined} onClick={() => goCity()}>
            City
          </button>
          <button aria-current={scene !== 'city' ? 'page' : undefined} onClick={goCareer}>
            Career
          </button>
        </nav>
      </header>
      <main ref={main} tabIndex={-1}>
        {inCity && <City sign={sign} leaving={scene === 'leaving'} still={reduced} onSign={goCity} onLeave={goCareer} />}
        {scene === 'pass' && <Pass climb={climb} still={reduced} onCity={() => goCity()} onHello={() => goCity('hello')} />}
      </main>
    </div>
  )
}
