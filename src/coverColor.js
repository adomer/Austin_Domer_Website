// Turns album artwork into one neon color for the lights.
const HUES = 36
const NIGHT = [7, 20, 28] // --night, the darkest thing the color has to stand out against

/** `pixels` is RGBA data. Gives an "rgb(…)" string, or null when the artwork has no clear color, such as black and white. */
export function coverColor(pixels) {
  const bins = Array.from({ length: HUES }, () => ({ weight: 0, x: 0, y: 0, saturation: 0 }))
  for (let i = 0; i < pixels.length; i += 4) {
    const [hue, saturation, chroma] = toHue(pixels[i], pixels[i + 1], pixels[i + 2])
    if (chroma < 0.15) continue
    const bin = bins[Math.floor((hue / 360) * HUES) % HUES]
    bin.weight += chroma
    bin.x += chroma * Math.cos((hue * Math.PI) / 180)
    bin.y += chroma * Math.sin((hue * Math.PI) / 180)
    bin.saturation += chroma * saturation
  }
  // Score each hue together with its neighbors, so a shade on the edge of two bins isn't split.
  const near = (i) => [bins.at(i - 1), bins[i], bins[(i + 1) % HUES]]
  const sum = (group, key) => group.reduce((total, bin) => total + bin[key], 0)
  const best = bins.map((_, i) => near(i)).reduce((a, b) => (sum(b, 'weight') > sum(a, 'weight') ? b : a))
  const weight = sum(best, 'weight')
  if (weight / (pixels.length / 4) < 0.02) return null

  const hue = ((Math.atan2(sum(best, 'y'), sum(best, 'x')) * 180) / Math.PI + 360) % 360
  const saturation = Math.max(0.75, sum(best, 'saturation') / weight)
  let lightness = 0.6
  while (contrast(toRgb(hue, saturation, lightness), NIGHT) < 5.5) lightness += 0.02
  return `rgb(${toRgb(hue, saturation, lightness).join(', ')})`
}

function toHue(r, g, b) {
  const max = Math.max(r, g, b) / 255
  const min = Math.min(r, g, b) / 255
  const chroma = max - min
  if (!chroma) return [0, 0, 0]
  const sector =
    max === r / 255 ? (g - b) / 255 / chroma + 6 : max === g / 255 ? (b - r) / 255 / chroma + 2 : (r - g) / 255 / chroma + 4
  return [(sector * 60) % 360, chroma / (1 - Math.abs(max + min - 1)), chroma]
}

function toRgb(h, s, l) {
  const channel = (n) => {
    const k = (n + h / 30) % 12
    return Math.round(255 * (l - s * Math.min(l, 1 - l) * Math.max(-1, Math.min(k - 3, 9 - k, 1))))
  }
  return [channel(0), channel(8), channel(4)]
}

function luminance(rgb) {
  const [r, g, b] = rgb.map((value) => {
    const v = value / 255
    return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

const contrast = (a, b) => (luminance(a) + 0.05) / (luminance(b) + 0.05)
