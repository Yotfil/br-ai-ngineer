// @vitest-environment node
/** Pista SQL completa (specs/content-model y specs/concept-graph del cambio pista-sql; tareas 4.4 y 4.5). */
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import YAML from 'yaml'
import { describe, expect, it } from 'vitest'
import { buildContent } from './build.ts'

const appRoot = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../..')
const contentDir = path.join(appRoot, 'content')
const sqlDir = path.join(contentDir, 'sql')
const build = () => buildContent(contentDir)
const metaOf = (dir: string, id: string) => YAML.parse(fs.readFileSync(path.join(contentDir, dir, id, 'meta.yaml'), 'utf8')) as { related?: string[]; concepts?: string[] }

// content-map.md, sección 1: orden de la pista (posición = orden), grupo y si es entrada de proyecto.
const FINAL_ORDER: [id: string, group: 'consultas' | 'diseno' | 'motor' | 'aplicacion', proyecto?: true][] = [
  ['tablas-tipos-y-null', 'consultas'],
  ['select-y-orden-de-ejecucion', 'consultas'],
  ['insert-update-delete', 'consultas'],
  ['joins', 'consultas'],
  ['group-by-y-having', 'consultas'],
  ['subconsultas', 'consultas'],
  ['ctes-y-union', 'consultas'],
  ['window-functions', 'consultas'],
  ['proyecto-informe-de-ventas', 'consultas', true],
  ['claves-y-constraints', 'diseno'],
  ['relaciones-entre-tablas', 'diseno'],
  ['normalizacion', 'diseno'],
  ['proyecto-esquema-de-la-tienda', 'diseno', true],
  ['indices-y-explain', 'motor'],
  ['transacciones-y-acid', 'motor'],
  ['aislamiento-y-concurrencia', 'motor'],
  ['inyeccion-sql', 'aplicacion'],
  ['n-mas-1-y-orm', 'aplicacion'],
]

// content-map.md, sección 2: cada concepto de la pista con su hogar.
const SQL_CONCEPT_HOMES: Record<string, string> = {
  'tipos-de-datos-sql': 'tablas-tipos-y-null',
  'null-sql': 'tablas-tipos-y-null',
  select: 'select-y-orden-de-ejecucion',
  'orden-de-ejecucion-sql': 'select-y-orden-de-ejecucion',
  'order-by-y-limit': 'select-y-orden-de-ejecucion',
  dml: 'insert-update-delete',
  returning: 'insert-update-delete',
  'delete-vs-truncate-vs-drop': 'insert-update-delete',
  'inner-join': 'joins',
  'left-join': 'joins',
  'full-outer-join': 'joins',
  'cross-join': 'joins',
  'self-join': 'joins',
  'funciones-de-agregacion': 'group-by-y-having',
  'group-by': 'group-by-y-having',
  'where-vs-having': 'group-by-y-having',
  subconsulta: 'subconsultas',
  'subconsulta-correlacionada': 'subconsultas',
  'in-vs-exists': 'subconsultas',
  cte: 'ctes-y-union',
  'cte-recursiva': 'ctes-y-union',
  'union-vs-union-all': 'ctes-y-union',
  'window-function': 'window-functions',
  'partition-by': 'window-functions',
  'row-number-rank-dense-rank': 'window-functions',
  'lag-y-lead': 'window-functions',
  'clave-primaria': 'claves-y-constraints',
  'clave-foranea': 'claves-y-constraints',
  constraint: 'claves-y-constraints',
  'on-delete': 'claves-y-constraints',
  'uno-a-muchos': 'relaciones-entre-tablas',
  'muchos-a-muchos': 'relaciones-entre-tablas',
  'uno-a-uno': 'relaciones-entre-tablas',
  'tabla-intermedia': 'relaciones-entre-tablas',
  'formas-normales': 'normalizacion',
  desnormalizacion: 'normalizacion',
  'vista-materializada': 'normalizacion',
  indice: 'indices-y-explain',
  'b-tree': 'indices-y-explain',
  explain: 'indices-y-explain',
  'indice-compuesto': 'indices-y-explain',
  transaccion: 'transacciones-y-acid',
  acid: 'transacciones-y-acid',
  'commit-y-rollback': 'transacciones-y-acid',
  'niveles-de-aislamiento': 'aislamiento-y-concurrencia',
  'actualizacion-perdida': 'aislamiento-y-concurrencia',
  'select-for-update': 'aislamiento-y-concurrencia',
  mvcc: 'aislamiento-y-concurrencia',
  'consulta-parametrizada': 'inyeccion-sql',
  'n-mas-1': 'n-mas-1-y-orm',
  'carga-anticipada': 'n-mas-1-y-orm',
  'carga-perezosa': 'n-mas-1-y-orm',
}

const STORE_TABLES = new Set(['cliente', 'producto', 'pedido', 'lineapedido', 'pago'])

/**
 * Nombres de tabla de los bloques ```sql que no están en un paso marcado con ` {fuera}`: lo que va después de
 * FROM, JOIN, INTO, UPDATE, TABLE y REFERENCES, sin las CTE de la propia consulta ni las funciones.
 */
