/**
 * Verificación de la pista SQL contra PostgreSQL 17 (design.md de pista-sql, decisión 4).
 *
 * Para cada pieza de `content/sql/` y cada idioma: crea una base nueva con `esquema.sql` y `datos.sql`,
 * ejecuta en orden, en una sola sesión de `psql`, todos los bloques ```sql del texto (de cualquier sección),
 * y compara lo que devuelve cada uno con el bloque ```text que lo sigue, si lo hay. Lo que un tema modifica no
 * hay que deshacerlo: cada tema y cada idioma empiezan con una base recién copiada de la plantilla.
 *
 * Un bloque que no se ejecuta lleva `sin-ejecutar` después del lenguaje en la valla (```sql sin-ejecutar).
 * El lector no lo ve: la app solo mira la primera palabra de la valla. El bloque ```text que lo sigue no se compara.
 *
 * No entra en `npm test`: necesita el contenedor de `compose.yaml` en marcha. Uso, desde la raíz:
 *   npx tsx scripts/check/sql/verificar.ts                 todas las piezas
 *   npx tsx scripts/check/sql/verificar.ts <id> [<id>…]    solo esas
 *   … --ejercicios                                         además, muestra lo que devuelve el código SQL de cada ejercicio
 *   … --salida                                             además, muestra lo que devolvió cada bloque
 * Termina con código 1 si algún resultado no coincide, si un bloque sin resultado escrito da un error o si los
 * dos idiomas no tienen los mismos bloques y resultados.
 */
import { spawnSync } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import matter from 'gray-matter'
import { CONTENT, ROOT } from '../shared.ts'

const CONTENEDOR = process.env.PISTA_SQL_CONTENEDOR ?? 'pista-sql-postgres'
const USUARIO = 'tienda'
const PLANTILLA = 'pista_sql_plantilla'
const BASE_TEMA = 'pista_sql_tema'
const DIR = path.join(ROOT, 'scripts', 'check', 'sql')
const SQL_DIR = path.join(CONTENT, 'sql')
/** Atributos que admite la valla de un bloque ```sql, después del lenguaje. */
const ATRIBUTOS = new Set(['sin-ejecutar'])
const MARCA = (i: number) => `@@pista-sql-bloque-${i}@@`

/** Ejecuta `sql` con psql dentro del contenedor y devuelve stdout y stderr juntos, en el orden en que salieron. */
function psql(db: string, sql: string, extra: string[] = []): { out: string; status: number } {
  const r = spawnSync(
    'docker',
    ['exec', '-i', '-e', 'PGTZ=UTC', CONTENEDOR, 'sh', '-c', `psql -X -U ${USUARIO} -d ${db} ${extra.join(' ')} 2>&1`],
    { input: sql, encoding: 'utf8' },
  )
  if (r.error) throw r.error
  return { out: r.stdout, status: r.status ?? 1 }
}

/** Crea `db` desde cero; con `plantilla`, como copia de ella. */
function recrear(db: string, plantilla?: string): void {
  const r = psql('postgres', `DROP DATABASE IF EXISTS ${db} WITH (FORCE);\nCREATE DATABASE ${db}${plantilla ? ` TEMPLATE ${plantilla}` : ''};\n`, ['-q', '-v', 'ON_ERROR_STOP=1'])
  if (r.status !== 0) throw new Error(`no se pudo crear la base ${db}:\n${r.out}`)
}

/** Líneas sin espacios al final y sin líneas vacías al principio ni al final. */
function normalizar(text: string): string {
  const lines = text.split('\n').map((l) => l.replace(/\s+$/, ''))
  while (lines.length && !lines[0]) lines.shift()
  while (lines.length && !lines[lines.length - 1]) lines.pop()
  return lines.join('\n')
}

interface Bloque {
  lang: string
  attrs: string[]
  code: string
  /** Línea de la valla de apertura en el archivo (1 = primera línea del archivo). */
  line: number
}

