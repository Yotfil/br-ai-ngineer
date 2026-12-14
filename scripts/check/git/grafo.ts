/**
 * Comprueba que un grafo dibujado (bloque ```text grafo, design.md de pista-git, decisión 3) corresponde al
 * repositorio en ese punto, como lo muestra `git log --oneline --graph --all` (sin el stash).
 *
 * El dibujo usa la notación del original: una letra por commit, unidos por `---`, las ramas en diagonal con `/` y
 * `\`, el nombre de cada rama a la derecha de su punta y `← HEAD` junto a la rama en la que estás. Varios nombres
 * en la misma punta van separados por comas, o en la línea de abajo, solos. `HEAD` sin rama a la izquierda es un
 * detached HEAD en ese commit.
 *
 * Lo que se comprueba: ancho de 38 caracteres como máximo; las mismas letras que commits alcanzables; cada
 * `X---Y` es un padre y su hijo; cada nombre apunta a la letra de su línea; están todas las ramas locales; y HEAD.
 * Las diagonales no se comprueban: quien escribe compara con `--grafos`.
 */
import { MENSAJE_DE, type Repo } from './historia.ts'

export const ANCHO_MAXIMO = 38

export interface Real {
  /** Letra de cada commit alcanzable (hash completo → letra); los que no tienen letra, sin entrada. */
  letra: Map<string, string>
  /** Hash de cada letra. */
  hash: Map<string, string>
  padres: Map<string, string[]>
  /** Mensaje de cada commit sin letra. */
  sinLetra: { hash: string; mensaje: string }[]
  /** Nombre corto de cada rama local, rama remota y tag → hash del commit. */
  refs: Map<string, string>
  ramasLocales: string[]
  head: { rama: string | null; hash: string | null }
}

/** Lee el repositorio de Carla y pone letra a cada commit alcanzable. */
export function leerReal(r: Repo, letrasPieza: Record<string, string> = {}): Real {
  const real: Real = { letra: new Map(), hash: new Map(), padres: new Map(), sinLetra: [], refs: new Map(), ramasLocales: [], head: { rama: null, hash: null } }
  if (r.gitResultado(['rev-parse', '--git-dir']).status !== 0) return real
  const sym = r.gitResultado(['symbolic-ref', '-q', '--short', 'HEAD'])
  const head = r.gitResultado(['rev-parse', '-q', '--verify', 'HEAD'])
  real.head = { rama: sym.status === 0 ? sym.out.trim() : null, hash: head.status === 0 ? head.out.trim() : null }
  if (!real.head.hash && !r.git(['for-each-ref', '--count=1', 'refs/heads', 'refs/remotes', 'refs/tags']).trim()) return real
  const deHash = new Map([...r.letraDe].map(([l, h]) => [h, l]))
  const porMensaje = new Map([...MENSAJE_DE].map(([l, m]) => [m, l]))
  const log = r.git(['log', '--exclude=refs/stash', '--all', '--format=%H%x09%P%x09%s'])
  for (const linea of log.split('\n').filter(Boolean)) {
    const [hash, padres, mensaje] = linea.split('\t')
    real.padres.set(hash, padres ? padres.split(' ') : [])
    const l =
      deHash.get(hash) ??
      letrasPieza[hash.slice(0, 7)] ??
      letrasPieza[mensaje] ??
      ((real.padres.get(hash) ?? []).length >= 2 ? 'M' : porMensaje.has(mensaje) ? `${porMensaje.get(mensaje)}'` : mensaje.startsWith('Revert "') ? 'R' : undefined)
    if (!l) {
      real.sinLetra.push({ hash, mensaje })
      continue
    }
    if (real.hash.has(l) && real.hash.get(l) !== hash) throw new Error(`dos commits tienen la letra ${l}: declara otra letra para uno de ellos en \`letras\` de la pieza`)
    real.letra.set(hash, l)
    real.hash.set(l, hash)
  }
  const refs = r.git(['for-each-ref', '--format=%(refname)%09%(objectname)%09%(*objectname)', 'refs/heads', 'refs/remotes', 'refs/tags'])
  for (const linea of refs.split('\n').filter(Boolean)) {
    const [ref, obj, peeled] = linea.split('\t')
    const corto = ref.replace(/^refs\/(heads|remotes|tags)\//, '')
    if (corto.endsWith('/HEAD')) continue
    real.refs.set(corto, peeled || obj)
    if (ref.startsWith('refs/heads/')) real.ramasLocales.push(corto)
  }
  return real
}

const RE_LETRA = /(?<![A-Za-z0-9_])([A-Z]'?)(?![A-Za-z0-9_'])/g
const SOLO_TRAZOS = /^[\s/\\|-]*$/

interface Dibujo {
  letras: Set<string>
  pares: [string, string][]
  nombres: { nombre: string; letra: string; linea: number }[]
  head: { rama: string } | { letra: string } | null
  errores: string[]
}

