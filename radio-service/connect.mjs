// Signs in to Spotify once and stores the login in the radio service. Run again every six months.
import { spawnSync } from 'node:child_process'
import { randomUUID } from 'node:crypto'
import { createServer } from 'node:http'
import { createInterface } from 'node:readline/promises'

const redirect = 'http://127.0.0.1:8888/callback'
const scope = 'user-read-playback-state user-read-recently-played'

const ask = createInterface({ input: process.stdin, output: process.stdout })
const id = (await ask.question('Spotify Client ID: ')).trim()
const secret = (await ask.question('Spotify Client secret: ')).trim()
ask.close()

const state = randomUUID()
const query = new URLSearchParams({ client_id: id, response_type: 'code', redirect_uri: redirect, scope, state })
console.log(`\nOpen this address and approve it:\n\nhttps://accounts.spotify.com/authorize?${query}\n`)

const code = await new Promise((resolve, reject) => {
  const server = createServer((request, response) => {
    const { pathname, searchParams } = new URL(request.url, redirect)
    if (pathname !== '/callback' || searchParams.get('state') !== state) return response.writeHead(404).end()
    const approved = searchParams.get('code')
    response.end(approved ? 'Connected. You can close this tab.' : 'Not approved. You can close this tab.')
    server.close()
    if (approved) resolve(approved)
    else reject(new Error(`Spotify said: ${searchParams.get('error')}`))
  }).listen(8888, '127.0.0.1')
})

const response = await fetch('https://accounts.spotify.com/api/token', {
  method: 'POST',
  headers: { Authorization: `Basic ${btoa(`${id}:${secret}`)}` },
  body: new URLSearchParams({ grant_type: 'authorization_code', code, redirect_uri: redirect }),
})
const login = await response.json()
if (!response.ok) throw new Error(`Spotify said: ${login.error_description ?? login.error}`)

const secrets = { SPOTIFY_CLIENT_ID: id, SPOTIFY_CLIENT_SECRET: secret, SPOTIFY_REFRESH_TOKEN: login.refresh_token }
for (const [name, value] of Object.entries(secrets)) {
  const { status } = spawnSync(`npx wrangler secret put ${name}`, {
    cwd: import.meta.dirname,
    input: value,
    shell: true,
    stdio: ['pipe', 'inherit', 'inherit'],
  })
  if (status !== 0) throw new Error(`Could not store ${name}`)
}

const renew = new Date()
renew.setMonth(renew.getMonth() + 6)
console.log(`\nDone. Spotify ends this login around ${renew.toDateString()}. Run this again before then.`)
