import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import wgsl from '@vgpu/wgsl/loader-vite'

export default defineConfig({
  plugins: [wgsl(), react()],
  build: {
    target: 'es2020',
    chunkSizeWarningLimit: 1200,
    // Fonts stay files: the CSP allows font-src 'self' only, so inlined data: fonts are blocked.
    assetsInlineLimit: (file) => (file.endsWith('.woff2') || file.endsWith('.woff') ? false : undefined),
  },
})
