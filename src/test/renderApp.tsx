import { render } from '@testing-library/react'
import { MemoryRouter, useLocation } from 'react-router-dom'
import App, { type AppData } from '../App.tsx'
import { graph as generatedGraph, searchDocs } from '../data/content.ts'
import { BrainImplementation } from '../graph/Brain.tsx'
import type { BrainRendererProps } from '../graph/types.ts'
import { PrefsProvider } from '../prefs/PrefsContext.tsx'

/** Último juego de props que recibió el renderizador falso. */
export const brain: { props: BrainRendererProps | null } = { props: null }

/** Renderizador falso que cumple el contrato: un botón por nodo y uno para el fondo. */
export function FakeBrain(p: BrainRendererProps) {
  brain.props = p
  return (
    <div data-testid="fake-brain" aria-label={p.ariaLabel}>
      {p.graph.nodes.map((n) => (
        <button key={n.id} data-testid={`node-${n.id}`} aria-label={`nodo ${n.id}`} onClick={() => p.onNodeOpen(n.id)} onMouseEnter={() => p.onNodeHover(n.id)} onMouseLeave={() => p.onNodeHover(null)}>
          {p.labels[n.id]}
        </button>
      ))}
      <button data-testid="brain-background" aria-label="fondo del cerebro" onClick={p.onBackgroundClick} />
    </div>
  )
}

function LocationProbe() {
  const l = useLocation()
  return <span data-testid="location">{l.pathname + l.hash}</span>
}

type MediaState = { phone?: boolean; tablet?: boolean; reducedMotion?: boolean }
let media: MediaState = {}
const mediaListeners = new Set<{ query: string; cb: () => void }>()
const matchesQuery = (query: string) =>
  (query.includes('max-width: 760px') && !!media.phone) ||
  (query.includes('max-width: 1080px') && (!!media.phone || !!media.tablet)) ||
  (query.includes('prefers-reduced-motion') && !!media.reducedMotion)

/** Simula el ancho de pantalla (`max-width: 760px` teléfono, `max-width: 1080px` tableta o teléfono) y el movimiento reducido. */
export function mockMedia(state: MediaState = {}) {
  media = { ...state }
  mediaListeners.clear()
  window.matchMedia = ((query: string) => {
    const entry = { query, cb: () => {} }
    return {
      get matches() {
        return matchesQuery(query)
      },
      media: query,
      onchange: null,
      addEventListener: (_: string, cb: () => void) => {
        entry.cb = cb
        mediaListeners.add(entry)
      },
      removeEventListener: () => mediaListeners.delete(entry),
      addListener: () => {},
      removeListener: () => {},
      dispatchEvent: () => false,
    }
  }) as unknown as typeof window.matchMedia
}

/** Cambia el ancho simulado y avisa a quien escucha las consultas (como al estrechar la ventana). */
export function setMedia(state: MediaState) {
  media = { ...state }
  for (const l of [...mediaListeners]) l.cb()
}

/** Renderiza la app en `path`, con el contenido generado o con `data`. */
export function renderApp(path: string, data?: AppData) {
  return render(
    <PrefsProvider>
      <MemoryRouter initialEntries={[path]}>
        <BrainImplementation.Provider value={FakeBrain}>
          <App data={data} />
          <LocationProbe />
        </BrainImplementation.Provider>
      </MemoryRouter>
    </PrefsProvider>,
  )
}

/**
 * El contenido generado más una pista vacía de prueba al final ("Pista de prueba", id `prueba`), para las pruebas
 * de una pista "Próximamente": desde pista-git ya no queda ninguna en el contenido real (design.md, decisión 13).
 */
export function withEmptyTrack(): AppData {
  const order = Math.max(...generatedGraph.tracks.map((t) => t.order)) + 1
  return {
    graph: {
      ...generatedGraph,
      tracks: [...generatedGraph.tracks, { id: 'prueba', abbr: 'PR', color: '#94a3b8', order, name: { es: 'Pista de prueba', en: 'Test track' }, empty: true }],
      nodes: [...generatedGraph.nodes, { id: 'prueba', type: 'track', track: 'prueba', empty: true, x: 0, y: 0, z: 0 }],
    },
    docs: searchDocs,
  }
}
