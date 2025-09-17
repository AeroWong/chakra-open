import { defineConfig } from 'vitest/config'
import path from 'path'

export default defineConfig({
  test: {
    environment: 'jsdom',
    setupFiles: ['./tests/config/vitest.setup.ts'],
    include: ['tests/unit/**/*.{test,spec}.{js,ts,tsx}'],
    exclude: ['tests/e2e/**/*'],
    globals: true, // This makes expect available globally
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
})