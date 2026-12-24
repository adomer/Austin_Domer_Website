import { useEffect, useState } from 'react'
import { coverColor } from '../coverColor.js'

const SIZE = 32

/** The main color of the artwork at `url`, or null while there is none to use. */
export function useCoverColor(url) {
  const [color, setColor] = useState(null)

  useEffect(() => {
    let current = true
    const use = (value) => current && setColor(value)
    if (!url) {
      use(null)
      return undefined
    }
    const image = new Image()
    image.crossOrigin = 'anonymous' // lets the page read the pixels
    image.onload = () => {
      try {
        const canvas = document.createElement('canvas')
        canvas.width = canvas.height = SIZE
        const ctx = canvas.getContext('2d')
        ctx.drawImage(image, 0, 0, SIZE, SIZE)
        use(coverColor(ctx.getImageData(0, 0, SIZE, SIZE).data))
      } catch {
        use(null) // unreadable artwork just means the usual lights
      }
    }
    image.onerror = () => use(null)
    image.src = url
    return () => {
      current = false
    }
  }, [url])

  return color
}
