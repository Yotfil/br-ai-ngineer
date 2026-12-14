/**
 * Pruebas de interfaz del cambio pista-git (tarea 1.3: la sección "En el equipo"), con una pista de prueba de Git
 * (`gi`) y otra de SQL (`sq`). El contenido de los temas de prueba se sirve con un `loadTopic` simulado.
 */
import { fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import App, { type AppData } from '../App.tsx'
import type { GraphData, GraphNode, SearchDoc, TopicContent } from '../content/model.ts'
import { BrainImplementation } from '../graph/Brain.tsx'
import i18n from '../i18n/index.ts'
import { PrefsProvider } from '../prefs/PrefsContext.tsx'
import { FakeBrain, mockMedia } from './renderApp.tsx'

const node = (id: string, track: string, order: number): GraphNode => ({ id, type: 'topic', track, parent: track, freq: 'always', order, x: 0, y: 0, z: 0 })

const graph: GraphData = {
  tracks: [
    { id: 'sq', abbr: 'SQ', color: '#fbbf24', order: 1, name: { es: 'SQL', en: 'SQL' }, empty: false },
    { id: 'gi', abbr: 'GI', color: '#fb7a4a', order: 2, name: { es: 'Git', en: 'Git' }, empty: false },
  ],
  nodes: [
    { id: 'sq', type: 'track', track: 'sq', x: 0, y: 0, z: 0 },
    { id: 'gi', type: 'track', track: 'gi', x: 0, y: 0, z: 0 },
    node('t-select', 'sq', 1),
    node('t-areas', 'gi', 1),
  ],
  links: [
    { source: 'sq', target: 't-select', kind: 'hierarchy' },
    { source: 'gi', target: 't-areas', kind: 'hierarchy' },
  ],
}

const doc = (id: string, track: string, name: string): SearchDoc => ({ id, type: 'topic', track, name, aliases: [], summary: `Resumen de ${name}.`, topic: id })
const docs: AppData['docs'] = {
  es: [doc('t-select', 'sq', 'SELECT y orden de ejecución'), doc('t-areas', 'gi', 'Las tres áreas')],
  en: [doc('t-select', 'sq', 'SELECT and execution order'), doc('t-areas', 'gi', 'The three areas')],
}

const TEAM = '<ul><li>Un commit por cambio lógico.</li><li>Enseñar git add -p.</li><li>Un hook para el .env.</li></ul>'

const topicContent = (id: string): TopicContent => {
  const d = docs.es.find((x) => x.id === id)!
  const base: TopicContent = {
    id,
    track: d.track,
    order: 1,
    freq: 'always',
    title: d.name,
    summary: d.summary!,
    sections: { definition: '<p>Def.</p>', analogy: '<p>Ana.</p>', problem: '<p>Pro.</p>', interview: '<p>Int.</p>', myths: '<ul><li>M.</li></ul>' },
    exercises: [],
  }
  if (id === 't-areas') base.sections = { ...base.sections, team: TEAM }
  return base
}

vi.mock('../data/content.ts', async (importActual) => {
  const actual = await importActual<typeof import('../data/content.ts')>()
  return { ...actual, loadTopic: (_l: string, id: string) => Promise.resolve(topicContent(id)) }
})

function renderAt(path: string) {
  return render(
    <PrefsProvider>
      <MemoryRouter initialEntries={[path]}>
        <BrainImplementation.Provider value={FakeBrain}>
          <App data={{ graph, docs }} />
        </BrainImplementation.Provider>
      </MemoryRouter>
    </PrefsProvider>,
  )
}

const openTab = async (path: string, tabName: string) => {
  renderAt(path)
  await screen.findByRole('heading', { level: 1, name: /\S/ })
  fireEvent.click(screen.getByRole('tab', { name: tabName }))
  return screen.getByRole('tabpanel')
}

beforeEach(() => {
  localStorage.clear()
  mockMedia()
  void i18n.changeLanguage('es')
})

describe('1.3 pestaña de entrevista con prácticas de equipo', () => {
  it('Tema con prácticas de equipo: después de los malentendidos, el rótulo "En el equipo" y la lista', async () => {
    const panel = await openTab('/es/gi/t-areas', 'En la entrevista')
    expect(within(panel).getAllByRole('heading').map((h) => h.textContent)).toEqual(['Para decir en la entrevista', 'Malentendidos comunes', 'En el equipo'])
    const team = panel.querySelector('[data-section="team"]')!
    expect([...team.querySelectorAll('li')].map((li) => li.textContent)).toEqual(['Un commit por cambio lógico.', 'Enseñar git add -p.', 'Un hook para el .env.'])
  })

  it('Tema sin prácticas de equipo: en un tema de SQL no aparece el rótulo ni un espacio vacío', async () => {
    const panel = await openTab('/es/sq/t-select', 'En la entrevista')
    expect(within(panel).getAllByRole('heading').map((h) => h.textContent)).toEqual(['Para decir en la entrevista', 'Malentendidos comunes'])
    expect(panel.querySelector('[data-section="team"]')).toBeNull()
  })

  it('Rótulo de equipo en inglés: "On a team"', async () => {
    void i18n.changeLanguage('en')
    const panel = await openTab('/en/gi/t-areas', 'In the interview')
    expect(within(panel).getByRole('heading', { name: 'On a team' })).toBeInTheDocument()
  })
})
