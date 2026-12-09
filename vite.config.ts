import { defineConfig } from 'vitest/config'

export default defineConfig({
  base: './',
  // Preact core, not React: the bundle stays small and ships no third-party
  // runtime strings that a host's secret scanner flags by mistake.
  esbuild: {
    jsx: 'automatic',
    jsxImportSource: 'preact',
  },
  // Only affects `vite preview` behind a tunnel or proxy; the static build
  // itself never relies on this.
  preview: {
    allowedHosts: ['.trycloudflare.com'],
  },
  test: {
    environment: 'node',
    include: ['src/**/*.test.ts'],
  },
})
