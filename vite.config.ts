import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// BASE_PATH=/ayaasteya/ for the GitHub Pages project site; '/' everywhere else.
const base = process.env.BASE_PATH ?? '/'
if (!base.startsWith('/') || !base.endsWith('/')) throw new Error(`BASE_PATH must start and end with "/": ${base}`)

export default defineConfig({
  base,
  plugins: [react()],
})
