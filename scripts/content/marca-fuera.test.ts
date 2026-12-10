// @vitest-environment node
/**
 * Marca de paso fuera de la tienda (design.md de pista-sql, decisión 17; specs/content-model, "Paso marcado como
 * ejemplo fuera de la tienda"). Que la salida de la pista Python no cambió respecto a la de antes de la marca se
 * comprobó además comparando `src/generated/` antes y después (decisiones.md, 1.13).
 */
import path from 'node:path'
import { beforeAll, describe, expect, it } from 'vitest'
import type { Locale } from '../../src/content/model.ts'
import { buildContent } from './build.ts'
import { BASE_SECTIONS, makeContent, topic } from './fixtures.ts'
import { readContent } from './reader.ts'
import { ContentError } from './schema.ts'
import { validateContent } from './validate.ts'

const problemsOf = (fn: () => unknown): string[] => {
  try {
    fn()
  } catch (e) {
    if (e instanceof ContentError) return e.problems
    throw e
  }
  throw new Error('se esperaba ContentError')
}

const text = (html: string) => html.replace(/<[^>]+>/g, '')

/** Pasos de una sección compilada, en orden: título visible y si van señalados. */
function stepsOf(html: string): { title: string; fuera: boolean }[] {
  return [...html.matchAll(/(<div data-fuera=""><p data-fuera-tag=""><\/p>)?<h4>(.*?)<\/h4>/g)].map((m) => ({ title: text(m[2]), fuera: !!m[1] }))
}

const step = (n: number, title: string, mark = '') => `### Paso ${n}. ${title}${mark}\n\nTexto del paso ${n}.\n\n\`\`\`sql\nSELECT ${n};\n\`\`\``
const example = (marks: Record<number, string> = {}) =>
  [step(1, 'La tienda', marks[1]), step(2, 'Si la tienda lo hiciera: `CHECK`', marks[2]), step(3, 'Otra vez la tienda', marks[3])].join('\n\n')

describe('Paso marcado como ejemplo fuera de la tienda', () => {
  it('Paso marcado: el título compilado no lleva la marca y el paso entero queda señalado', async () => {
    const out = await buildContent(makeContent([topic('a', { sections: { ...BASE_SECTIONS, 'code:example': example({ 2: ' {fuera}' }) } })]))
    const html = out.topics.es[0].sections['code:example']!
    expect(stepsOf(html)).toEqual([
      { title: 'Paso 1. La tienda', fuera: false },
      { title: 'Paso 2. Si la tienda lo hiciera: CHECK', fuera: true },
      { title: 'Paso 3. Otra vez la tienda', fuera: false },
    ])
    expect(html).not.toContain('{fuera}')
    expect(html).toContain('<h4>Paso 2. Si la tienda lo hiciera: <code>CHECK</code></h4>')
    // El bloque abarca el título, el texto y el código del paso, y se cierra antes del paso siguiente.
    const block = html.slice(html.indexOf('<div data-fuera=""'), html.indexOf('</div>') + '</div>'.length)
    expect(block).toContain('Texto del paso 2.')
    expect(block).toContain('<pre class="shiki cerebro"')
    expect(block).not.toContain('Paso 3')
  })

  it('Paso sin marca: un tema sin marcas compila igual que antes (ningún bloque señalado)', async () => {
    const out = await buildContent(makeContent([topic('a', { sections: { ...BASE_SECTIONS, 'code:example': example() } })]))
    const html = out.topics.es[0].sections['code:example']!
    expect(html).not.toContain('data-fuera')
    expect(stepsOf(html).every((s) => !s.fuera)).toBe(true)
  })

  it('Marca distinta entre idiomas: la compilación falla y el mensaje nombra el tema y la sección', () => {
    const sections = { ...BASE_SECTIONS, 'code:example': example({ 2: ' {fuera}' }) }
    const enSections = { ...BASE_SECTIONS, 'code:example': example() }
    expect(problemsOf(() => validateContent(readContent(makeContent([topic('a', { sections, enSections })]))))).toContain(
      'tema "a": en la sección "code:example", el paso 2 lleva la marca {fuera} en "es" y no en "en"',
    )
  })

  it('Marca desconocida: la compilación falla y el mensaje nombra el archivo', () => {
    const sections = { ...BASE_SECTIONS, 'code:example': example({ 3: ' {aparte}' }) }
    const p = problemsOf(() => readContent(makeContent([topic('a', { sections })])))
    expect(p).toContain('rest/a/es.md: el título de paso "Paso 3. Otra vez la tienda {aparte}" termina en "{aparte}", que no es una marca admitida (la única es " {fuera}")')
  })

  it('la marca vale en cualquier sección con pasos, también en la de red', async () => {
    const wire = '### Momento 1. La tienda\n\nUno.\n\n### Momento 2. En otra API {fuera}\n\nDos.'
    const out = await buildContent(makeContent([topic('a', { sections: { ...BASE_SECTIONS, 'code:wire': wire } })]))
    expect(stepsOf(out.topics.en[0].sections['code:wire']!)).toEqual([
      { title: 'Momento 1. La tienda', fuera: false },
      { title: 'Momento 2. En otra API', fuera: true },
    ])
  })
})

describe('Pasos marcados en el contenido', () => {
  let topics: Record<Locale, { id: string; track: string; sections: Record<string, string | undefined> }[]>
  beforeAll(async () => {
    topics = (await buildContent(path.resolve('content'))).topics
  }, 60_000)

  /** `tema sección número` de cada paso señalado de una pista, en un idioma. */
  const marked = (track: string, locale: Locale) =>
    topics[locale]
      .filter((t) => t.track === track)
      .flatMap((t) =>
        Object.entries(t.sections).flatMap(([key, html]) =>
          stepsOf(html ?? '')
            .map((s, i) => (s.fuera ? `${t.id} ${key} ${i + 1}` : null))
            .filter((x): x is string => x !== null),
        ),
      )
      .sort()

  it.each(['es', 'en'] as const)('claves-y-constraints (%s): solo los pasos 4 y 5', (locale) => {
    const html = topics[locale].find((t) => t.id === 'claves-y-constraints')!.sections['code:example']!
    expect(stepsOf(html).map((s) => s.fuera)).toEqual([false, false, false, true, true, false])
    expect(html).not.toContain('{fuera}')
  })

  it.each(['es', 'en'] as const)('Momentos publicados de HTTP y REST (%s): los once de la tabla y ningún otro', (locale) => {
    expect(marked('rest', locale)).toEqual(
      [
        'http-sin-estado code:wire 4',
        'autenticacion-autorizacion code:wire 4',
        'seguridad-api code:wire 4',
        'diseno-api-rest code:wire 4',
        'rest-richardson code:wire 1',
        'rest-richardson code:wire 3',
        'rate-limiting code:wire 2',
        'rate-limiting code:wire 3',
        'rest-vs-alternativas code:wire 2',
        'rest-vs-alternativas code:wire 3',
        'rest-vs-alternativas code:wire 4',
      ].sort(),
    )
  })

  it.each(['es', 'en'] as const)('Temas sin marca (%s): la pista Python y FastAPI no señala ningún paso', (locale) => {
    const python = topics[locale].filter((t) => t.track === 'python')
    expect(python.length).toBeGreaterThan(30)
    for (const t of python) for (const html of Object.values(t.sections)) expect(html ?? '').not.toContain('data-fuera')
  })
})
