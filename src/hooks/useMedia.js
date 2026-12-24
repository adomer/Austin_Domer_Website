import { useSyncExternalStore } from 'react'

const subscribe = (query) => (onChange) => {
  const media = window.matchMedia(query)
  media.addEventListener('change', onChange)
  return () => media.removeEventListener('change', onChange)
}

const queries = {
  reducedMotion: '(prefers-reduced-motion: reduce)',
  phone: '(max-width: 699px)', // the same width as the phone rules in the stylesheets
}
const subscribers = Object.fromEntries(Object.entries(queries).map(([name, query]) => [name, subscribe(query)]))

const useMedia = (name) => useSyncExternalStore(subscribers[name], () => window.matchMedia(queries[name]).matches)

export const useReducedMotion = () => useMedia('reducedMotion')
export const usePhone = () => useMedia('phone')
