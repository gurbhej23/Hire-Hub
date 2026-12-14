import path from 'path'
import { fileURLToPath } from 'url'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      cookie: path.resolve(__dirname, 'node_modules/cookie/dist/index.js'),
    },
    dedupe: ['react', 'react-dom', 'react-router', 'react-router-dom', 'cookie'],
  },
  optimizeDeps: {
    include: ['cookie'],
  },
})
