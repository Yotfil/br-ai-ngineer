/**
 * Comprobador de la pista Git (design.md de pista-git, decisión 4).
 *
 * Para cada pieza de `content/git/` y cada idioma: monta el repositorio de ejemplo (`historia.ts`) en una carpeta
 * temporal, ejecuta en orden los bloques ```bash del texto, cada uno dentro de una pseudoterminal como la del
 * lector, y compara lo que queda en la pantalla con el bloque ```text que lo sigue. Comprueba también cada grafo
 * dibujado (```text grafo) contra el repositorio en ese punto (`grafo.ts`). Cada sección con bloques empieza en un
 * montaje nuevo del estado que declara la pieza en `scripts/check/git/piezas/<id>.ts`; dentro de una sección, los
 * bloques se ejecutan seguidos, como los teclearía el lector.
 *
 * Marcas tras el lenguaje de la valla, que el lector no ve: `bash sin-ejecutar` (necesita la red, una cuenta o
 * una herramienta que no está instalada: no se ejecuta y no lleva salida) y `text grafo` (un dibujo, no una salida).
 * Un bloque `bash` sin `text` detrás se ejecuta y no debe imprimir nada. Si la salida escrita termina en una línea
 * `[...]`, se compara solo lo anterior.
 *
 * Reproducible: autor, fechas, rama inicial, idioma (LC_ALL=C), zona horaria (UTC), largo de los hashes (7) y
 * ancho de la terminal (80) fijos, sin paginador y sin leer la configuración de Git de la máquina. Nada sale de su
 * carpeta temporal, que se borra al terminar.
 *
 * Uso, desde la raíz:
 *   npx tsx scripts/check/git/verificar.ts                 todas las piezas
 *   npx tsx scripts/check/git/verificar.ts <id> [<id>…]    solo esas
 *   … --salida      además, muestra lo que dio cada bloque
 *   … --grafos      además, en cada grafo, muestra `git log --oneline --graph --all` con la letra de cada commit
 * Termina con código 1 si algo no coincide o si los dos idiomas no tienen los mismos comandos y salidas.
 */
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { pathToFileURL } from 'node:url'
import matter from 'gray-matter'
import { CONTENT, ROOT } from '../shared.ts'
import { compararGrafo, grafoConLetras, leerReal } from './grafo.ts'
import { type Pieza, Repo } from './historia.ts'

const GIT_DIR = path.join(CONTENT, 'git')
const PIEZAS_DIR = path.join(ROOT, 'scripts', 'check', 'git', 'piezas')
/** Atributos que admite la valla de cada lenguaje, después del lenguaje. */
const ATRIBUTOS: Record<string, Set<string>> = { bash: new Set(['sin-ejecutar']), text: new Set(['grafo']) }

interface Bloque {
  lang: string
  attrs: string[]
  code: string
  /** Línea de la valla de apertura en el archivo (1 = primera línea). */
  line: number
  /** Sección (`code:example`, `bad`…) y paso (`paso-3`, `avanzado`, `parte-2`, o la sección si no hay paso). */
  seccion: string
  paso: string
}

const PASO = /^###\s+(Paso|Step|Parte|Part|Avanzado|Advanced)\b\s*(\d+)?/i

