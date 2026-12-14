// @vitest-environment node
/**
 * Pista POO completa (specs/content-model y specs/concept-graph del cambio pista-poo; tareas 1.8, 4.4 y 4.5): las 16
 * piezas y sus grupos, el hogar de los conceptos, la regla de los nombres y los enlaces desde la pista Python.
 */
import fs from 'node:fs'
import path from 'node:path'
import YAML from 'yaml'
import { describe, expect, it } from 'vitest'
import { buildContent } from './build.ts'

const appRoot = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../..')
const contentDir = path.join(appRoot, 'content')
const oopDir = path.join(contentDir, 'oop')
let built: ReturnType<typeof buildContent> | undefined
const build = () => (built ??= buildContent(contentDir))   // una sola compilación para todo el archivo
const metaOf = (dir: string, id: string) => YAML.parse(fs.readFileSync(path.join(contentDir, dir, id, 'meta.yaml'), 'utf8')) as { related?: string[]; concepts?: string[] }

// content-map.md, sección 1: orden de la pista (posición = orden), grupo y si es entrada de proyecto.
const FINAL_ORDER: [id: string, group: 'clases' | 'diseno-de-clases' | 'patrones', proyecto?: true][] = [
  ['clases-y-objetos', 'clases'],
  ['atributos-y-metodos-de-clase', 'clases'],
  ['encapsulamiento-y-abstraccion', 'clases'],
  ['herencia', 'clases'],
  ['polimorfismo', 'clases'],
  ['cuatro-pilares', 'clases'],
  ['proyecto-las-clases-de-la-tienda', 'clases', true],
  ['clases-abstractas-y-protocolos', 'diseno-de-clases'],
  ['composicion-vs-herencia', 'diseno-de-clases'],
  ['solid', 'diseno-de-clases'],
  ['inyeccion-de-dependencias', 'diseno-de-clases'],
  ['acoplamiento-y-cohesion', 'diseno-de-clases'],
  ['inmutabilidad-por-diseno', 'diseno-de-clases'],
  ['proyecto-la-regla-del-stock', 'diseno-de-clases', true],
  ['strategy-y-factory', 'patrones'],
  ['observer-y-singleton', 'patrones'],
]

// content-map.md, sección 2: cada concepto de la pista con su hogar.
const OOP_CONCEPT_HOMES: Record<string, string> = {
  clase: 'clases-y-objetos',
  objeto: 'clases-y-objetos',
  constructor: 'clases-y-objetos',
  'atributo-de-clase': 'atributos-y-metodos-de-clase',
  classmethod: 'atributos-y-metodos-de-clase',
  staticmethod: 'atributos-y-metodos-de-clase',
  encapsulamiento: 'encapsulamiento-y-abstraccion',
  abstraccion: 'encapsulamiento-y-abstraccion',
  property: 'encapsulamiento-y-abstraccion',
  'name-mangling': 'encapsulamiento-y-abstraccion',
  super: 'herencia',
  sobrescritura: 'herencia',
  'duck-typing': 'polimorfismo',
  sobrecarga: 'polimorfismo',
  'pilares-de-la-poo': 'cuatro-pilares',
  'clase-abstracta': 'clases-abstractas-y-protocolos',
  protocol: 'clases-abstractas-y-protocolos',
  composicion: 'composicion-vs-herencia',
  'responsabilidad-unica': 'solid',
  'abierto-cerrado': 'solid',
  'sustitucion-de-liskov': 'solid',
  'segregacion-de-interfaces': 'solid',
  'inversion-de-dependencias': 'solid',
  'doble-de-prueba': 'inyeccion-de-dependencias',
  acoplamiento: 'acoplamiento-y-cohesion',
  cohesion: 'acoplamiento-y-cohesion',
  inmutabilidad: 'inmutabilidad-por-diseno',
  'dataclass-congelada': 'inmutabilidad-por-diseno',
  strategy: 'strategy-y-factory',
  factory: 'strategy-y-factory',
  observer: 'observer-y-singleton',
  singleton: 'observer-y-singleton',
}

// design.md, decisión 9: cada tema de Python enlaza a un tema o concepto de POO, en `related` y en su texto.
const PYTHON_LINKS: [python: string, oop: string][] = [
  ['inyeccion-con-depends', 'inyeccion-de-dependencias'],
  ['pytest-y-testclient', 'inyeccion-de-dependencias'],
  ['identidad-copias-mutabilidad', 'inmutabilidad'],
  ['dataclasses-y-pydantic', 'clases-y-objetos'],
  ['tipado-y-type-hints', 'protocol'],
]

// design.md, decisión 2: las clases de la tienda (openspec/proyecto-tienda.md, "La tienda en la pista POO").
const STORE_CLASSES = [
  'Producto', 'Cliente', 'Pedido', 'LineaPedido', 'Pago', 'Settings', 'StockInsuficiente', 'EmailYaRegistrado',
  'ProductoImportado', 'PedidoCrear', 'LineaCrear', 'PedidoPublico', 'ProductoPublico', 'ClienteBase', 'ClienteCrear',
  'ClientePublico', 'ClienteActualizar', 'Token', 'PagoCrear', 'PagoPublico',
]
const DEFINES_STORE_CLASS = new RegExp(`^\\s*class (${STORE_CLASSES.join('|')})\\b`, 'm')
const FENCE = /^```\w*[^\n]*\n([\s\S]*?)^```/gm

