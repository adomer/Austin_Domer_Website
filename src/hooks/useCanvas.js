import { useEffect, useRef } from 'react'

/**
 * Runs `draw(ctx, { width, height, dt })` every frame on a canvas that fills its box.
 * With `still` set it draws one frame, and again only when the size changes.
 */
export function useCanvas(draw, still) {
  const canvasRef = useRef(null)
  const drawRef = useRef(draw)
  useEffect(() => {
    drawRef.current = draw
  })

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    if (!ctx) return undefined
    let frame = 0
    let last = performance.now()

    const paint = (now) => {
      const dt = Math.min(0.05, Math.max(0, now - last) / 1000)
      last = now
      const width = canvas.clientWidth
      const height = canvas.clientHeight
      const ratio = Math.min(2, window.devicePixelRatio || 1)
      const pixelWidth = Math.round(width * ratio)
      const pixelHeight = Math.round(height * ratio)
      if (canvas.width !== pixelWidth || canvas.height !== pixelHeight) {
        canvas.width = pixelWidth
        canvas.height = pixelHeight
      }
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0)
      ctx.clearRect(0, 0, width, height)
      if (width && height) drawRef.current(ctx, { width, height, dt })
    }

    if (still) {
      const observer = new ResizeObserver(() => paint(performance.now()))
      observer.observe(canvas)
      return () => observer.disconnect()
    }
    const loop = (now) => {
      paint(now)
      frame = requestAnimationFrame(loop)
    }
    frame = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(frame)
  }, [still])

  return canvasRef
}
