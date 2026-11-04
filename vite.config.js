import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    // Solo en `npm run dev`: el backend no acepta CORS desde localhost,
    // así que el dev server reenvía /__api/* a fly.dev (ver src/config/api.js).
    proxy: {
      '/__api': {
        target: 'https://shopy-sale-v2.fly.dev',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/__api/, ''),
      },
    },
  },
})