function tablesOutsideFuera(file: string): string[] {
  const found: string[] = []
  let inFuera = false
  let inSql = false
  let block: string[] = []
  for (const line of fs.readFileSync(file, 'utf8').split('\n')) {
    if (!inSql && /^## /.test(line)) inFuera = false
    if (!inSql && /^### /.test(line)) inFuera = /\{fuera\}\s*$/.test(line)
    if (!inSql && /^```sql/.test(line)) {
      inSql = true
      block = []
      continue
    }
    if (inSql && /^```/.test(line)) {
      inSql = false
      if (inFuera) continue
      const sql = block.map((l) => l.replace(/--.*$/, '')).join('\n')
      const ctes = new Set([...sql.matchAll(/(?:\bWITH(?:\s+RECURSIVE)?|,)\s+(\w+)\s+AS\s*(?:NOT\s+)?(?:MATERIALIZED\s*)?\(/gi)].map((m) => m[1].toLowerCase()))
      for (const m of sql.matchAll(/\b(?:FROM|JOIN|INTO|UPDATE|TABLE|REFERENCES)\s+(\w+)(\s*\()?/gi)) {
        const name = m[1].toLowerCase()
        if (m[2] && !/^(INTO|REFERENCES)$/i.test(m[0].split(/\s/)[0])) continue // una función: generate_series(…)
        if (!ctes.has(name)) found.push(name)
      }
      continue
    }
    if (inSql) block.push(line)
  }
  return found
}

describe('Pista SQL completa (specs/content-model; pista-sql 4.5)', () => {
  it('Cobertura de la pista: 18 entradas con orden consecutivo de 1 a 18: 9, 4, 3 y 2 por grupo', async () => {
    const { graph } = await build()
    const entries = graph.nodes.filter((n) => n.track === 'sql' && n.type === 'topic').sort((a, b) => a.order! - b.order!)
    expect(entries.map((n) => ({ id: n.id, order: n.order, group: n.group, project: n.kind === 'project' }))).toEqual(
      FINAL_ORDER.map(([id, group, proyecto], i) => ({ id, order: i + 1, group, project: proyecto === true })),
    )
    const count = (g: string) => entries.filter((n) => n.group === g).length
    expect([count('consultas'), count('diseno'), count('motor'), count('aplicacion')]).toEqual([9, 4, 3, 2])
    expect(fs.readdirSync(sqlDir).filter((f) => fs.statSync(path.join(sqlDir, f)).isDirectory()).sort()).toEqual(FINAL_ORDER.map(([id]) => id).sort())
  })

  it('Comparaciones repartidas: no hay tema de comparaciones; DELETE/TRUNCATE/DROP y UNION/UNION ALL tienen su tema', async () => {
    const { topics, graph } = await build()
    expect(topics.es.some((t) => t.track === 'sql' && /Comparaciones cl[aá]sicas/i.test(t.title))).toBe(false)
    expect(graph.nodes.find((n) => n.id === 'delete-vs-truncate-vs-drop')!.parent).toBe('insert-update-delete')
    expect(graph.nodes.find((n) => n.id === 'union-vs-union-all')!.parent).toBe('ctes-y-union')
  })

  it('Temas partidos: el grupo "Índices y transacciones" lista por separado transacciones y aislamiento', async () => {
    const { topics } = await build()
    const motor = topics.es.filter((t) => t.track === 'sql' && ['indices-y-explain', 'transacciones-y-acid', 'aislamiento-y-concurrencia'].includes(t.id))
    expect(motor.map((t) => t.title).sort()).toEqual(['Niveles de aislamiento y concurrencia', 'Transacciones y ACID', 'Índices y EXPLAIN'])
  })

  it('Entradas de proyecto de la pista: cada una es la última de su grupo', async () => {
    const { topics } = await build()
    const sql = topics.es.filter((t) => t.track === 'sql').sort((a, b) => a.order - b.order)
    const titles = sql.map((t) => t.title)
    expect(titles[8]).toBe('Proyecto: informe de ventas')
    expect(titles[12]).toBe('Proyecto: el esquema de la tienda')
    expect(sql.filter((t) => t.kind === 'project').map((t) => t.id)).toEqual(['proyecto-informe-de-ventas', 'proyecto-esquema-de-la-tienda'])
  })

  it('Tablas del proyecto de ejemplo: fuera de un paso marcado, los bloques de SQL solo nombran las cinco tablas', () => {
    const offenders: string[] = []
    for (const id of fs.readdirSync(sqlDir)) {
      for (const f of ['es.md', 'en.md']) {
        const file = path.join(sqlDir, id, f)
        if (!fs.existsSync(file)) continue
        for (const t of tablesOutsideFuera(file)) if (!STORE_TABLES.has(t)) offenders.push(`${id}/${f}: ${t}`)
      }
    }
    expect(offenders).toEqual([])
  })

  it('el detector de tablas encuentra una tabla inventada fuera de un paso marcado, e ignora las CTE y los pasos marcados', () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'tablas-'))
    const file = path.join(dir, 'es.md')
    fs.writeFileSync(
      file,
      [
        '## code:example', '', '### Paso 1. La tienda', '', '```sql', 'WITH v AS (SELECT 1) SELECT * FROM v JOIN pedido p ON true;', '```', '',
        '### Paso 2. Aparte {fuera}', '', '```sql', 'CREATE TABLE empleado (id INT REFERENCES empleado (id));', '```', '',
        '## bad', '', '```sql', 'SELECT * FROM cliente_grande, generate_series(1, 3);', '```', '',
      ].join('\n'),
    )
    expect(tablesOutsideFuera(file)).toEqual(['pedido', 'cliente_grande'])
    fs.rmSync(dir, { recursive: true })
  })

  it('Los conceptos de la pista, cada uno con su hogar; el N+1, la transacción y la consulta parametrizada viven aquí', async () => {
    const { graph } = await build()
    const concepts = graph.nodes.filter((n) => n.track === 'sql' && n.type === 'concept')
    expect(Object.fromEntries(concepts.map((n) => [n.id, n.parent]).sort())).toEqual(Object.fromEntries(Object.entries(SQL_CONCEPT_HOMES).sort()))
  })

  it('Ningún concepto de otra pista se declara de nuevo en la pista SQL', () => {
    const others = ['python', 'rest'].flatMap((dir) => fs.readdirSync(path.join(contentDir, dir)).flatMap((id) => metaOf(dir, id).concepts ?? []))
    const sql = fs.readdirSync(sqlDir).flatMap((id) => metaOf('sql', id).concepts ?? [])
    expect(sql.filter((c) => others.includes(c))).toEqual([])
  })

  it('Hogar del problema N+1: "orm-y-sesiones" lo tiene en relacionados y su texto lo enlaza, en los dos idiomas', async () => {
    const { topics, graph } = await build()
    expect(metaOf('python', 'orm-y-sesiones').related).toEqual(expect.arrayContaining(['n-mas-1', 'transaccion', 'inyeccion-sql']))
    expect(graph.nodes.find((n) => n.id === 'n-mas-1')!.track).toBe('sql')
    for (const lang of ['es', 'en'] as const) {
      const html = Object.values(topics[lang].find((t) => t.id === 'orm-y-sesiones')!.sections).join('\n')
      for (const id of ['n-mas-1', 'transaccion', 'inyeccion-sql']) expect(html, `${lang} ${id}`).toContain(`data-node="${id}"`)
    }
  })

  it('Hogar de la inyección SQL: "seguridad-api" la tiene en relacionados y su texto la enlaza, en los dos idiomas', async () => {
    const { topics } = await build()
    expect(metaOf('rest', 'seguridad-api').related).toContain('inyeccion-sql')
    for (const lang of ['es', 'en'] as const) {
      const html = Object.values(topics[lang].find((t) => t.id === 'seguridad-api')!.sections).join('\n')
      expect(html, lang).toContain('data-node="inyeccion-sql"')
    }
  })

  it('Concepto compartido con Python: el tema del N+1 se relaciona con ORM, que sigue viviendo en "orm-y-sesiones"', async () => {
    const { graph } = await build()
    expect(metaOf('sql', 'n-mas-1-y-orm').related).toContain('orm')
    expect(metaOf('sql', 'n-mas-1-y-orm').concepts).not.toContain('orm')
    expect(graph.nodes.find((n) => n.id === 'orm')!.parent).toBe('orm-y-sesiones')
  })

  it('Enlace entre Python y SQL (specs/concept-graph): en el grafo, "orm-y-sesiones" está unido al concepto del N+1', async () => {
    const { graph } = await build()
    const pair = (a: string, b: string) => graph.links.some((l) => [l.source, l.target].includes(a) && [l.source, l.target].includes(b))
    expect(pair('orm-y-sesiones', 'n-mas-1')).toBe(true)
  })

  it('La pista deja de estar pendiente: solo Git y POO siguen sin temas', async () => {
    const { graph } = await build()
    expect(graph.tracks.find((t) => t.id === 'sql')!.empty).toBe(false)
    expect(graph.tracks.filter((t) => t.empty).map((t) => t.id).sort()).toEqual(['git', 'oop'])
  })

  it('Sin menciones a frameworks de frontend: ningún texto fuera de los bloques de código menciona Angular, NgRx ni RxJS', () => {
    const offenders: string[] = []
    for (const id of fs.readdirSync(sqlDir)) {
      for (const f of ['es.md', 'en.md']) {
        const prose = fs
          .readFileSync(path.join(sqlDir, id, f), 'utf8')
          .replace(/```[\s\S]*?```/g, '')
          .replace(/^(\s+)code: \|-?\n(?:\1\s+.*\n|\n)*/gm, '')
        if (/Angular|NgRx|RxJS/i.test(prose)) offenders.push(`${id}/${f}`)
      }
    }
    expect(offenders).toEqual([])
  })
})
