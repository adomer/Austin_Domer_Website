import { useEffect, useState } from 'react'

const EVERY_MS = 30_000

/** What the radio service last reported, or null when there is nothing to show. */
export function useRadio(url) {
  const [track, setTrack] = useState(null)

  useEffect(() => {
    if (!url) return
    const stop = new AbortController()
    const check = async () => {
      if (document.hidden) return
      try {
        const response = await fetch(url, { signal: stop.signal })
        setTrack(response.ok ? await response.json() : null)
      } catch {
        if (!stop.signal.aborted) setTrack(null)
      }
    }
    check()
    const timer = setInterval(check, EVERY_MS)
    document.addEventListener('visibilitychange', check)
    return () => {
      stop.abort()
      clearInterval(timer)
      document.removeEventListener('visibilitychange', check)
    }
  }, [url])

  return track
}
