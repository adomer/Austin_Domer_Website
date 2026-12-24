import { expect, test } from 'vitest'
import { coverColor } from './coverColor.js'

const artwork = (...parts) => parts.flatMap(([count, r, g, b]) => Array(count).fill([r, g, b, 255])).flat()
const channels = (color) => color.match(/\d+/g).map(Number)

test('finds the strong color in a mostly gray cover', () => {
  const [r, g, b] = channels(coverColor(artwork([800, 90, 90, 92], [200, 200, 20, 30])))
  expect(r).toBeGreaterThan(200)
  expect(g).toBeLessThan(120)
  expect(b).toBeLessThan(120)
})

test('picks the larger of two colors', () => {
  const [r, g, b] = channels(coverColor(artwork([600, 20, 160, 60], [300, 200, 40, 160])))
  expect(g).toBeGreaterThan(Math.max(r, b))
})

test('brightens a dark blue enough to read', () => {
  const [r, g, b] = channels(coverColor(artwork([1000, 10, 10, 90])))
  expect(b).toBeGreaterThan(220)
  expect(Math.min(r, g)).toBeGreaterThan(80)
})

test('gives nothing for black and white', () => {
  expect(coverColor(artwork([500, 0, 0, 0], [500, 250, 250, 250]))).toBeNull()
})
