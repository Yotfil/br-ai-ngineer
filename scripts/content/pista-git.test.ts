// @vitest-environment node
/** Pruebas del formato añadido por el cambio pista-git (tareas 1.3 y 1.4; design.md, decisiones 3, 4 y 6). */
import { describe, expect, it } from 'vitest'
import { buildContent } from './build.ts'
import { BASE_SECTIONS, makeContent, topic } from './fixtures.ts'
import { codeLanguage } from './markdown.ts'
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

/** Texto visible de un bloque resaltado por Shiki, línea por línea. */
const visibleText = (html: string) =>
  html
    .replace(/<[^>]+>/g, '')
    .replace(/&#x3C;/g, '<')
    .replace(/&#x27;/g, "'")
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&')
    .replace(/^\n+|\s+$/g, '')

describe('1.3 prácticas de equipo', () => {
  const TEAM = '- Un commit por cambio lógico.\n- Enseñar `git add -p` a quien llega.\n- Un hook que bloquee archivos sensibles.'

  it('Tema con prácticas de equipo: un tema de la pista Git conserva los tres elementos, en ese orden', async () => {
    const out = await buildContent(makeContent([topic('a', { track: 'git', sections: { ...BASE_SECTIONS, team: TEAM } })]))
    for (const locale of ['es', 'en'] as const) {
      const html = out.topics[locale][0].sections.team!
      expect([...html.matchAll(/<li>(.*?)<\/li>/g)].map((m) => m[1])).toEqual([
        'Un commit por cambio lógico.',
        'Enseñar <code>git add -p</code> a quien llega.',
        'Un hook que bloquee archivos sensibles.',
      ])
    }
  })

  it('Tema sin la sección: un tema de HTTP y REST compila y no la lleva', async () => {
    const out = await buildContent(makeContent([topic('a')]))
    expect(out.topics.es[0].track).toBe('rest')
    expect(out.topics.es[0].sections.team).toBeUndefined()
    expect(Object.keys(out.topics.es[0].sections)).toEqual(['definition', 'analogy', 'problem', 'interview', 'myths'])
  })

  it('Sección en un solo idioma: la compilación falla y el mensaje nombra el tema y la sección', () => {
    const p = problemsOf(() => validateContent(readContent(makeContent([topic('a', { track: 'git', sections: { ...BASE_SECTIONS, team: TEAM }, enSections: BASE_SECTIONS })]))))
    expect(p).toEqual(['tema "a": la sección "team" está en "es" y falta en "en"'])
  })
})

describe('1.4 grafo dibujado y bloques sin ejecutar', () => {
  const GRAFO = ['      C---D   descuento', '     /', 'A---B---E     main ← HEAD'].join('\n')
  const EXAMPLE = [
    '### Paso 1. Dos ramas',
    '',
    '```text grafo',
    GRAFO,
    '```',
    '',
    '```bash',
    'git merge-base main descuento   # la base común',
    '```',
    '',
    '```text',
    '328b2d1',
    '```',
    '',
    '### Paso 2. Abrir el pull request',
    '',
    '```bash sin-ejecutar',
    'gh pr create   # necesita una cuenta de GitHub',
    '```',
  ].join('\n')

  it('Grafo dibujado: se conserva como texto, sin cambios, y la marca no forma parte de lo que se muestra', async () => {
    expect(codeLanguage('code:example', GRAFO, 'text grafo')).toBe('text')
    expect(codeLanguage('code:example', 'gh pr create', 'bash sin-ejecutar')).toBe('bash')
    const out = await buildContent(makeContent([topic('a', { track: 'git', sections: { ...BASE_SECTIONS, 'code:example': EXAMPLE } })]))
    for (const locale of ['es', 'en'] as const) {
      const html = out.topics[locale][0].sections['code:example']!
      const pres = [...html.matchAll(/<pre class="shiki[^"]*"[^>]*>([\s\S]*?)<\/pre>/g)].map((m) => visibleText(m[1]))
      expect(pres).toEqual([GRAFO, 'git merge-base main descuento   # la base común', '328b2d1', 'gh pr create   # necesita una cuenta de GitHub'])
      expect(html).not.toMatch(/grafo|sin-ejecutar/)
    }
  })

  it('un grafo en un idioma y un texto sin marca en el otro: la compilación lo admite (las marcas las compara scripts/check/git)', () => {
    const en = EXAMPLE.replace('```text grafo', '```text')
    expect(() => validateContent(readContent(makeContent([topic('a', { track: 'git', sections: { ...BASE_SECTIONS, 'code:example': EXAMPLE }, enSections: { ...BASE_SECTIONS, 'code:example': en } })])))).not.toThrow()
  })
})
