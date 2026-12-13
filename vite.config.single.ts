import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { escalaTexto } from './vite.escala-texto.ts'

/* Build de una sola página para publicarlo como Artifact: IIFE, todo en un archivo y las imágenes en línea. */
export default defineConfig({
  plugins: [react(), tailwindcss()],
  css: { postcss: { plugins: [escalaTexto()] } },
  resolve: { alias: { '@': new URL('./src', import.meta.url).pathname } },
  build: {
    outDir: 'dist-single',
    assetsInlineLimit: 100_000_000,
    cssCodeSplit: false,
    rollupOptions: {
      input: 'src/main.tsx',
      output: { format: 'iife', inlineDynamicImports: true, entryFileNames: 'app.js', assetFileNames: '[name][extname]' },
    },
  },
})
