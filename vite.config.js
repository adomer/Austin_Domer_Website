import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  // The site lives at the domain root. Absolute paths keep it working on any address, such as /about/.
  // To host a build in a subfolder, run: npm run build -- --base=./
  base: '/',
  // firebase.json publishes the "build" folder.
  build: { outDir: 'build', assetsInlineLimit: 0 },
  test: { environment: 'jsdom', setupFiles: './src/test-setup.js' },
})
