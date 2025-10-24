import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
  define: {
    global: 'window',
  },
  plugins: [react()],
  server: {
    proxy: {
      '/api': {
        target: 'http://localhost:5204',
        changeOrigin: true,
        secure: false,
      },
      '/ws': {
        target: 'http://localhost:5204',
        changeOrigin: true,
        secure: false,
        ws: true,
      }
    }
  }
})