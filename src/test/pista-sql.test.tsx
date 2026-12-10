/**
 * Pruebas de interfaz del cambio pista-sql (tareas 1.3 y 1.4), con una pista de prueba de SQL (`sq`) y otra de
 * HTTP y REST (`re`). El contenido de los temas de prueba se sirve con un `loadTopic` simulado.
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

const SQL_CODE = '<pre class="shiki cerebro"><code><span style="color:#7DD3FC">SELECT</span> nombre <span style="color:#7DD3FC">FROM</span> cliente;</code></pre>'

const node = (id: string, track: string, order: number): GraphNode => ({ id, type: 'topic', track, parent: track, freq: 'always', order, x: 0, y: 0, z: 0 })

const graph: GraphData = {
  tracks: [
    { id: 're', abbr: 'RE', color: '#22d3ee', order: 1, name: { es: 'HTTP y REST', en: 'HTTP & REST' }, empty: false },
    { id: 'sq', abbr: 'SQ', color: '#fbbf24', order: 2, name: { es: 'SQL', en: 'SQL' }, empty: false },
  ],
  nodes: [
    { id: 're', type: 'track', track: 're', x: 0, y: 0, z: 0 },
    { id: 'sq', type: 'track', track: 'sq', x: 0, y: 0, z: 0 },
    node('t-cors', 're', 1),
    node('t-select', 'sq', 1),
  ],
  links: [
    { source: 're', target: 't-cors', kind: 'hierarchy' },
    { source: 'sq', target: 't-select', kind: 'hierarchy' },
  ],
}

const doc = (id: string, track: string, name: string): SearchDoc => ({ id, type: 'topic', track, name, aliases: [], summary: `Resumen de ${name}.`, topic: id })
const docs: AppData['docs'] = {
  es: [doc('t-cors', 're', 'CORS'), doc('t-select', 'sq', 'SELECT y orden de ejecución')],
  en: [doc('t-cors', 're', 'CORS'), doc('t-select', 'sq', 'SELECT and execution order')],
}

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
  if (id === 't-select') {
    base.sections = { ...base.sections, engines: '<ul><li>En MySQL, uno.</li><li>En SQL Server, dos.</li><li>En Oracle, tres.</li></ul>' }
    base.exercises = [{ type: 'choice', prompt: '¿Qué devuelve esta consulta?', items: [{ q: '¿Cuántas filas?', code: SQL_CODE, options: ['4', '7'], answer: 0, why: 'Hay cuatro clientes.' }] }]
  }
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

describe('1.4 pestaña de entrevista con diferencias entre motores', () => {
  it('Tema con diferencias entre motores: después de los malentendidos, el rótulo y la lista', async () => {
    const panel = await openTab('/es/sq/t-select', 'En la entrevista')
    expect(within(panel).getAllByRole('heading').map((h) => h.textContent)).toEqual(['Para decir en la entrevista', 'Malentendidos comunes', 'En otros motores'])
    const engines = panel.querySelector('[data-section="engines"]')!
    expect([...engines.querySelectorAll('li')].map((li) => li.textContent)).toEqual(['En MySQL, uno.', 'En SQL Server, dos.', 'En Oracle, tres.'])
  })

  it('Tema sin diferencias entre motores: no aparece el rótulo ni un espacio vacío', async () => {
    const panel = await openTab('/es/re/t-cors', 'En la entrevista')
    expect(within(panel).getAllByRole('heading').map((h) => h.textContent)).toEqual(['Para decir en la entrevista', 'Malentendidos comunes'])
    expect(panel.querySelector('[data-section="engines"]')).toBeNull()
  })

  it('Rótulo en inglés: "In other engines"', async () => {
    void i18n.changeLanguage('en')
    const panel = await openTab('/en/sq/t-select', 'In the interview')
    expect(within(panel).getByRole('heading', { name: 'In other engines' })).toBeInTheDocument()
  })
})

describe('1.3 opción múltiple con código SQL', () => {
  it('Opción múltiple con código SQL: enunciado, consulta resaltada y debajo las opciones', async () => {
    const panel = await openTab('/es/sq/t-select', 'Practicar')
    expect(within(panel).getByRole('heading', { name: '¿Qué devuelve esta consulta?' })).toBeInTheDocument()
    const q = within(panel).getByText('¿Cuántas filas?').parentElement!
    const kids = [...q.children]
    const stem = kids.findIndex((k) => k.textContent === '¿Cuántas filas?')
    const code = kids.findIndex((k) => k.getAttribute('data-testid') === 'choice-code')
    const opts = kids.findIndex((k) => k.querySelector('button'))
    expect(stem).toBeLessThan(code)
    expect(code).toBeLessThan(opts)
    expect(kids[code].querySelector('pre.shiki')?.textContent).toBe('SELECT nombre FROM cliente;')
  })
})