/** Bloques de código del cuerpo, en orden, con su sección y su paso. */
function bloques(body: string, offset: number): Bloque[] {
  const out: Bloque[] = []
  let open: Omit<Bloque, 'code'> | null = null
  let lines: string[] = []
  let seccion = ''
  let paso = ''
  body.split(/\r?\n/).forEach((line, i) => {
    const fence = /^\s*(```|~~~)\s*(.*)$/.exec(line)
    if (fence) {
      if (open) {
        out.push({ ...open, code: lines.join('\n') })
        open = null
      } else {
        const [lang = '', ...attrs] = fence[2].trim().split(/\s+/).filter(Boolean)
        open = { lang: lang.toLowerCase(), attrs, line: offset + i + 1, seccion, paso }
        lines = []
      }
      return
    }
    if (open) {
      lines.push(line)
      return
    }
    const h2 = /^##\s+(\S+)\s*$/.exec(line)
    if (h2) {
      seccion = h2[1]
      paso = seccion
      return
    }
    const h3 = PASO.exec(line)
    if (h3) {
      const tipo = h3[1].toLowerCase()
      paso = tipo === 'avanzado' || tipo === 'advanced' ? 'avanzado' : `${tipo === 'parte' || tipo === 'part' ? 'parte' : 'paso'}-${h3[2]}`
    }
  })
  return out
}

/** Líneas sin espacios al final y sin líneas vacías al principio ni al final. */
function normalizar(text: string): string {
  const lines = text.split('\n').map((l) => l.replace(/\s+$/, ''))
  while (lines.length && !lines[0]) lines.shift()
  while (lines.length && !lines[lines.length - 1]) lines.pop()
  return lines.join('\n')
}

/** Los comandos de un bloque bash, sin comentarios ni líneas vacías: lo que debe ser igual en los dos idiomas. */
function comandos(code: string): string {
  return code
    .split('\n')
    .map((linea) => {
      let comilla: string | null = null
      for (let i = 0; i < linea.length; i++) {
        const c = linea[i]
        if (comilla) {
          if (c === comilla) comilla = null
        } else if (c === '"' || c === "'") comilla = c
        else if (c === '#' && (i === 0 || /\s/.test(linea[i - 1]))) return linea.slice(0, i).trimEnd()
      }
      return linea.trimEnd()
    })
    .filter(Boolean)
    .join('\n')
}

const esGrafo = (b: Bloque) => b.lang === 'text' && b.attrs.includes('grafo')
const esSalida = (b: Bloque | undefined) => !!b && (b.lang === 'text' || b.lang === 'txt') && !b.attrs.includes('grafo')
const indent = (s: string) => s.split('\n').map((l) => `      ${l}`).join('\n')

interface Informe {
  bloques: Bloque[]
  ejecutados: number
  comparados: number
  sinEjecutar: number
  grafos: number
  problemas: string[]
}

function verificarArchivo(file: string, pieza: Pieza, raiz: string, ver: { salida: boolean; grafos: boolean }): Informe {
  const raw = fs.readFileSync(file, 'utf8')
  const parsed = matter(raw)
  const offset = raw.slice(0, raw.length - parsed.content.length).split('\n').length - 1
  const todos = bloques(parsed.content, offset)
  const rel = path.relative(ROOT, file)
  const inf: Informe = { bloques: todos, ejecutados: 0, comparados: 0, sinEjecutar: 0, grafos: 0, problemas: [] }
  const r = new Repo(raiz)
  let seccionMontada: string | null = null
  let cwd = r.dir
  /** Preparaciones ya hechas y número de bloques bash vistos en cada paso de la sección actual. */
  let hechas = new Set<string>()
  let bashEnPaso = new Map<string, number>()

  const asegurar = (b: Bloque) => {
    if (seccionMontada !== b.seccion) {
      r.montar(pieza.estado)
      pieza.preparar?.(r)
      seccionMontada = b.seccion
      cwd = r.dir
      hechas = new Set()
      bashEnPaso = new Map()
    }
    const n = (bashEnPaso.get(b.paso) ?? 0) + 1
    for (const clave of n === 1 ? [b.paso, `${b.paso}.1`] : [`${b.paso}.${n}`]) {
      const hook = pieza.antes?.[clave]
      if (hook && !hechas.has(clave)) {
        hechas.add(clave)
        hook(r)
      }
    }
  }

  todos.forEach((b, i) => {
    const admitidos = ATRIBUTOS[b.lang]
    for (const a of b.attrs) {
      if (!admitidos?.has(a)) inf.problemas.push(`${rel}:${b.line}: atributo de valla desconocido "${a}" en un bloque ${b.lang}`)
    }
    if (esGrafo(b)) {
      inf.grafos++
      asegurar(b)
      const real = leerReal(r, pieza.letras)
      for (const p of compararGrafo(normalizar(b.code), real)) inf.problemas.push(`${rel}:${b.line}: grafo: ${p}`)
      if (ver.grafos) console.log(`--- ${rel}:${b.line} (grafo real)\n${grafoConLetras(r, real)}\n`)
      return
    }
    if (b.lang !== 'bash' && b.lang !== 'sh') return
    const sig = todos[i + 1]
    if (b.attrs.includes('sin-ejecutar')) {
      inf.sinEjecutar++
      if (esSalida(sig)) inf.problemas.push(`${rel}:${sig.line}: un bloque sin ejecutar no lleva salida`)
      return
    }
    asegurar(b)
    bashEnPaso.set(b.paso, (bashEnPaso.get(b.paso) ?? 0) + 1)
    const res = r.terminal(b.code, { cwd, fecha: r.tic() })
    cwd = res.cwd
    inf.ejecutados++
    const salida = normalizar(res.out)
    if (ver.salida) console.log(`--- ${rel}:${b.line} (${b.paso}, código ${res.status})\n${salida}\n`)
    if (esSalida(sig)) {
      inf.comparados++
      const escrito = normalizar(sig.code)
      const lineas = escrito.split('\n')
      const cortado = lineas[lineas.length - 1] === '[...]'
      const esperado = cortado ? lineas.slice(0, -1).join('\n') : escrito
      const obtenido = cortado ? salida.split('\n').slice(0, lineas.length - 1).join('\n') : salida
      if (esperado !== obtenido) inf.problemas.push(`${rel}:${b.line}: la salida no coincide.\n  escrita (línea ${sig.line}):\n${indent(escrito)}\n  Git:\n${indent(salida)}`)
    } else if (salida) {
      inf.problemas.push(`${rel}:${b.line}: el bloque imprime algo y no tiene salida escrita:\n${indent(salida)}`)
    } else if (res.status !== 0) {
      inf.problemas.push(`${rel}:${b.line}: el bloque terminó con código ${res.status} y no tiene salida escrita`)
    }
  })
  return inf
}

/** Lo que debe coincidir entre los dos idiomas: secciones, pasos, marcas, comandos y salidas. */
function firma(inf: Informe): string[] {
  return inf.bloques
    .filter((b) => b.lang === 'bash' || b.lang === 'sh' || b.lang === 'text' || b.lang === 'txt')
    .map((b) => `${b.seccion}|${b.paso}|${b.lang} ${b.attrs.join(' ')}|${b.lang === 'bash' || b.lang === 'sh' ? comandos(b.code) : normalizar(b.code)}`)
}

async function cargarPieza(id: string): Promise<Pieza | null> {
  const file = path.join(PIEZAS_DIR, `${id}.ts`)
  if (!fs.existsSync(file)) return null
  return ((await import(pathToFileURL(file).href)) as { default: Pieza }).default
}

async function main(): Promise<void> {
  const args = process.argv.slice(2)
  const ver = { salida: args.includes('--salida'), grafos: args.includes('--grafos') }
  const pedidos = args.filter((a) => !a.startsWith('--'))
  const piezas = fs.existsSync(GIT_DIR) ? fs.readdirSync(GIT_DIR).filter((d) => fs.statSync(path.join(GIT_DIR, d)).isDirectory()).sort() : []
  const faltan = pedidos.filter((p) => !piezas.includes(p))
  if (faltan.length) {
    console.error(`[git] No existen en content/git/: ${faltan.join(', ')}`)
    process.exit(1)
  }
  const raiz = fs.mkdtempSync(path.join(os.tmpdir(), 'pista-git-'))
  let fallos = 0
  try {
    for (const id of pedidos.length ? pedidos : piezas) {
      const pieza = await cargarPieza(id)
      if (!pieza) {
        console.log(`✗ ${id}: falta su declaración, scripts/check/git/piezas/${id}.ts`)
        fallos++
        continue
      }
      const informes: Partial<Record<'es' | 'en', Informe>> = {}
      for (const locale of ['es', 'en'] as const) {
        const file = path.join(GIT_DIR, id, `${locale}.md`)
        if (!fs.existsSync(file)) continue
        const inf = verificarArchivo(file, pieza, raiz, ver)
        informes[locale] = inf
        console.log(
          `${inf.problemas.length ? '✗' : '✓'} ${id} (${locale}): ${inf.ejecutados} bloques ejecutados, ${inf.comparados} comparados, ${inf.sinEjecutar} sin ejecutar, ${inf.grafos} grafos`,
        )
        for (const p of inf.problemas) console.log(`  ${p}`)
        fallos += inf.problemas.length
      }
      const { es, en } = informes
      if (es && en) {
        const [a, b] = [firma(es), firma(en)]
        if (a.length !== b.length) {
          console.log(`  ✗ ${id}: ${a.length} bloques bash y text en "es" y ${b.length} en "en"`)
          fallos++
        } else {
          const bs = (inf: Informe) => inf.bloques.filter((x) => ['bash', 'sh', 'text', 'txt'].includes(x.lang))
          a.forEach((x, i) => {
            if (x !== b[i]) {
              console.log(`  ✗ ${id}: el bloque ${i + 1} (bash y text) difiere entre "es" (línea ${bs(es)[i].line}) y "en" (línea ${bs(en)[i].line})`)
              fallos++
            }
          })
        }
      }
    }
  } finally {
    fs.rmSync(raiz, { recursive: true, force: true })
  }
  if (!piezas.length) console.log('[git] content/git/ no tiene piezas todavía.')
  if (fallos) {
    console.log(`\n[git] ${fallos} ${fallos === 1 ? 'problema' : 'problemas'}.`)
    process.exitCode = 1
  } else console.log('\n[git] Todo coincide.')
}

await main()
