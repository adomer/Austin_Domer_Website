// Answers one question for the website: what is on Austin's Spotify right now?
// The Spotify login stays here as secrets, so it never reaches a visitor's browser.
const API = 'https://api.spotify.com/v1/me/player'
const FRESH_MS = 15_000

// Kept between requests while this copy of the service stays awake, so many visitors cost few Spotify calls.
let token = { value: '', until: 0 }
let latest = { body: null, until: 0 }

export default {
  async fetch(request, env) {
    if (request.method !== 'GET') return new Response(null, { status: 405 })
    if (Date.now() >= latest.until) {
      let body = null
      try {
        body = await whatsOn(env)
      } catch (error) {
        // The site hides the radio on null. The reason shows up in the service's logs.
        console.error(error.message)
      }
      latest = { body, until: Date.now() + FRESH_MS }
    }
    return Response.json(latest.body, {
      headers: { 'Access-Control-Allow-Origin': '*', 'Cache-Control': 'public, max-age=15' },
    })
  },
}

/** The track that is playing, else the last one played, else null. A private session always gives null. */
export async function whatsOn(env) {
  const headers = { Authorization: `Bearer ${await accessToken(env)}` }
  const player = await get(API, headers)
  if (player?.device?.is_private_session) return null
  const current = player?.is_playing && describe(player.item, true)
  if (current) return current
  const recent = await get(`${API}/recently-played?limit=1`, headers)
  return describe(recent?.items?.[0]?.track, false)
}

async function get(url, headers) {
  const response = await fetch(url, { headers })
  if (response.status === 204) return null // nothing is open
  if (!response.ok) throw new Error(`Spotify answered ${response.status} for ${url}`)
  return response.json()
}

async function accessToken(env) {
  if (Date.now() < token.until) return token.value
  const response = await fetch('https://accounts.spotify.com/api/token', {
    method: 'POST',
    headers: { Authorization: `Basic ${btoa(`${env.SPOTIFY_CLIENT_ID}:${env.SPOTIFY_CLIENT_SECRET}`)}` },
    body: new URLSearchParams({ grant_type: 'refresh_token', refresh_token: env.SPOTIFY_REFRESH_TOKEN }),
  })
  const answer = await response.json()
  if (!response.ok) throw new Error(`Spotify login failed: ${answer.error}. If it says invalid_grant, run connect.mjs again.`)
  token = { value: answer.access_token, until: Date.now() + (answer.expires_in - 60) * 1000 }
  return token.value
}

/** Podcasts and local files have no track page to link to, so they are skipped. */
function describe(track, playing) {
  if (track?.type !== 'track' || !track.external_urls?.spotify) return null
  return {
    playing,
    title: track.name,
    artist: track.artists.map((artist) => artist.name).join(', '),
    explicit: track.explicit,
    url: track.external_urls.spotify,
    cover: track.album.images.at(-1)?.url,
  }
}