/** Lee el dibujo: letras, pares unidos por guiones, nombres con su punta y dónde está HEAD. */
export function leerDibujo(texto: string): Dibujo {
  const d: Dibujo = { letras: new Set(), pares: [], nombres: [], head: null, errores: [] }
  let ultimaPunta: string | null = null
  texto.split('\n').forEach((linea, i) => {
    const n = i + 1
    if ([...linea].length > ANCHO_MAXIMO) d.errores.push(`la línea ${n} mide ${[...linea].length} caracteres (máximo ${ANCHO_MAXIMO})`)
    const ms = [...linea.matchAll(RE_LETRA)]
    ms.forEach((m) => d.letras.add(m[1]))
    ms.forEach((m, k) => {
      if (k === 0) return
      const prev = ms[k - 1]
      const entre = linea.slice(prev.index + prev[0].length, m.index)
      if (/^-+$/.test(entre)) d.pares.push([prev[1], m[1]])
    })
    let resto: string
    if (ms.length) {
      const ult = ms[ms.length - 1]
      ultimaPunta = ult[1]
      resto = linea.slice(ult.index + ult[0].length)
    } else {
      if (SOLO_TRAZOS.test(linea)) return
      resto = linea
    }
    if (!resto.trim()) return
    if (!ultimaPunta) {
      d.errores.push(`la línea ${n} tiene nombres sin ningún commit a su izquierda`)
      return
    }
    for (const parte of resto.split(',').map((p) => p.trim()).filter(Boolean)) {
      const flecha = /^(\S+)\s*←\s*HEAD$/.exec(parte)
      if (flecha) {
        d.nombres.push({ nombre: flecha[1], letra: ultimaPunta, linea: n })
        if (d.head) d.errores.push(`HEAD aparece más de una vez (línea ${n})`)
        d.head = { rama: flecha[1] }
      } else if (parte === 'HEAD') {
        if (d.head) d.errores.push(`HEAD aparece más de una vez (línea ${n})`)
        d.head = { letra: ultimaPunta }
      } else if (/^[a-z0-9][\w./-]*$/i.test(parte)) {
        d.nombres.push({ nombre: parte, letra: ultimaPunta, linea: n })
      } else d.errores.push(`la línea ${n} tiene un nombre que no se entiende: "${parte}"`)
    }
  })
  return d
}

/** Problemas del dibujo frente al repositorio real; vacío si corresponde. */
export function compararGrafo(texto: string, real: Real): string[] {
  const d = leerDibujo(texto)
  const p = [...d.errores]
  for (const { hash, mensaje } of real.sinLetra) p.push(`el commit ${hash.slice(0, 7)} ("${mensaje}") no tiene letra: decláralo en \`letras\` de la pieza`)
  const reales = new Set(real.hash.keys())
  for (const l of d.letras) if (!reales.has(l)) p.push(`dibuja ${l}, que no es alcanzable desde ninguna rama, rama remota, tag ni HEAD en este punto`)
  for (const l of reales) if (!d.letras.has(l)) p.push(`no dibuja ${l}, que sí es alcanzable en este punto`)
  for (const [x, y] of d.pares) {
    const hx = real.hash.get(x)
    const hy = real.hash.get(y)
    if (hx && hy && !(real.padres.get(hy) ?? []).includes(hx)) p.push(`dibuja ${x}---${y}, pero ${x} no es padre de ${y}`)
  }
  for (const { nombre, letra, linea } of d.nombres) {
    const h = real.refs.get(nombre)
    if (!h) p.push(`la línea ${linea} nombra "${nombre}", que no es una rama, una rama remota ni un tag en este punto`)
    else if (real.letra.get(h) !== letra) p.push(`la línea ${linea} pone "${nombre}" en ${letra}, y apunta a ${real.letra.get(h) ?? h.slice(0, 7)}`)
  }
  const dibujadas = new Set(d.nombres.map((x) => x.nombre))
  for (const rama of real.ramasLocales) if (!dibujadas.has(rama)) p.push(`no dibuja la rama ${rama}`)
  if (!d.head) p.push('no dibuja HEAD')
  else if ('rama' in d.head) {
    if (real.head.rama !== d.head.rama) p.push(`pone HEAD en la rama ${d.head.rama}, y está ${real.head.rama ? `en ${real.head.rama}` : 'separado (detached)'}`)
  } else if (real.head.rama) p.push(`dibuja HEAD separado en ${d.head.letra}, y está en la rama ${real.head.rama}`)
  else if (real.head.hash && real.letra.get(real.head.hash) !== d.head.letra) p.push(`dibuja HEAD en ${d.head.letra}, y está en ${real.letra.get(real.head.hash) ?? real.head.hash.slice(0, 7)}`)
  return p
}

/** `git log --oneline --graph --all` (sin el stash) con la letra delante de cada hash, para comparar a ojo. */
export function grafoConLetras(r: Repo, real: Real): string {
  const out = r.git(['log', '--oneline', '--graph', '--decorate', '--exclude=refs/stash', '--all'])
  const corto = new Map([...real.letra].map(([h, l]) => [h.slice(0, 7), l]))
  return out.replace(/\b([0-9a-f]{7})\b/g, (h) => `${corto.get(h) ?? '?'}=${h}`).trimEnd()
}
