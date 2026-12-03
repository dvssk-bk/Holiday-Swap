import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Relative base keeps the build working both at the domain root
// and under GitHub Pages project paths (/repository-name/).
export default defineConfig({
  base: './',
  plugins: [react()],
  server: {
    port: 5173,
  },
  build: {
    sourcemap: false,
  },
})
