import { useEffect, useState } from 'react'

/** The latest pass report, undefined while it loads, or null when it can't be reached. */
export function useReport(url) {
  const [report, setReport] = useState()

  useEffect(() => {
    const stop = new AbortController()
    const load = async () => {
      try {
        const response = await fetch(url, { signal: stop.signal })
        setReport(response.ok ? await response.json() : null)
      } catch {
        if (!stop.signal.aborted) setReport(null)
      }
    }
    load()
    return () => stop.abort()
  }, [url])

  return report
}
