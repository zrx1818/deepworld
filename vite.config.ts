import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'

// Local development only: the app reads its content from the live
// site through these proxies, so nothing from it is copied into the repo.
const upstream = { target: 'https://el-ehsan.org', changeOrigin: true, secure: true }

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    proxy: {
      '/api': upstream,
    },
  },
})
