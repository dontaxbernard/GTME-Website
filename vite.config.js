import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import wgsl from '@vgpu/wgsl/loader-vite'

export default defineConfig({
  plugins: [wgsl(), react()],
  build: {
    target: 'es2020',
    chunkSizeWarningLimit: 1200,
  },
})
