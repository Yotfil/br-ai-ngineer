/**
 * Línea de versión (version-visible; specs/app-shell, "Versión visible"). Los datos de la compilación se fijan aquí;
 * de dónde salen se prueba en scripts/build-info.test.ts. Lo que jsdom no puede comprobar (que la línea no tape
 * ningún tema a la vista) se verifica en el navegador.
 */
import { fireEvent, screen, within } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { BuildInfo } from '../data/buildInfo.ts'
import i18n from '../i18n/index.ts'
import { mockMedia, renderApp } from './renderApp.tsx'

const build = vi.hoisted(() => ({ info: null as BuildInfo | null }))
vi.mock('../data/buildInfo.ts', async (importOriginal) => {
  const mod = await importOriginal<typeof import('../data/buildInfo.ts')>()
  return {
    ...mod,
    get BUILD_INFO() {
      return build.info
    },
  }
})

const PROD: BuildInfo = { version: '0.2.4', commit: 'b62b587', branch: 'main', date: '2026-12-07' }

const sideNav = () => screen.getAllByRole('navigation', { name: /Pistas|Tracks/ }).find((n) => !n.querySelector('[data-testid="carousel"]'))!
const lineIn = (el: HTMLElement) => within(el).queryByTestId('version-line')

beforeEach(() => {
  localStorage.clear()
  mockMedia()
  build.info = PROD
  void i18n.changeLanguage('es')
})

describe('Versión visible', () => {
  it('producción en escritorio: al pie del sidebar, número, commit corto y fecha', () => {
    renderApp('/es')
    const nav = sideNav()
    const line = lineIn(nav)!
    expect(line).toHaveTextContent(/^v0\.2\.4 · b62b587 · 7 dic 2026$/)
    expect(nav.lastElementChild).toBe(line)
    expect(line.tagName).toBe('P')
    expect(line.closest('a, button')).toBeNull()
  })

  it('vista previa de una rama: el nombre de la rama entre el número y el commit', () => {
    build.info = { version: '0.2.4', commit: '506ffa9', branch: 'feature/pista-sql', date: '2026-12-07' }
    renderApp('/es')
    expect(lineIn(sideNav())).toHaveTextContent(/^v0\.2\.4 · feature\/pista-sql · 506ffa9 · 7 dic 2026$/)
  })

  it('teléfono: la línea al pie de la hoja de temas, después de todos los temas', async () => {
    mockMedia({ phone: true })
    renderApp('/es/rest/cache-http')
    await screen.findByRole('heading', { level: 1, name: /\S/ })
    const bar = screen.getAllByRole('navigation', { name: 'Pistas' }).find((n) => n.querySelector('[data-testid="carousel"]'))!
    fireEvent.click(within(bar).getByRole('button', { name: 'HTTP y REST' }))
    const sheet = screen.getByRole('dialog', { name: 'Temas de HTTP y REST' })
    const line = lineIn(sheet)!
    expect(line).toHaveTextContent('v0.2.4 · b62b587 · 7 dic 2026')
    expect(sheet.lastElementChild).toBe(line)
    const topics = within(sheet).getAllByRole('button')
    expect(topics.length).toBeGreaterThan(10)
    for (const b of topics) expect(b.compareDocumentPosition(line) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
  })

  it('sidebar contraído: la línea no se muestra, y vuelve al expandir', () => {
    renderApp('/es')
    fireEvent.click(screen.getByRole('button', { name: 'Contraer menú' }))
    expect(lineIn(sideNav())).toBeNull()
    fireEvent.click(screen.getByRole('button', { name: 'Expandir menú' }))
    expect(lineIn(sideNav())).toHaveTextContent('v0.2.4 · b62b587 · 7 dic 2026')
  })

  it('en inglés solo cambia la fecha', () => {
    void i18n.changeLanguage('en')
    renderApp('/en')
    expect(lineIn(sideNav())).toHaveTextContent(/^v0\.2\.4 · b62b587 · Dec 7, 2026$/)
  })

  it('sin datos del commit: el número y la palabra "local"', () => {
    build.info = { version: '0.2.4', commit: null, branch: null, date: '2026-12-07' }
    renderApp('/es')
    expect(lineIn(sideNav())).toHaveTextContent(/^v0\.2\.4 · local$/)
  })
})
