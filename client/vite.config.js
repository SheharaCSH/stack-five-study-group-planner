import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/api': 'http://localhost:5000',
    },
  },
  // Unit tests (npm test). Vitest is the Jest-compatible test runner for Vite:
  // test(), expect() and the React Testing Library work the same way as in the Jest lecture.
  test: {
    environment: 'jsdom', // virtual browser DOM for render()
    globals: true, // use test / expect / describe without importing them (like Jest)
    setupFiles: './tests/setup.js',
    include: ['tests/**/*.test.{js,jsx}'],
    reporters: ['verbose'], // list every test name in the result
  },
})
