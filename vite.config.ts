import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import content from './content.plugin.ts'
import api from './api.plugin.ts'

export default defineConfig({
  plugins: [react(), content(), api()],
})
