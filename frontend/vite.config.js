import { defineConfig } from 'vite'
import { reactRouter } from "@react-router/dev/vite";
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react(),
  tailwindcss()],
})
