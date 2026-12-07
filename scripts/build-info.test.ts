/// <reference types="node" />
/**
 * Origen de los datos de la línea de versión (version-visible, design.md decisiones 1 y 2):
 * variables de Workers Builds, después Git y, sin ninguno, "local". La compilación no falla sin Git.
 */
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { afterAll, describe, expect, it, vi } from 'vitest'
import { formatVersionLine } from '../src/data/buildInfo.ts'
import { readGit, resolveBuildInfo } from './build-info.ts'

const NOW = new Date('2026-12-07T21:30:00Z')
const SHA = 'b62b5871c0ffee0000000000000000000000abcd'

describe('resolveBuildInfo', () => {
  it('con las variables de Workers Builds en main: número, commit corto y fecha, sin preguntar a Git', () => {
    const git = vi.fn(() => ({ commit: 'ffffffff', branch: 'otra' }))
    const info = resolveBuildInfo({ version: '0.2.4', env: { WORKERS_CI_COMMIT_SHA: SHA, WORKERS_CI_BRANCH: 'main' }, git, now: NOW })
    expect(info).toEqual({ version: '0.2.4', commit: 'b62b587', branch: 'main', date: '2026-12-07' })
    expect(git).not.toHaveBeenCalled()
    expect(formatVersionLine(info, 'es')).toBe('v0.2.4 · b62b587 · 7 dic 2026')
  })

  it('con las variables de Workers Builds en otra rama: la línea lleva la rama antes del commit', () => {
    const info = resolveBuildInfo({ version: '0.2.4', env: { WORKERS_CI_COMMIT_SHA: '506ffa9d00', WORKERS_CI_BRANCH: 'feature/pista-sql' }, git: () => null, now: NOW })
    expect(formatVersionLine(info, 'es')).toBe('v0.2.4 · feature/pista-sql · 506ffa9 · 7 dic 2026')
  })

  it('sin las variables: el commit y la rama salen de Git', () => {
    const info = resolveBuildInfo({ version: '0.2.4', env: {}, git: () => ({ commit: SHA, branch: 'feature/version-visible' }), now: NOW })
    expect(info).toEqual({ version: '0.2.4', commit: 'b62b587', branch: 'feature/version-visible', date: '2026-12-07' })
  })

  it('las variables vacías cuentan como ausentes', () => {
    const info = resolveBuildInfo({ version: '0.2.4', env: { WORKERS_CI_COMMIT_SHA: '', WORKERS_CI_BRANCH: ' ' }, git: () => ({ commit: SHA, branch: 'main' }), now: NOW })
    expect(formatVersionLine(info, 'es')).toBe('v0.2.4 · b62b587 · 7 dic 2026')
  })

  it('sin variables y sin Git: la línea "local"', () => {
    const info = resolveBuildInfo({ version: '0.2.4', env: {}, git: () => null, now: NOW })
    expect(info).toEqual({ version: '0.2.4', commit: null, branch: null, date: '2026-12-07' })
    expect(formatVersionLine(info, 'es')).toBe('v0.2.4 · local')
    expect(formatVersionLine(info, 'en')).toBe('v0.2.4 · local')
  })

  it('la fecha es el día en UTC', () => {
    const info = resolveBuildInfo({ version: '0.2.4', env: { WORKERS_CI_COMMIT_SHA: SHA, WORKERS_CI_BRANCH: 'main' }, git: () => null, now: new Date('2026-12-07T23:59:59-05:00') })
    expect(info.date).toBe('2026-12-08')
  })
})

describe('readGit', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'sin-git-'))
  afterAll(() => fs.rmSync(dir, { recursive: true, force: true }))

  it('en este repositorio da un commit completo', () => {
    const g = readGit(process.cwd())
    expect(g?.commit).toMatch(/^[0-9a-f]{40}$/)
  })

  it('fuera de un repositorio devuelve null sin lanzar', () => {
    expect(readGit(dir)).toBeNull()
  })
})
