import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    proxy: { 
      '/verbs': 'http://localhost:3000',
      '/frontend': 'http://localhost:3000',
      '/quiz/verbs': 'http://localhost:3000',
    }
  }
})
