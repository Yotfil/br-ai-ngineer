// @vitest-environment node
/**
 * Pista POO (specs/content-model y specs/concept-graph del cambio pista-poo). Lo que ya se puede comprobar desde el
 * piloto: la pista deja de estar pendiente y la regla de los nombres sobre las piezas que ya existen. La prueba de la
 * pista entera (número de piezas, grupos, hogar de los conceptos) llega con la tarea 4.5.
 */
import fs from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'
import { buildContent } from './build.ts'

const appRoot = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../..')
const contentDir = path.join(appRoot, 'content')
const oopDir = path.join(contentDir, 'oop')
const build = () => buildContent(contentDir)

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

describe('Pista POO (specs/content-model; pista-poo)', () => {
  it('La pista deja de estar pendiente: POO ya no figura como pista sin temas, y Git sí', async () => {
    const { graph } = await build()
    expect(graph.tracks.find((t) => t.id === 'oop')!.empty).toBe(false)
    expect(graph.tracks.filter((t) => t.empty).map((t) => t.id)).toEqual(['git'])
  })

  it('Clases del proyecto de ejemplo: fuera de un paso marcado y del paso de proyecto, ningún bloque define una clase de la tienda', () => {
    const offenders: string[] = []
    let scanned = 0
    const pieces = fs.readdirSync(oopDir).filter((d) => fs.existsSync(path.join(oopDir, d, 'meta.yaml')))
    expect(pieces.length).toBeGreaterThan(0)
    for (const id of pieces) {
      if (fs.readFileSync(path.join(oopDir, id, 'meta.yaml'), 'utf8').includes('kind: project')) continue
      for (const lang of ['es', 'en']) {
        for (const { where, code } of unmarkedBlocks(path.join(oopDir, id, `${lang}.md`))) {
          scanned++
          const m = DEFINES_STORE_CLASS.exec(code)
          if (m) offenders.push(`${id}/${lang}.md, ${where}: class ${m[1]}`)
        }
      }
    }
    expect(offenders).toEqual([])
    // clases-y-objetos solo: 6 bloques de pasos sin marca, bad, good y el código de un ejercicio, en dos idiomas.
    expect(scanned).toBeGreaterThanOrEqual(18)
  })

  it('La regla de los nombres detecta una clase de la tienda fuera de los pasos permitidos', () => {
    expect(DEFINES_STORE_CLASS.test('class Pedido:\n    pass')).toBe(true)
    expect(DEFINES_STORE_CLASS.test('class PedidoConEstados:\n    pass')).toBe(false)
    expect(DEFINES_STORE_CLASS.test('class Carrito:\n    pass')).toBe(false)
  })
})
