import { act, fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import App from './App.jsx'
import { currentStop, projects, stops } from './content.js'

vi.mock('./content.js', async (original) => ({ ...(await original()), radioUrl: 'https://radio.test/' }))
const song = { title: 'Night Drive', artist: 'Some Band', explicit: false, url: 'https://open.spotify.com/track/1' }
const radioSays = (answer) => vi.stubGlobal('fetch', vi.fn(answer))
beforeEach(() => radioSays(async () => Response.json(null)))
afterEach(() => vi.unstubAllGlobals())

const press = (name) => fireEvent.click(screen.getByRole('button', { name }))
const heading = (name) => screen.queryByRole('heading', { name })

test('picking a sign opens its panel and updates the link', () => {
  render(<App />)
  press('The gym')
  expect(heading('The gym')).toBeInTheDocument()
  expect(window.location.hash).toBe('#gym')
})

test('on phones, picking the open sign again closes its panel', () => {
  window.phone = true
  render(<App />)
  press('The gym')
  press('The gym')
  expect(heading('The gym')).not.toBeInTheDocument()
  expect(heading('Austin Domer')).toBeInTheDocument()
  expect(window.location.hash).toBe('')
})

test('on bigger screens, picking the open sign again keeps its panel', () => {
  render(<App />)
  press('The gym')
  press('The gym')
  expect(heading('The gym')).toBeInTheDocument()
})

test('the project pager wraps around', () => {
  render(<App />)
  press('Projects')
  expect(heading(projects[0].title)).toBeInTheDocument()
  press('Previous project')
  expect(heading(projects.at(-1).title)).toBeInTheDocument()
  press('Next project')
  expect(heading(projects[0].title)).toBeInTheDocument()
})

test('heading for the pass drives out of the city and up to the current job', () => {
  vi.useFakeTimers()
  render(<App />)
  press('Head for the pass')
  act(() => vi.advanceTimersByTime(1500))
  expect(heading(/Career/)).toBeInTheDocument()
  act(() => vi.advanceTimersByTime(6000))
  expect(heading(stops[currentStop].title)).toBeInTheDocument()
})

test('going back to the city during the drive cancels it', () => {
  vi.useFakeTimers()
  render(<App />)
  press('Head for the pass')
  act(() => vi.advanceTimersByTime(1000))
  press('City')
  act(() => vi.advanceTimersByTime(10000))
  expect(heading(/Austin/)).toBeInTheDocument()
})

test('with reduced motion the drive is skipped and gears jump', () => {
  window.reducedMotion = true
  render(<App />)
  press('Head for the pass')
  expect(heading(stops[currentStop].title)).toBeInTheDocument()
  const shifter = within(screen.getByRole('group', { name: 'Shift to a stop' }))
  stops.forEach((stop, i) => {
    fireEvent.click(shifter.getAllByRole('button')[i])
    expect(heading(stop.title)).toBeInTheDocument()
  })
  fireEvent.click(shifter.getByRole('button', { name: /Reverse/ }))
  expect(heading(/Austin/)).toBeInTheDocument()
})

test('#career opens the pass directly', () => {
  window.history.replaceState(null, '', '/#career')
  render(<App />)
  expect(heading(stops[currentStop].title)).toBeInTheDocument()
})

test('on phones the resume card waits for the car to stop, and its bar closes and opens it', () => {
  window.phone = true
  window.history.replaceState(null, '', '/#career')
  vi.useFakeTimers()
  render(<App />)
  const card = () => screen.getByRole('article', { hidden: true })
  expect(card()).not.toHaveAttribute('inert')

  press('Hide the details')
  expect(screen.getByRole('button', { name: 'Show the details' })).toHaveAttribute('aria-expanded', 'false')
  press('Show the details')
  expect(screen.getByRole('button', { name: 'Hide the details' })).toHaveAttribute('aria-expanded', 'true')

  press('Hide the details')
  press(/Gear 4/)
  expect(screen.getByRole('button', { name: 'Hide the details' })).toBeInTheDocument()

  press('Hide the details')
  press(/Gear 1/)
  act(() => vi.advanceTimersByTime(500))
  expect(card()).toHaveAttribute('inert')
  act(() => vi.advanceTimersByTime(6000))
  expect(card()).not.toHaveAttribute('inert')
  expect(heading(stops[0].title)).toBeInTheDocument()
  expect(screen.getByRole('button', { name: 'Hide the details' })).toBeInTheDocument()
})

test('on phones a released slider rolls to the nearest stop', () => {
  window.phone = true
  window.history.replaceState(null, '', '/#career')
  vi.useFakeTimers()
  render(<App />)
  const slider = screen.getByRole('slider')
  fireEvent.input(slider, { target: { value: '40' } })
  expect(screen.getByRole('article', { hidden: true })).toHaveAttribute('inert')
  act(() => void slider.dispatchEvent(new Event('change', { bubbles: true })))
  act(() => vi.advanceTimersByTime(6000))
  expect(slider).toHaveValue(String(stops[2].at))
  expect(screen.getByRole('article')).not.toHaveAttribute('inert')
})

test('on phones a swipe looks around the mountain while the car stays parked', () => {
  window.phone = true
  window.history.replaceState(null, '', '/#career')
  vi.useFakeTimers()
  render(<App />)
  const mountain = screen.getByRole('img', { name: /mountain road/ })
  const view = () => mountain.closest('.pass').style.getPropertyValue('--view-y')
  const parked = view()
  fireEvent.pointerDown(mountain, { isPrimary: true, clientY: 260 })
  fireEvent.pointerMove(mountain, { isPrimary: true, clientY: 200 })
  fireEvent.pointerUp(mountain, { isPrimary: true, clientY: 200 })
  act(() => vi.advanceTimersByTime(3000))
  expect(Number(view())).toBeGreaterThan(Number(parked))
  expect(screen.getByRole('slider')).toHaveValue(String(stops[currentStop].at))
  expect(heading(stops[currentStop].title)).toBeInTheDocument()

  // The card made room. Opening it brings the view back to the car.
  press('Show the details')
  act(() => vi.advanceTimersByTime(1000))
  expect(view()).toBe(parked)

  // A sign found by looking around can be tapped to drive there.
  fireEvent.click(screen.getByText(stops[1].sign))
  act(() => vi.advanceTimersByTime(6000))
  expect(heading(stops[1].title)).toBeInTheDocument()
})

test('the radio shows the current song and links to it', async () => {
  radioSays(async () => Response.json({ ...song, playing: true }))
  render(<App />)
  const radio = await screen.findByRole('link', { name: /Austin is playing\s*Night Drive Some Band/ })
  expect(radio).toHaveAttribute('href', song.url)
})

test('the radio says when a song is the last one played', async () => {
  radioSays(async () => Response.json({ ...song, playing: false }))
  render(<App />)
  expect(await screen.findByText(/Austin last played/)).toBeInTheDocument()
})

test.each([
  ['nothing to show', async () => Response.json(null)],
  ['an error page', async () => new Response('down', { status: 500 })],
  ['no connection', async () => Promise.reject(new TypeError('offline'))],
])('the radio hides on %s', async (_, answer) => {
  radioSays(answer)
  render(<App />)
  await act(async () => {})
  expect(fetch).toHaveBeenCalled()
  expect(screen.queryByRole('link')).not.toBeInTheDocument()
})

const pass = (pass_name, category, status, more) => ({ pass_id: pass_name, pass_name, category, status, snow_next_24h_in: 1.5, ...more })
const report = {
  generated_at: '2026-12-28T13:34:00+00:00',
  passes: [pass('Carson Pass', 'open', 'R-0'), pass('Donner Summit', 'chains', 'R-1', { snow_next_24h_in: null }), pass('Ebbetts Pass', 'closed', 'RC')],
  forecast_outcomes: { hit: 8, 'correct quiet day': 3, 'false alarm': 1 },
}

test('the pass report shows the score, and the worst passes first', async () => {
  radioSays(async (url) => Response.json(url === projects[0].report ? report : null))
  render(<App />)
  press('Projects')
  expect(await screen.findByText('11 of 12 correct')).toBeInTheDocument()
  expect(screen.getByText('1 false alarm')).toBeInTheDocument()
  expect(screen.getByText('0 missed')).toBeInTheDocument()
  const groups = [...document.querySelectorAll('.report dl div')].map((group) => [...group.children].map((part) => part.textContent))
  expect(groups).toEqual([
    ['Closed', 'Ebbetts 1.5'],
    ['Chains or snow tires', 'Donner n/a'],
    ['Open', 'Carson 1.5'],
  ])
  expect(screen.getByText('As of Dec 28, 5:34 AM PT')).toBeInTheDocument()
})

test('the pass report says so when it can’t be reached', async () => {
  radioSays(async () => new Response('down', { status: 500 }))
  render(<App />)
  press('Projects')
  expect(await screen.findByText(/can’t be reached/)).toBeInTheDocument()
  press('Next project')
  expect(heading(projects[1].title)).toBeInTheDocument()
  expect(screen.getByRole('button', { name: 'Next project' })).toHaveFocus()
})
