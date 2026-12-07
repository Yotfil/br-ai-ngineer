import react from '@vitejs/plugin-react'
import { readFileSync } from 'node:fs'
import { defineConfig } from 'vitest/config'
import { readGit, resolveBuildInfo } from './scripts/build-info.ts'
import { contentWatcher } from './scripts/vite-content-watcher.ts'

const root = import.meta.dirname
const pkg = JSON.parse(readFileSync(`${root}/package.json`, 'utf8')) as { version: string }

/** Línea de versión (version-visible, design.md decisión 2): se fija al compilar, la app no pide nada en ejecución. */
const buildInfo = resolveBuildInfo({ version: pkg.version, env: process.env, git: () => readGit(root), now: new Date() })

export default defineConfig({
  plugins: [react(), contentWatcher()],
  define: { __BUILD_INFO__: JSON.stringify(buildInfo) },
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
    include: ['src/**/*.test.{ts,tsx}', 'scripts/**/*.test.ts'],
    css: { modules: { classNameStrategy: 'non-scoped' } },
  },
})
