import { afterEach, beforeEach, expect, test, vi } from 'vitest'

const env = { SPOTIFY_CLIENT_ID: 'id', SPOTIFY_CLIENT_SECRET: 'secret', SPOTIFY_REFRESH_TOKEN: 'refresh' }
const track = (name) => ({
  type: 'track',
  name,
  explicit: false,
  artists: [{ name: 'One' }, { name: 'Two' }],
  external_urls: { spotify: `https://open.spotify.com/track/${name}` },
  album: { images: [{ url: 'big' }, { url: 'small' }] },
})
const nothing = () => new Response(null, { status: 204 })

let service
beforeEach(async () => {
  vi.resetModules()
  service = (await import('./worker.js')).default
  vi.spyOn(console, 'error').mockImplementation(() => {})
})
afterEach(() => vi.unstubAllGlobals())

function spotify({ player = nothing, login = () => Response.json({ access_token: 'a', expires_in: 3600 }) }) {
  vi.stubGlobal(
    'fetch',
    vi.fn(async (url) => {
      if (url.includes('/api/token')) return login()
      if (url.includes('recently-played')) return Response.json({ items: [{ track: track('Old') }] })
      return player()
    }),
  )
}
const ask = async () => (await service.fetch(new Request('https://radio.test/'), env)).json()

test('reports the song that is playing and reuses it for the next visitor', async () => {
  spotify({ player: () => Response.json({ is_playing: true, device: {}, item: track('Now') }) })
  expect(await ask()).toEqual({
    playing: true, title: 'Now', artist: 'One, Two', explicit: false, url: 'https://open.spotify.com/track/Now', cover: 'small',
  })
  await ask()
  expect(fetch).toHaveBeenCalledTimes(2)
})

test.each([
  ['Spotify is closed', nothing],
  ['the song is paused', () => Response.json({ is_playing: false, device: {}, item: track('Now') })],
  ['a podcast is on', () => Response.json({ is_playing: true, device: {}, item: null })],
])('falls back to the last song when %s', async (_, player) => {
  spotify({ player })
  expect(await ask()).toMatchObject({ playing: false, title: 'Old' })
})

test('a private session shares nothing', async () => {
  spotify({ player: () => Response.json({ is_playing: true, device: { is_private_session: true }, item: track('Now') }) })
  expect(await ask()).toBeNull()
})

test('an expired login gives null instead of an error page', async () => {
  spotify({ login: () => Response.json({ error: 'invalid_grant' }, { status: 400 }) })
  expect(await ask()).toBeNull()
  expect(console.error).toHaveBeenCalledWith(expect.stringContaining('invalid_grant'))
})
