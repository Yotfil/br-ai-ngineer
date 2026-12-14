// @vitest-environment node
/**
 * Pista Git completa (specs/content-model y specs/concept-graph del cambio pista-git; tareas 4.8 y 4.9): las 21
 * piezas y sus grupos, el hogar de los conceptos, los bloques de salida iguales en los dos idiomas, los pasos marcados
 * como ejemplo fuera de la tienda y los enlaces con la pista Python.
 */
import fs from 'node:fs'
import path from 'node:path'
import YAML from 'yaml'
import { describe, expect, it } from 'vitest'
import { buildSearchIndex } from '../../src/search/searchIndex.ts'
import { buildContent } from './build.ts'

const appRoot = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../..')
const contentDir = path.join(appRoot, 'content')
const gitDir = path.join(contentDir, 'git')
let built: ReturnType<typeof buildContent> | undefined
const build = () => (built ??= buildContent(contentDir)) // una sola compilación para todo el archivo
const metaOf = (dir: string, id: string) => YAML.parse(fs.readFileSync(path.join(contentDir, dir, id, 'meta.yaml'), 'utf8')) as { related?: string[]; concepts?: string[] }
const read = (id: string, lang: 'es' | 'en') => fs.readFileSync(path.join(gitDir, id, `${lang}.md`), 'utf8')

type Grupo = 'modelo' | 'integrar' | 'deshacer' | 'equipo' | 'herramientas'
// content-map.md, sección 1: orden de la pista (posición = orden), grupo y si es entrada de proyecto.
const FINAL_ORDER: [id: string, group: Grupo, proyecto?: true][] = [
  ['tres-areas', 'modelo'],
  ['objetos-de-git', 'modelo'],
  ['ramas-y-head', 'modelo'],
  ['merge', 'integrar'],
  ['rebase', 'integrar'],
  ['merge-rebase-squash', 'integrar'],
  ['conflictos', 'integrar'],
  ['deshacer-cambios', 'deshacer'],
  ['reflog', 'deshacer'],
  ['reescribir-historia', 'deshacer'],
  ['remotos', 'equipo'],
  ['estrategias-de-ramas', 'equipo'],
  ['pull-requests', 'equipo'],
  ['tags-y-versiones', 'equipo'],
  ['proyecto-un-cambio-de-la-rama-al-merge', 'equipo', true],
  ['cherry-pick-y-stash', 'herramientas'],
  ['bisect-blame-y-log', 'herramientas'],
  ['gitignore-y-secretos', 'herramientas'],
  ['hooks-y-ci', 'herramientas'],
  ['repos-grandes', 'herramientas'],
  ['proyecto-kit-de-rescate', 'herramientas', true],
]

// content-map.md, sección 2: cada concepto de la pista con su hogar.
const GIT_CONCEPT_HOMES: Record<string, string> = {
  'working-directory': 'tres-areas',
  staging: 'tres-areas',
  commit: 'tres-areas',
  blob: 'objetos-de-git',
  tree: 'objetos-de-git',
  'hash-de-git': 'objetos-de-git',
  rama: 'ramas-y-head',
  head: 'ramas-y-head',
  'detached-head': 'ramas-y-head',
  'commit-huerfano': 'ramas-y-head',
  'fast-forward': 'merge',
  'merge-commit': 'merge',
  'merge-base': 'merge',
  'historia-lineal': 'rebase',
  'squash-merge': 'merge-rebase-squash',
  'marcadores-de-conflicto': 'conflictos',
  'ours-y-theirs': 'conflictos',
  'conflicto-semantico': 'conflictos',
  rerere: 'conflictos',
  'git-restore': 'deshacer-cambios',
  'git-reset': 'deshacer-cambios',
  'git-revert': 'deshacer-cambios',
  'orig-head': 'reflog',
  amend: 'reescribir-historia',
  'rebase-interactivo': 'reescribir-historia',
  fixup: 'reescribir-historia',
  remoto: 'remotos',
  fetch: 'remotos',
  pull: 'remotos',
  'rama-de-seguimiento': 'remotos',
  'force-with-lease': 'remotos',
  'git-flow': 'estrategias-de-ramas',
  'github-flow': 'estrategias-de-ramas',
  'trunk-based': 'estrategias-de-ramas',
  'feature-flag': 'estrategias-de-ramas',
  'pull-request': 'pull-requests',
  'conventional-commits': 'pull-requests',
  'rama-protegida': 'pull-requests',
  tag: 'tags-y-versiones',
  semver: 'tags-y-versiones',
  'cherry-pick': 'cherry-pick-y-stash',
  stash: 'cherry-pick-y-stash',
  bisect: 'bisect-blame-y-log',
  blame: 'bisect-blame-y-log',
  pickaxe: 'bisect-blame-y-log',
  gitignore: 'gitignore-y-secretos',
  'secreto-filtrado': 'gitignore-y-secretos',
  hook: 'hooks-y-ci',
  'integracion-continua': 'hooks-y-ci',
  monorepo: 'repos-grandes',
  submodulo: 'repos-grandes',
  'git-lfs': 'repos-grandes',
  'clon-superficial': 'repos-grandes',
}

