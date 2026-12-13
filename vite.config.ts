import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { escalaTexto } from './vite.escala-texto.ts'

export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss()],
  css: { postcss: { plugins: [escalaTexto()] } },
  resolve: { alias: { '@': new URL('./src', import.meta.url).pathname } },
})
