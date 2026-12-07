// @vitest-environment node
/** Pruebas del formato añadido por el cambio pista-sql (tareas 1.2 a 1.4; design.md, decisión 8). */
import path from 'node:path'
import YAML from 'yaml'
import { describe, expect, it } from 'vitest'
import { buildContent } from './build.ts'
import { BASE_SECTIONS, makeContent, topic } from './fixtures.ts'
import { codeLanguage, renderMarkdown } from './markdown.ts'
import { readContent } from './reader.ts'
import { ContentError } from './schema.ts'
import { scanSection } from './sections.ts'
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

const KEYWORD = '#7DD3FC'
const STRING = '#FCD34D'
const COMMENT = '#5F6388'
/** Fragmentos de texto que el resaltado pinta con `color` (Shiki pega al token el espacio que lo precede). */
const colored = (html: string, color: string) =>
  [...html.matchAll(new RegExp(`<span style="color:${color}">([^<]*)</span>`, 'gi'))].map((m) => m[1].replace(/&#x27;/g, "'").trim())

describe('1.2 lenguaje sql en los bloques', () => {
  it('Bloque de SQL: palabras clave en mayúsculas y minúsculas, cadena y comentario, cada uno con su color', async () => {
    const sql = ["select nombre, email FROM cliente -- quién compró", "WHERE email = 'ana@tienda.co'", 'ORDER BY nombre LIMIT 2;'].join('\n')
    expect(codeLanguage('code:example', sql, 'sql')).toBe('sql')
    const html = await renderMarkdown('```sql\n' + sql + '\n```', 'code:example')
    expect(colored(html, KEYWORD)).toEqual(['select', 'FROM', 'WHERE', 'ORDER', 'BY', 'LIMIT'])
    expect(colored(html, STRING)).toEqual(["'ana@tienda.co'"])
    expect(colored(html, COMMENT)).toEqual(['-- quién compró'])
  })

  it('una palabra clave dentro de un nombre no se resalta, y un número va sin color propio, como en el resto de lenguajes', async () => {
    const html = await renderMarkdown('```sql\nSELECT cliente_id, insert_at FROM pedido LIMIT 10;\n```', 'code:example')
    expect(colored(html, KEYWORD)).toEqual(['SELECT', 'FROM', 'LIMIT'])
    expect(html).not.toMatch(new RegExp(`color:(${KEYWORD}|${STRING}|${COMMENT})">10<`, 'i'))
  })

  it('una cadena con comillas dobladas y un comentario con comilla se reconocen enteros', async () => {
    const html = await renderMarkdown("```sql\n-- it's fine\nSELECT 'O''Brien';\n```", 'code:example')
    expect(colored(html, COMMENT)).toEqual(["-- it's fine"])
    expect(colored(html, STRING)).toEqual(["'O''Brien'"])
  })

  it('una marca después del lenguaje (```sql sin-ejecutar) no se ve: el bloque sale igual que sin ella', async () => {
    expect(codeLanguage('code:example', 'SELECT 1;', 'sql sin-ejecutar')).toBe('sql')
    const marked = await renderMarkdown('```sql sin-ejecutar\nSELECT 1;\n```', 'code:example')
    expect(marked).toBe(await renderMarkdown('```sql\nSELECT 1;\n```', 'code:example'))
    expect(marked).not.toContain('sin-ejecutar')
    expect(() => readContent(makeContent([topic('a', { sections: { ...BASE_SECTIONS, bad: '```sql sin-ejecutar\nSELECT 1;\n```', good: '```sql\nSELECT 2;\n```' } })]))).not.toThrow()
  })

  it('Lenguaje no admitido: la compilación falla y el mensaje nombra el archivo y el lenguaje', () => {
    const sections = { ...BASE_SECTIONS, bad: '```postgres\nSELECT 1;\n```', good: '```sql\nSELECT 1;\n```' }
    const p = problemsOf(() => readContent(makeContent([topic('a', { sections })])))
    expect(p.filter((m) => m.startsWith('rest/a/es.md'))).toEqual([
      'rest/a/es.md: el bloque de código declara el lenguaje "postgres", que no está admitido (py, python, http, json, bash, sh, ts, typescript, sql, text, txt)',
    ])
  })

  it('La pista REST no cambia: ningún bloque de sus temas resuelve a sql y sus vallas son de los lenguajes de antes', () => {
    const content = readContent(path.resolve('content'))
    const rest = content.topics.filter((t) => t.meta.track === 'rest')
    expect(rest).toHaveLength(20)
    const before = new Set(['', 'py', 'python', 'http', 'json', 'bash', 'sh', 'ts', 'typescript', 'text', 'txt'])
    for (const t of rest) {
      for (const loc of Object.values(t.locales)) {
        for (const [key, md] of Object.entries(loc!.sections)) {
          for (const b of scanSection(md ?? '').blocks) {
            expect(before.has(b.fence.toLowerCase()), `${t.meta.id}: valla "${b.fence}"`).toBe(true)
            expect(codeLanguage(key as never, b.code, b.fence)).not.toBe('sql')
          }
        }
      }
    }
  })
})

describe('1.3 lenguaje del código de un ejercicio', () => {
  const sqlItem = (lang?: string) => ({ q: '¿Qué devuelve?', code: "SELECT nombre FROM cliente WHERE email = 'ana@tienda.co';", ...(lang ? { lang } : {}), options: ['Ana', 'Nada'], answer: 0, why: 'Hay una fila.' })
  const group = (lang?: string) => ({ type: 'choice', prompt: '¿Qué devuelve esta consulta?', items: [sqlItem(lang)] })

  it('Opción múltiple con código SQL: el código se resalta como SQL', async () => {
    const out = await buildContent(makeContent([topic('a', { exercises: [group('sql')] })]))
    const g = out.topics.es[0].exercises[0]
    const code = g.type === 'choice' ? g.items[0].code! : ''
    expect(code).toContain('<pre class="shiki cerebro"')
    expect(colored(code, KEYWORD)).toEqual(['SELECT', 'FROM', 'WHERE'])
    expect(colored(code, STRING)).toEqual(["'ana@tienda.co'"])
  })

  it('Opción múltiple con código: sin lang, el código sigue resaltándose como Python', async () => {
    const py = { type: 'choice', prompt: '¿Qué imprime este código?', items: [{ q: '¿Qué imprime?', code: 'def f():\n    return "x"', options: ['x', 'y'], answer: 0, why: 'Devuelve x.' }] }
    const out = await buildContent(makeContent([topic('a', { exercises: [py] })]))
    const g = out.topics.es[0].exercises[0]
    const code = g.type === 'choice' ? g.items[0].code! : ''
    expect(colored(code, KEYWORD)).toContain('def')
    expect(colored(code, STRING)).toEqual(['"x"'])
  })

  it('Lenguaje del código distinto entre idiomas: SQL en español y sin lenguaje en inglés; nombra el tema', () => {
    const p = problemsOf(() => validateContent(readContent(makeContent([topic('a', { exercises: [group('sql')], enExercises: [group()] })]))))
    expect(p).toEqual(['tema "a": el código del ejercicio 1 del grupo 1 es sql en "es" y python en "en"'])
  })

  it('el mismo lenguaje con otro nombre de valla en cada idioma es válido', () => {
    expect(() => validateContent(readContent(makeContent([topic('a', { exercises: [group('py')], enExercises: [group()] })])))).not.toThrow()
  })

  it('un lang no admitido: falla y nombra el archivo', () => {
    const p = problemsOf(() => readContent(makeContent([topic('a', { exercises: [group('postgres')] })])))
    expect(p).toContain(
      'rest/a/es.md: exercises.0.items.0.lang: el lenguaje "postgres" no está admitido (py, python, http, json, bash, sh, ts, typescript, sql, text, txt)',
    )
  })
})

describe('1.4 diferencias con otros motores', () => {
  const SQL_TRACKS_YAML = YAML.stringify([{ id: 'sql', abbr: 'SQ', color: '#fbbf24', order: 1, name: { es: 'SQL', en: 'SQL' } }])
  const ENGINES = '- En MySQL, uno.\n- En SQL Server, dos.\n- En Oracle, tres.'

  it('Tema con diferencias entre motores: conserva los tres elementos, en ese orden', async () => {
    const out = await buildContent(makeContent([topic('a', { track: 'sql', sections: { ...BASE_SECTIONS, engines: ENGINES } })], SQL_TRACKS_YAML))
    for (const locale of ['es', 'en'] as const) {
      const html = out.topics[locale][0].sections.engines!
      expect([...html.matchAll(/<li>(.*?)<\/li>/g)].map((m) => m[1])).toEqual(['En MySQL, uno.', 'En SQL Server, dos.', 'En Oracle, tres.'])
    }
  })

  it('Tema sin la sección: compila y el tema no la lleva', async () => {
    const out = await buildContent(makeContent([topic('a')]))
    expect(out.topics.es[0].sections.engines).toBeUndefined()
    expect(Object.keys(out.topics.es[0].sections)).toEqual(['definition', 'analogy', 'problem', 'interview', 'myths'])
  })

  it('Sección en un solo idioma: la compilación falla y el mensaje nombra el tema y la sección', () => {
    const p = problemsOf(() => validateContent(readContent(makeContent([topic('a', { sections: { ...BASE_SECTIONS, engines: ENGINES }, enSections: BASE_SECTIONS })]))))
    expect(p).toEqual(['tema "a": la sección "engines" está en "es" y falta en "en"'])
  })
})
