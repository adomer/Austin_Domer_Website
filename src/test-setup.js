import '@testing-library/jest-dom/vitest'
import { afterEach, beforeEach, vi } from 'vitest'
import { cleanup } from '@testing-library/react'

// jsdom has no canvas, media queries or scrolling.
beforeEach(() => {
  window.reducedMotion = false
  window.phone = false
  window.matchMedia = (query) => ({
    get matches() {
      return query.includes('reduced-motion') ? window.reducedMotion : window.phone
    },
    addEventListener() {},
    removeEventListener() {},
  })
  HTMLCanvasElement.prototype.getContext = () => null
  window.scrollTo = vi.fn()
  window.history.replaceState(null, '', '/')
})

afterEach(() => {
  cleanup()
  vi.useRealTimers()
})

// Simulated fingers can't be captured, and asking throws.
Element.prototype.setPointerCapture = () => {}