/** Bloques de código que no están en un paso marcado ` {fuera}` ni en un paso de proyecto, con dónde están. */
function unmarkedBlocks(file: string): { where: string; code: string }[] {
  const text = fs.readFileSync(file, 'utf8')
  const out: { where: string; code: string }[] = []
  // El código de los ejercicios (frontmatter) también cuenta.
  const front = /^---\n([\s\S]*?)\n---\n/.exec(text)![1]
  for (const m of front.matchAll(/code: \|-?\n((?: {10}.*\n|\n)+)/g)) out.push({ where: 'exercises', code: m[1].replace(/^ {10}/gm, '') })
  const body = text.slice(text.indexOf('\n---\n', 4) + 5)
  for (const sec of body.split(/^## /m).slice(1)) {
    const name = sec.split('\n', 1)[0].trim()
    const steps = name === 'code:example' ? sec.split(/^### /m).slice(1) : [sec]
    for (const step of steps) {
      const title = name === 'code:example' ? step.split('\n', 1)[0] : name
      if (/\{fuera\}\s*$/.test(title) || /(En el proyecto|In the project):/.test(title)) continue
      for (const m of step.matchAll(FENCE)) out.push({ where: `${name} · ${title}`, code: m[1] })
    }
  }
  return out
}

/** HTML de todas las secciones de un tema en un idioma. */
async function htmlOf(id: string, lang: 'es' | 'en'): Promise<string> {
  const { topics } = await build()
  return Object.values(topics[lang].find((t) => t.id === id)!.sections).join('\n')
}

describe('Pista POO completa (specs/content-model; pista-poo 4.5)', () => {
  it('Cobertura de la pista: 16 entradas con orden consecutivo de 1 a 16: 7, 7 y 2 por grupo', async () => {
    const { graph } = await build()
    const entries = graph.nodes.filter((n) => n.track === 'oop' && n.type === 'topic').sort((a, b) => a.order! - b.order!)
    expect(entries.map((n) => ({ id: n.id, order: n.order, group: n.group, project: n.kind === 'project' }))).toEqual(
      FINAL_ORDER.map(([id, group, proyecto], i) => ({ id, order: i + 1, group, project: proyecto === true })),
    )
    const count = (g: string) => entries.filter((n) => n.group === g).length
    expect([count('clases'), count('diseno-de-clases'), count('patrones')]).toEqual([7, 7, 2])
    expect(fs.readdirSync(oopDir).filter((f) => fs.statSync(path.join(oopDir, f)).isDirectory()).sort()).toEqual(FINAL_ORDER.map(([id]) => id).sort())
  })

  it('Tema de herencia: está en "Clases y pilares", es distinto del de los cuatro pilares y va antes', async () => {
    const { topics, graph } = await build()
    const node = (id: string) => graph.nodes.find((n) => n.id === id)!
    const title = (id: string) => topics.es.find((t) => t.id === id)!.title
    expect([node('herencia').group, node('cuatro-pilares').group]).toEqual(['clases', 'clases'])
    expect(title('herencia')).not.toBe(title('cuatro-pilares'))
    expect(node('herencia').order!).toBeLessThan(node('cuatro-pilares').order!)
  })

  it('Patrones partidos: el grupo "Patrones de diseño" lista por separado Strategy y Factory, y Observer y Singleton', async () => {
    const { topics, graph } = await build()
    const patrones = graph.nodes.filter((n) => n.track === 'oop' && n.group === 'patrones').sort((a, b) => a.order! - b.order!)
    expect(patrones.map((n) => topics.es.find((t) => t.id === n.id)!.title)).toEqual(['Patrones: Strategy y Factory', 'Patrones: Observer y Singleton'])
  })

  it('Entradas de proyecto de la pista: cada una es la última de su grupo', async () => {
    const { topics } = await build()
    const oop = topics.es.filter((t) => t.track === 'oop').sort((a, b) => a.order - b.order)
    const titles = oop.map((t) => t.title)
    expect(titles[6]).toBe('Proyecto: las clases de la tienda')
    expect(titles[13]).toBe('Proyecto: la regla del stock, pieza por pieza')
    expect(oop.filter((t) => t.kind === 'project').map((t) => t.id)).toEqual(['proyecto-las-clases-de-la-tienda', 'proyecto-la-regla-del-stock'])
  })

  it('Clases del proyecto de ejemplo: fuera de un paso marcado y del paso de proyecto, ningún bloque define una clase de la tienda', () => {
    const offenders: string[] = []
    let scanned = 0
    for (const [id, , proyecto] of FINAL_ORDER) {
      if (proyecto) continue
      for (const lang of ['es', 'en']) {
        for (const { where, code } of unmarkedBlocks(path.join(oopDir, id, `${lang}.md`))) {
          scanned++
          const m = DEFINES_STORE_CLASS.exec(code)
          if (m) offenders.push(`${id}/${lang}.md, ${where}: class ${m[1]}`)
        }
      }
    }
    expect(offenders).toEqual([])
    expect(scanned).toBeGreaterThanOrEqual(200)
  })

  it('La regla de los nombres detecta una clase de la tienda fuera de los pasos permitidos', () => {
    expect(DEFINES_STORE_CLASS.test('class Pedido:\n    pass')).toBe(true)
    expect(DEFINES_STORE_CLASS.test('class PedidoConEstados:\n    pass')).toBe(false)
    expect(DEFINES_STORE_CLASS.test('class Carrito:\n    pass')).toBe(false)
  })

  it('Los conceptos de la pista, cada uno con su hogar', async () => {
    const { graph } = await build()
    const concepts = graph.nodes.filter((n) => n.track === 'oop' && n.type === 'concept')
    expect(Object.fromEntries(concepts.map((n) => [n.id, n.parent]).sort())).toEqual(Object.fromEntries(Object.entries(OOP_CONCEPT_HOMES).sort()))
  })

  it('Ningún concepto de otra pista se declara de nuevo en la pista POO', () => {
    const others = ['python', 'rest', 'sql'].flatMap((dir) => fs.readdirSync(path.join(contentDir, dir)).flatMap((id) => metaOf(dir, id).concepts ?? []))
    const oop = FINAL_ORDER.flatMap(([id]) => metaOf('oop', id).concepts ?? [])
    expect(oop.filter((c) => others.includes(c))).toEqual([])
  })

  it('Hogar de la inyección de dependencias y de la inmutabilidad: los cinco temas de Python enlazan a POO, en los dos idiomas', async () => {
    const { graph } = await build()
    for (const [python, oop] of PYTHON_LINKS) {
      expect(metaOf('python', python).related, python).toContain(oop)
      expect(graph.nodes.find((n) => n.id === oop)!.track, oop).toBe('oop')
      for (const lang of ['es', 'en'] as const) expect(await htmlOf(python, lang), `${python} ${lang}`).toContain(`data-node="${oop}"`)
    }
    expect(graph.nodes.find((n) => n.id === 'inyeccion-de-dependencias')!.type).toBe('topic')
    expect(graph.nodes.find((n) => n.id === 'inmutabilidad')!.parent).toBe('inmutabilidad-por-diseno')
  })

  it('Concepto compartido con Python: el tema de inmutabilidad se relaciona con dataclass y mutabilidad, que siguen en Python', async () => {
    const { graph } = await build()
    const meta = metaOf('oop', 'inmutabilidad-por-diseno')
    expect(meta.related).toEqual(expect.arrayContaining(['dataclass', 'mutabilidad']))
    expect(meta.concepts).not.toContain('dataclass')
    expect(meta.concepts).not.toContain('mutabilidad')
    expect(graph.nodes.find((n) => n.id === 'dataclass')!.parent).toBe('dataclasses-y-pydantic')
    expect(graph.nodes.find((n) => n.id === 'mutabilidad')!.parent).toBe('identidad-copias-mutabilidad')
  })

  it('Argumento por defecto mutable: POO no tiene un concepto propio, y el tema de inmutabilidad enlaza el de Python', async () => {
    const { graph } = await build()
    expect(graph.nodes.filter((n) => n.track === 'oop' && n.type === 'concept' && /default|defecto/.test(n.id))).toEqual([])
    expect(graph.nodes.find((n) => n.id === 'default-mutable')!.track).toBe('python')
    for (const lang of ['es', 'en'] as const) expect(await htmlOf('inmutabilidad-por-diseno', lang), lang).toContain('data-node="default-mutable"')
  })

  it('Enlace entre Python y POO (specs/concept-graph): en el grafo, "inyeccion-con-depends" está unido al tema de inyección de dependencias', async () => {
    const { graph } = await build()
    const pair = (a: string, b: string) => graph.links.some((l) => [l.source, l.target].includes(a) && [l.source, l.target].includes(b))
    expect(pair('inyeccion-con-depends', 'inyeccion-de-dependencias')).toBe(true)
  })

  it('La pista deja de estar pendiente: POO ya no figura como pista sin temas (desde pista-git, no queda ninguna)', async () => {
    const { graph } = await build()
    expect(graph.tracks.find((t) => t.id === 'oop')!.empty).toBe(false)
    expect(graph.tracks.filter((t) => t.empty).map((t) => t.id)).toEqual([])
  })

  it('Sin menciones a frameworks de frontend: ningún texto fuera de los bloques de código menciona Angular, NgRx ni RxJS', () => {
    const offenders: string[] = []
    for (const [id] of FINAL_ORDER) {
      for (const f of ['es.md', 'en.md']) {
        const prose = fs
          .readFileSync(path.join(oopDir, id, f), 'utf8')
          .replace(/```[\s\S]*?```/g, '')
          .replace(/^(\s+)code: \|-?\n(?:\1\s+.*\n|\n)*/gm, '')
        if (/Angular|NgRx|RxJS/i.test(prose)) offenders.push(`${id}/${f}`)
      }
    }
    expect(offenders).toEqual([])
  })
})
