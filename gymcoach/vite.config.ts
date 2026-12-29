import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
export default defineConfig({
  base: './', plugins: [react()],
  build: { target: 'chrome111', sourcemap: false, chunkSizeWarningLimit: 9000 },
  server: { fs: { allow: ['..'] } },
  test: { include: ['src/**/*.test.ts'], environment: 'node' }
})
