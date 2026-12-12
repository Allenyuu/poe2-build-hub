import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// base: './' 讓同一份 dist 可同時部署到 Vercel（根路徑）與 GitHub Pages（/<repo>/ 子路徑）
export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss()],
})
