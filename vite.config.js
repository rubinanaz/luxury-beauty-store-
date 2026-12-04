import { statSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

const rootDir = dirname(fileURLToPath(import.meta.url))
const logoPath = resolve(rootDir, 'public/uploads/logo.png')

/** Bust browser cache when `public/uploads/logo.png` is replaced (same filename). */
function logoCacheVersion() {
  try {
    return String(statSync(logoPath).mtimeMs)
  } catch {
    return '1'
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    {
      name: 'logo-cache-bust',
      transformIndexHtml(html) {
        const v = logoCacheVersion()
        return html.replace(/\/uploads\/logo\.png/g, `/uploads/logo.png?v=${v}`)
      },
    },
  ],
  define: {
    __LOGO_VERSION__: JSON.stringify(logoCacheVersion()),
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('firebase')) return 'firebase'
          if (id.includes('framer-motion')) return 'motion'
          if (id.includes('react-router-dom')) return 'router'
          if (id.includes('node_modules')) return 'vendor'
          return undefined
        },
      },
    },
  },
})