// openspec/proyecto-tienda.md, "Ejemplos fuera de la tienda en la pista Git": los únicos pasos con ` {fuera}`.
const PASOS_FUERA: Record<string, number[]> = {
  'estrategias-de-ramas': [3, 4],
  'cherry-pick-y-stash': [5],
  'hooks-y-ci': [2, 3, 4],
  'repos-grandes': [2, 3, 4, 5],
}

// design.md, decisión 10: los dos temas de Python que enlazan a la pista Git, en `related` y en su texto.
const PYTHON_LINKS: [python: string, git: string][] = [
  ['entornos-y-dependencias', 'gitignore'],
  ['estructura-del-proyecto', 'gitignore-y-secretos'],
]

/** Bloques de texto (salidas, grafos y bloques del editor) de una pieza, en orden, con su valla. */
function textBlocks(text: string): string[] {
  return [...text.matchAll(/^```(text[^\n]*)\n([\s\S]*?)^```/gm)].map((m) => `${m[1]}\n${m[2]}`)
}

/** Números de los pasos de `code:example` cuyo título termina en ` {fuera}`. */
function pasosFuera(text: string): number[] {
  return [...text.matchAll(/^### (?:Paso|Step) (\d+)\..*\{fuera\}\s*$/gm)].map((m) => Number(m[1]))
}

/** HTML de todas las secciones de un tema en un idioma. */
async function htmlOf(id: string, lang: 'es' | 'en'): Promise<string> {
  const { topics } = await build()
  return Object.values(topics[lang].find((t) => t.id === id)!.sections).join('\n')
}

describe('Pista Git completa (specs/content-model; pista-git 4.9)', () => {
  it('Cobertura de la pista: 21 entradas con orden consecutivo de 1 a 21: 3, 4, 3, 5 y 6 por grupo', async () => {
    const { graph } = await build()
    const entries = graph.nodes.filter((n) => n.track === 'git' && n.type === 'topic').sort((a, b) => a.order! - b.order!)
    expect(entries.map((n) => ({ id: n.id, order: n.order, group: n.group, project: n.kind === 'project' }))).toEqual(
      FINAL_ORDER.map(([id, group, proyecto], i) => ({ id, order: i + 1, group, project: proyecto === true })),
    )
    const count = (g: Grupo) => entries.filter((n) => n.group === g).length
    expect([count('modelo'), count('integrar'), count('deshacer'), count('equipo'), count('herramientas')]).toEqual([3, 4, 3, 5, 6])
    expect(fs.readdirSync(gitDir).filter((f) => fs.statSync(path.join(gitDir, f)).isDirectory()).sort()).toEqual(FINAL_ORDER.map(([id]) => id).sort())
  })

  it('Entradas de proyecto de la pista: una es la última de "Remotos y equipo" y el kit de rescate, la última de la pista', async () => {
    const { topics } = await build()
    const git = topics.es.filter((t) => t.track === 'git').sort((a, b) => a.order - b.order)
    expect(git[14].title).toBe('Proyecto: un cambio de la tienda, de la rama al merge')
    expect(git.at(-1)!.title).toBe('Proyecto: kit de rescate')
    expect(git.filter((t) => t.kind === 'project').map((t) => t.id)).toEqual(['proyecto-un-cambio-de-la-rama-al-merge', 'proyecto-kit-de-rescate'])
  })

  it('Mismos comandos en los dos idiomas: ningún bloque de texto (salida, grafo o editor) difiere entre español e inglés', () => {
    let compared = 0
    for (const [id] of FINAL_ORDER) {
      const es = textBlocks(read(id, 'es'))
      expect(textBlocks(read(id, 'en')), id).toEqual(es)
      compared += es.length
    }
    expect(compared).toBeGreaterThanOrEqual(200)
  })

  it('Ejemplo fuera de la tienda: solo llevan la marca los pasos de la tabla de la tienda, en los dos idiomas', () => {
    for (const lang of ['es', 'en'] as const) {
      const marked = Object.fromEntries(FINAL_ORDER.map(([id]) => [id, pasosFuera(read(id, lang))]).filter(([, pasos]) => (pasos as number[]).length))
      expect(marked, lang).toEqual(PASOS_FUERA)
    }
  })

  it('Ejemplo fuera de la tienda: en estrategias de ramas, Git Flow y trunk-based llevan la marca y GitHub Flow no', () => {
    const titles = [...read('estrategias-de-ramas', 'es').matchAll(/^### Paso \d+\. (.*)$/gm)].map((m) => m[1])
    expect(titles.find((t) => t.includes('Git Flow'))).toMatch(/\{fuera\}$/)
    expect(titles.find((t) => t.includes('trunk-based'))).toMatch(/\{fuera\}$/)
    expect(titles.find((t) => t.includes('GitHub Flow'))).not.toMatch(/\{fuera\}/)
  })

  it('Los conceptos de la pista, cada uno con su hogar', async () => {
    const { graph } = await build()
    const concepts = graph.nodes.filter((n) => n.track === 'git' && n.type === 'concept')
    expect(Object.fromEntries(concepts.map((n) => [n.id, n.parent]).sort())).toEqual(Object.fromEntries(Object.entries(GIT_CONCEPT_HOMES).sort()))
  })

  it('Ningún concepto de otra pista se declara de nuevo en la pista Git', () => {
    const others = ['python', 'rest', 'sql', 'oop'].flatMap((dir) => fs.readdirSync(path.join(contentDir, dir)).flatMap((id) => metaOf(dir, id).concepts ?? []))
    const git = FINAL_ORDER.flatMap(([id]) => metaOf('git', id).concepts ?? [])
    expect(git.filter((c) => others.includes(c))).toEqual([])
  })

  it('Concepto con el mismo nombre en otra pista: "commit" devuelve por separado el de Git y el de SQL, con nombres distintos', async () => {
    const { search } = await build()
    for (const lang of ['es', 'en'] as const) {
      const ids = buildSearchIndex(search[lang]).search('commit').map((h) => h.id)
      expect(ids, lang).toEqual(expect.arrayContaining(['commit', 'commit-y-rollback']))
      const doc = (id: string) => search[lang].find((d) => d.id === id)!
      expect([doc('commit').track, doc('commit-y-rollback').track]).toEqual(['git', 'sql'])
      expect(doc('commit').name).not.toBe(doc('commit-y-rollback').name)
    }
  })

  it('Hogar de .gitignore: los dos temas de Python enlazan a la pista Git, en related y en su texto, en los dos idiomas', async () => {
    const { graph } = await build()
    for (const [python, git] of PYTHON_LINKS) {
      expect(metaOf('python', python).related, python).toContain(git)
      expect(graph.nodes.find((n) => n.id === git)!.track, git).toBe('git')
      for (const lang of ['es', 'en'] as const) expect(await htmlOf(python, lang), `${python} ${lang}`).toContain(`data-node="${git}"`)
    }
  })

  it('Concepto compartido con Python: el tema de .gitignore y secretos se relaciona con settings, que sigue en Python', async () => {
    const { graph } = await build()
    const meta = metaOf('git', 'gitignore-y-secretos')
    expect(meta.related).toContain('settings')
    expect(meta.concepts).not.toContain('settings')
    expect(graph.nodes.find((n) => n.id === 'settings')!.parent).toBe('estructura-del-proyecto')
  })

  it('Enlace entre Python y Git (specs/concept-graph): en el grafo, "estructura-del-proyecto" está unido al tema de .gitignore y secretos', async () => {
    const { graph } = await build()
    const pair = (a: string, b: string) => graph.links.some((l) => [l.source, l.target].includes(a) && [l.source, l.target].includes(b))
    expect(pair('estructura-del-proyecto', 'gitignore-y-secretos')).toBe(true)
  })

  it('La pista deja de estar pendiente: ninguna pista figura como pista sin temas', async () => {
    const { graph } = await build()
    expect(graph.tracks.filter((t) => t.empty).map((t) => t.id)).toEqual([])
  })

  it('Sin menciones a frameworks de frontend: ningún texto fuera de los bloques de código menciona Angular, NgRx ni RxJS', () => {
    const offenders: string[] = []
    for (const [id] of FINAL_ORDER) {
      for (const lang of ['es', 'en'] as const) {
        const prose = read(id, lang)
          .replace(/```[\s\S]*?```/g, '')
          .replace(/^(\s+)code: \|-?\d?\n(?:\1\s+.*\n|\n)*/gm, '')
        if (/Angular|NgRx|RxJS/i.test(prose)) offenders.push(`${id}/${lang}.md`)
      }
    }
    expect(offenders).toEqual([])
  })
})
