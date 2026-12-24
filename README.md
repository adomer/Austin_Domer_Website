# austindomer.dev

A neon city of projects and hobbies, and a mountain pass for the career. Built with React and Vite.

## Run it

Needs Node 20.19 or newer.

```
npm install
npm run dev      # work on it at http://localhost:5173
npm test
npm run build    # writes the finished site to build/
```

## Change the words

All text, links, projects, signs and career stops are in `src/content.js`.

- A new project is one more entry in `projects`.
- A new role is one more entry in `stops`. `at` is how far up the road it sits, from 0 to 100, and `currentStop` is where the car parks. The shifter has room for five stops plus reverse.

Every sign has its own link, such as `/#projects` or `/#the-pugs`. The career page is `/#career`.

## Turn on the radio

The top bar can show what's playing on Spotify, or the last song played. It stays hidden until this is set up. Your Spotify login lives in a small Cloudflare service (`radio-service/`), never in the website itself.

You need Spotify Premium, which Spotify requires for its developer apps, a free Cloudflare account, and Node 22.19 or newer.

1. In the [Spotify dashboard](https://developer.spotify.com/dashboard), create an app with the Web API ticked and the redirect address `http://127.0.0.1:8888/callback`. Keep its Client ID and Client secret at hand.
2. In a terminal:

   ```
   cd radio-service
   npx wrangler login
   npx wrangler deploy
   node connect.mjs
   ```

   `deploy` prints the service's address, and `connect.mjs` asks for the two Spotify values and stores the login.
3. Open the service's address. It should show the current or last song. It shows `null` in a private session or if the login failed (`npx wrangler tail` gives the reason).
4. Paste the address between the quotes of `radioUrl` in `src/content.js`, then build and publish.

The strongest color in the album artwork also lights the start view and the sky on the pass. Black-and-white covers keep the usual pink.

Spotify ends the login after six months. The radio then hides itself until you run `node connect.mjs` again. A Spotify private session is never shown while it is on.

## Publish it

`firebase.json` publishes `build/` and sets the security headers. The `Content-Security-Policy` line lists every outside address the site may load from, so if you change `radioUrl` or add an outside image, font, or script, add its address there too. From a folder that is linked to the Firebase project:

```
npm run build
firebase deploy --only hosting
```

If this folder isn't linked yet, copy the hidden `.firebaserc` file over from the old site's folder, or run `firebase use --add` and pick the project.

## How it fits together

- `src/App.jsx` decides which scene is showing and runs the drive between them.
- `src/scenes/` holds the city and the pass.
- `src/Radio.jsx` is the car stereo in the top bar, fed by `radio-service/worker.js`.
- `src/coverColor.js` picks the light's color from the artwork, and `src/styles/light.css` shines it on the scenes.
- `src/art/` holds the artwork: painted WebP images for the street, the car and the pass. `src/scenes/cityRoadShape.js` describes the painted road, so traffic and the bend lights follow it. `pass-car.webp` is the car at 48 headings, and `route.json` is the road it follows.
- Visitors who ask their device for less motion skip the drive and see still scenes.