/** Bloques de código del cuerpo, en orden, con el lenguaje y los atributos de su valla. */
function bloques(body: string, offset: number): Bloque[] {
  const out: Bloque[] = []
  let open: Bloque | null = null
  let lines: string[] = []
  body.split(/\r?\n/).forEach((line, i) => {
    const fence = /^\s*(```|~~~)\s*(.*)$/.exec(line)
    if (fence) {
      if (open) {
        out.push({ ...open, code: lines.join('\n') })
        open = null
      } else {
        const [lang = '', ...attrs] = fence[2].trim().split(/\s+/).filter(Boolean)
        open = { lang: lang.toLowerCase(), attrs, code: '', line: offset + i + 1 }
        lines = []
      }
      return
    }
    if (open) lines.push(line)
  })
  return out
}

interface Caso {
  bloque: Bloque
  /** Resultado escrito: el bloque ```text que sigue al ```sql, si lo hay. */
  esperado?: Bloque
}

interface Informe {
  casos: Caso[]
  salidas: string[]
  problemas: string[]
}

function verificarArchivo(file: string, verSalida: boolean): Informe {
  const raw = fs.readFileSync(file, 'utf8')
  const parsed = matter(raw)
  const offset = raw.slice(0, raw.length - parsed.content.length).split('\n').length - 1
  const todos = bloques(parsed.content, offset)
  const rel = path.relative(ROOT, file)
  const problemas: string[] = []
  const casos: Caso[] = []
  todos.forEach((b, i) => {
    if (b.lang !== 'sql') return
    for (const a of b.attrs) if (!ATRIBUTOS.has(a)) problemas.push(`${rel}:${b.line}: atributo de valla desconocido "${a}" (admitidos: ${[...ATRIBUTOS].join(', ')})`)
    const sig = todos[i + 1]
    casos.push({ bloque: b, ...(sig && (sig.lang === 'text' || sig.lang === 'txt') ? { esperado: sig } : {}) })
  })
  const ejecutables = casos.filter((c) => !c.bloque.attrs.includes('sin-ejecutar'))
  const salidas: string[] = []
  if (ejecutables.length) {
    recrear(BASE_TEMA, PLANTILLA)
    const script = ejecutables.map((c, i) => `${c.bloque.code}\n\\echo ${MARCA(i)}\n`).join('')
    const { out } = psql(BASE_TEMA, script)
    let resto = out
    ejecutables.forEach((c, i) => {
      const at = resto.indexOf(MARCA(i))
      if (at < 0) {
        problemas.push(`${rel}:${c.bloque.line}: no se encontró la salida del bloque (¿quedó una cadena o un paréntesis sin cerrar?)`)
        salidas.push('')
        return
      }
      const salida = normalizar(resto.slice(0, at))
      resto = resto.slice(at + MARCA(i).length)
      salidas.push(salida)
      if (verSalida) console.log(`--- ${rel}:${c.bloque.line}\n${salida}\n`)
      if (c.esperado) {
        const esperado = normalizar(c.esperado.code)
        if (esperado !== salida) problemas.push(`${rel}:${c.bloque.line}: el resultado no coincide.\n  escrito (línea ${c.esperado.line}):\n${indent(esperado)}\n  PostgreSQL:\n${indent(salida)}`)
      } else if (/^(ERROR|FATAL|psql:)/m.test(salida)) {
        problemas.push(`${rel}:${c.bloque.line}: el bloque no tiene resultado escrito y PostgreSQL respondió con un error:\n${indent(salida)}`)
      }
    })
  }
  return { casos, salidas, problemas }
}

const indent = (s: string) => s.split('\n').map((l) => `      ${l}`).join('\n')

/** El código SQL de los ejercicios de opción múltiple (`lang: sql`), cada uno en una base recién copiada. */
function ejercicios(file: string): string[] {
  const front = matter(fs.readFileSync(file, 'utf8')).data as { exercises?: { type: string; items: { q: string; code?: string; lang?: string }[] }[] }
  const out: string[] = []
  for (const g of front.exercises ?? []) {
    if (g.type !== 'choice') continue
    for (const it of g.items) {
      if (!it.code || (it.lang ?? '').toLowerCase() !== 'sql') continue
      recrear(BASE_TEMA, PLANTILLA)
      out.push(`>>> ${it.q}\n${it.code.trim()}\n${normalizar(psql(BASE_TEMA, it.code).out)}`)
    }
  }
  return out
}

function main(): void {
  const args = process.argv.slice(2)
  const verEjercicios = args.includes('--ejercicios')
  const verSalida = args.includes('--salida')
  const pedidos = args.filter((a) => !a.startsWith('--'))

  const ping = spawnSync('docker', ['exec', CONTENEDOR, 'pg_isready', '-U', USUARIO], { encoding: 'utf8' })
  if (ping.status !== 0) {
    console.error(`[sql] El contenedor ${CONTENEDOR} no responde. Levántalo con:\n  docker compose -f scripts/check/sql/compose.yaml up -d\n${ping.stderr ?? ''}`)
    process.exit(1)
  }
  recrear(PLANTILLA)
  for (const archivo of ['esquema.sql', 'datos.sql']) {
    const r = psql(PLANTILLA, fs.readFileSync(path.join(DIR, archivo), 'utf8'), ['-q', '-v', 'ON_ERROR_STOP=1'])
    if (r.status !== 0) {
      console.error(`[sql] ${archivo} falló:\n${r.out}`)
      process.exit(1)
    }
  }

  const temas = fs.existsSync(SQL_DIR) ? fs.readdirSync(SQL_DIR).filter((d) => fs.statSync(path.join(SQL_DIR, d)).isDirectory()).sort() : []
  const faltan = pedidos.filter((p) => !temas.includes(p))
  if (faltan.length) {
    console.error(`[sql] No existen en content/sql/: ${faltan.join(', ')}`)
    process.exit(1)
  }
  let fallos = 0
  for (const tema of pedidos.length ? pedidos : temas) {
    const informes: Record<string, Informe> = {}
    for (const locale of ['es', 'en']) {
      const file = path.join(SQL_DIR, tema, `${locale}.md`)
      if (!fs.existsSync(file)) continue
      const inf = verificarArchivo(file, verSalida)
      informes[locale] = inf
      const ejecutados = inf.casos.filter((c) => !c.bloque.attrs.includes('sin-ejecutar'))
      const comparados = ejecutados.filter((c) => c.esperado).length
      const sin = inf.casos.length - ejecutados.length
      console.log(`${inf.problemas.length ? '✗' : '✓'} ${tema} (${locale}): ${ejecutados.length} bloques ejecutados, ${comparados} comparados, ${sin} sin ejecutar`)
      for (const p of inf.problemas) console.log(`  ${p}`)
      fallos += inf.problemas.length
      if (verEjercicios) for (const e of ejercicios(file)) console.log(`${e.split('\n').map((l) => `  ${l}`).join('\n')}\n`)
    }
    // Paridad: los mismos bloques sql, con las mismas marcas, y los mismos resultados escritos en los dos idiomas.
    const { es, en } = informes
    if (es && en) {
      const firma = (inf: Informe) => inf.casos.map((c) => `${c.bloque.attrs.join(' ')}|${c.esperado ? normalizar(c.esperado.code) : '(sin resultado escrito)'}`)
      const [a, b] = [firma(es), firma(en)]
      if (a.length !== b.length) {
        console.log(`  ✗ ${tema}: ${a.length} bloques sql en "es" y ${b.length} en "en"`)
        fallos++
      } else {
        a.forEach((x, i) => {
          if (x !== b[i]) {
            console.log(`  ✗ ${tema}: el bloque sql ${i + 1} tiene distinta marca o distinto resultado escrito en "es" (línea ${es.casos[i].bloque.line}) y en "en" (línea ${en.casos[i].bloque.line})`)
            fallos++
          }
        })
      }
    }
  }
  if (!temas.length) console.log('[sql] content/sql/ no tiene piezas todavía.')
  if (fallos) {
    console.log(`\n[sql] ${fallos} ${fallos === 1 ? 'problema' : 'problemas'}.`)
    process.exitCode = 1
  } else console.log('\n[sql] Todo coincide.')
}

main()
