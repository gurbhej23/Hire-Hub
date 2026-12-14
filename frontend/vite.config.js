import { createRequire } from 'module'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

const require = createRequire(import.meta.url)

const resolveOptional = (pkg) => {
  try {
    return require.resolve(pkg)
  } catch {
    return undefined
  }
}

const cookieEntry = resolveOptional('cookie')

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: cookieEntry ? { cookie: cookieEntry } : {},
    dedupe: ['react', 'react-dom', 'react-router', 'react-router-dom', 'cookie'],
  },
  optimizeDeps: {
    include: ['cookie'],
  },
})
