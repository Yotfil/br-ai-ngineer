/**
 * El repositorio de ejemplo de la pista Git: la historia de seis commits (A a F) y los estados de partida
 * (design.md de pista-git, decisiones 2 y 4; openspec/proyecto-tienda.md, "El repositorio de la tienda en la
 * pista Git"). Se define aquí una sola vez; los temas y sus preparaciones lo usan a través de `Repo`.
 *
 * Todo el código de los archivos es código publicado de la tienda, sin los comentarios de la lección; cada
 * versión dice de qué tema sale.
 */
import { spawnSync } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const TERMINAL_PY = path.join(path.dirname(fileURLToPath(import.meta.url)), 'terminal.py')
const EDITOR_PY = path.join(path.dirname(fileURLToPath(import.meta.url)), 'editor.py')

/**
 * Lo que queda a la vista en una terminal: sin secuencias de escape, con `\r\n` como salto de línea, y con cada
 * retorno de carro suelto volviendo al principio de la línea y escribiendo encima (los avisos de progreso de
 * `git rebase` o `git push` dejan solo su último estado). Sin espacios al final de cada línea.
 */
export function pantalla(raw: string): string {
  return raw
    .replace(new RegExp(`${String.fromCharCode(27)}\\[[0-9;?]*[A-Za-z]`, 'g'), '') // secuencias de escape (ESC [ … letra)
    .replace(/\r\n/g, '\n')
    .split('\n')
    .map((linea) => {
      const celdas: string[] = []
      for (const tramo of linea.split('\r')) [...tramo].forEach((ch, i) => (celdas[i] = ch))
      return celdas.join('').replace(/\s+$/, '')
    })
    .join('\n')
}

export const PERSONAS = {
  carla: { nombre: 'Carla', correo: 'carla@example.com' },
  diego: { nombre: 'Diego', correo: 'diego@example.com' },
} as const
export type Persona = keyof typeof PERSONAS

// ---------- Los archivos, en cada versión ----------

/** Las dos líneas que lo publicado justifica: `.venv` (entornos-y-dependencias) y `.env` (estructura-del-proyecto). */
export const GITIGNORE = '.venv/\n.env\n'

/** B: la comprehension del paso de proyecto de `comprehensions`. */
export const SERVICE_B = `from app.pedidos.models import LineaPedido

def calcular_total(lineas: list[LineaPedido]) -> int:
    subtotales = [linea.cantidad * linea.precio_unitario for linea in lineas]
    return sum(subtotales)
`

/** El closure de `closures-y-lambdas` (paso de proyecto), tal como lo publica `proyecto-total-del-pedido`. */
const CREAR_DESCUENTO = `def crear_descuento(porcentaje: int):
    def aplicar(total: int) -> int:
        return total * (100 - porcentaje) // 100
    return aplicar
`

/** C: `crear_descuento` encima de `calcular_total`. */
export const SERVICE_C = `from app.pedidos.models import LineaPedido

${CREAR_DESCUENTO}
def calcular_total(lineas: list[LineaPedido]) -> int:
    subtotales = [linea.cantidad * linea.precio_unitario for linea in lineas]
    return sum(subtotales)
`

/**
 * D: la regla del descuento de `proyecto-total-del-pedido`, con la suma aún sobre la lista `subtotales`
 * (el paso intermedio entre `comprehensions` y la versión final que fija la ficha de la tienda).
 */
export const SERVICE_D = `from app.pedidos.models import LineaPedido

${CREAR_DESCUENTO}
MINIMO_PARA_DESCUENTO = 100000
diez_por_ciento = crear_descuento(10)

def calcular_total(lineas: list[LineaPedido]) -> int:
    subtotales = [linea.cantidad * linea.precio_unitario for linea in lineas]
    subtotal = sum(subtotales)
    if subtotal >= MINIMO_PARA_DESCUENTO:
        return diez_por_ciento(subtotal)
    return subtotal
`

/** F: el paso de proyecto de `generadores`, la suma sin crear la lista. */
export const SERVICE_F = `from app.pedidos.models import LineaPedido

def calcular_total(lineas: list[LineaPedido]) -> int:
    return sum(linea.cantidad * linea.precio_unitario for linea in lineas)
`

/** E: el decorador de "Versión final de `calcular_total` y de `registrar`" (`proyecto-total-del-pedido`). */
export const REGISTRO = `import functools
import logging

logger = logging.getLogger(__name__)

def registrar(func):
    @functools.wraps(func)
    def envoltura(*args, **kwargs):
        logger.info("llamando a %s", func.__name__)
        resultado = func(*args, **kwargs)
        return resultado
    return envoltura
`

// ---------- Los commits ----------

export interface CommitDeEjemplo {
  letra: string
  rama: 'main' | 'descuento'
  autor: Persona
  mensaje: string
  /** Archivos que escribe, con su contenido completo; ruta relativa a `tienda-api/`. */
  archivos: Record<string, string>
}

export const COMMITS: readonly CommitDeEjemplo[] = [
  {
    letra: 'A',
    rama: 'main',
    autor: 'carla',
    mensaje: 'chore: estructura inicial de la tienda',
    archivos: { '.gitignore': GITIGNORE, 'app/__init__.py': '', 'app/pedidos/__init__.py': '' },
  },
  { letra: 'B', rama: 'main', autor: 'carla', mensaje: 'feat(pedidos): calcular el total', archivos: { 'app/pedidos/service.py': SERVICE_B } },
  { letra: 'C', rama: 'descuento', autor: 'carla', mensaje: 'feat(pedidos): crear_descuento', archivos: { 'app/pedidos/service.py': SERVICE_C } },
  { letra: 'D', rama: 'descuento', autor: 'carla', mensaje: 'feat(pedidos): descuento desde 100000', archivos: { 'app/pedidos/service.py': SERVICE_D } },
  {
    letra: 'E',
    rama: 'main',
    autor: 'diego',
    mensaje: 'feat(core): decorador registrar',
    archivos: { 'app/core/__init__.py': '', 'app/core/registro.py': REGISTRO },
  },
  { letra: 'F', rama: 'main', autor: 'diego', mensaje: 'refactor(pedidos): sumar sin crear la lista', archivos: { 'app/pedidos/service.py': SERVICE_F } },
]

/** Mensaje de cada letra de la historia. */
export const MENSAJE_DE = new Map(COMMITS.map((c) => [c.letra, c.mensaje]))

/** Cada commit, un día después del anterior, desde el 2026-10-01 a las 10:00 UTC (segundos desde 1970). */
const DIA = 24 * 60 * 60
const FECHA_A = Date.UTC(2026, 9, 1, 10, 0, 0) / 1000
export const fechaDe = (letra: string) => FECHA_A + COMMITS.findIndex((c) => c.letra === letra) * DIA
/** El reloj de lo que se hace dentro de un tema empieza el 2026-10-10 a las 10:00 UTC y avanza un minuto por paso. */
const FECHA_TEMA = Date.UTC(2026, 9, 10, 10, 0, 0) / 1000

// ---------- Estados de partida ----------

export const ESTADOS = ['vacio', 'base', 'conflicto', 'remoto'] as const
export type Estado = (typeof ESTADOS)[number]

/** Salida de un comando: stdout y stderr juntos, en el orden en que salieron, y el código de salida. */
export interface Resultado {
  out: string
  status: number
}

/**
 * Lo que el lector guarda en el editor cada vez que Git lo abre, en orden (`null`: guarda y cierra sin tocar nada).
 * Lo usan los bloques ```bash editor y las preparaciones que necesitan un editor (`git rebase -i`, un `reword`).
 */
export type Guardados = (string | null)[]

/** Opciones comunes de los comandos de la preparación. */
export interface Opciones {
  cwd?: string
  persona?: Persona
  fecha?: number
  /** Si se da, Git abre el editor preparado (`editor.py`) en lugar de fallar, y guarda esto cada vez. */
  editor?: Guardados
}

/**
 * Lo que una pieza (`scripts/check/git/piezas/<id>.ts`) declara para el comprobador. Cada sección del texto que
 * tiene bloques `bash` o grafos (`code:example`, `bad`, `good`, `walkthrough`) empieza en un montaje nuevo de
 * `estado`, seguido de `preparar`; dentro de una sección, los bloques se ejecutan seguidos.
 */
export interface Pieza {
  estado: Estado
  /** Lo que el lector ya tiene hecho al empezar cada sección (archivos editados, un commit), y que no teclea. */
  preparar?: (r: Repo) => void
  /**
   * Preparación en mitad de una sección, que el texto cuenta en una frase. La clave dice antes de qué:
   * `paso-3` (antes del primer bloque del paso 3, grafo o comando), `paso-3.2` (antes del segundo bloque `bash`
   * del paso 3 y del grafo que lo preceda), `avanzado`, `parte-2`, `bad`, `good`.
   */
  antes?: Record<string, (r: Repo) => void>
  /**
   * Letra de los dibujos para los commits que crea el tema, por su mensaje o por su hash abreviado (7 caracteres:
   * para la copia de un commit del tema, como `G'` tras un rebase, que tiene el mismo mensaje). Los de la historia
   * (A a F) se reconocen por su hash; un merge commit es `M`; una copia de uno de ellos con otro hash, `C'`; un
   * revert, `R`.
   */
  letras?: Record<string, string>
}

/**
 * Un repositorio de ejemplo montado en una carpeta temporal. La carpeta (`raiz`) tiene, según el estado,
 * `tienda-api/` (el repositorio de Carla), `tienda-api.git/` (el remoto) y `diego/` (el clon de Diego), y una
 * carpeta `.home/` que hace de HOME: Git no lee nada de la máquina (ni `~/.gitconfig`, ni la configuración del
 * sistema, ni `~/.config/git/ignore`).
 */
export class Repo {
  readonly dir: string
  readonly diegoDir: string
  readonly remotoDir: string
  readonly home: string
  /** Hash completo de cada letra de la historia; se rellena al montar un estado y es el mismo en cada montaje. */
  readonly letraDe = new Map<string, string>()
  private reloj = FECHA_TEMA

  readonly raiz: string

  constructor(raiz: string) {
    this.raiz = raiz
    this.dir = path.join(raiz, 'tienda-api')
    this.diegoDir = path.join(raiz, 'diego')
    this.remotoDir = path.join(raiz, 'tienda-api.git')
    this.home = path.join(raiz, '.home')
    fs.mkdirSync(this.home, { recursive: true })
  }

  /**
   * Entorno de cada comando: nada de la máquina salvo PATH, salida en inglés, UTC, autor y fecha fijos. Con
   * `editorDir`, el editor es `editor.py` sobre esa carpeta, y sin el aviso "Waiting for your editor…", que en la
   * terminal del lector se borra en cuanto el editor se cierra.
   */
  env(persona: Persona = 'carla', fecha = this.reloj, editorDir?: string): NodeJS.ProcessEnv {
    const p = PERSONAS[persona]
    const cuando = `@${fecha} +0000`
    const conEditor: NodeJS.ProcessEnv = editorDir
      ? {
          GIT_EDITOR: `python3 -I ${JSON.stringify(EDITOR_PY)}`,
          PISTA_GIT_EDITOR: editorDir,
          GIT_CONFIG_COUNT: '3',
          GIT_CONFIG_KEY_2: 'advice.waitingForEditor',
          GIT_CONFIG_VALUE_2: 'false',
        }
      : {}
    return {
      PATH: process.env.PATH ?? '/usr/bin:/bin',
      HOME: this.home,
      XDG_CONFIG_HOME: path.join(this.home, '.config'),
      LC_ALL: 'C',
      LANG: 'C',
      TZ: 'UTC',
      TERM: 'dumb',
      GIT_CONFIG_GLOBAL: '/dev/null',
      GIT_CONFIG_NOSYSTEM: '1',
      // Configuración que vale para todos los comandos sin escribirse en ningún archivo del repositorio.
      GIT_CONFIG_COUNT: '2',
      GIT_CONFIG_KEY_0: 'core.abbrev',
      GIT_CONFIG_VALUE_0: '7',
      GIT_CONFIG_KEY_1: 'init.defaultBranch',
      GIT_CONFIG_VALUE_1: 'main',
      GIT_PAGER: 'cat',
      PAGER: 'cat',
      // Un comando que abre un editor sin marca falla a la vista ("There was a problem with the editor 'false'").
      GIT_EDITOR: 'false',
      GIT_TERMINAL_PROMPT: '0',
      GIT_AUTHOR_NAME: p.nombre,
      GIT_AUTHOR_EMAIL: p.correo,
      GIT_COMMITTER_NAME: p.nombre,
      GIT_COMMITTER_EMAIL: p.correo,
      GIT_AUTHOR_DATE: cuando,
      GIT_COMMITTER_DATE: cuando,
      ...conEditor,
    }
  }

  /** Prepara la carpeta del editor con lo que se guardará cada vez que se abra; devuelve la carpeta. */
  private prepararEditor(guardados: Guardados): string {
    const dir = path.join(this.home, '.editor')
    fs.rmSync(dir, { recursive: true, force: true })
    fs.mkdirSync(dir, { recursive: true })
    guardados.forEach((g, i) => {
      if (g !== null) fs.writeFileSync(path.join(dir, `guardar-${i + 1}`), g.endsWith('\n') ? g : `${g}\n`)
    })
    return dir
  }

  /** Lo que Git le pasó al editor cada vez que lo abrió, en orden. */
  private vistas(dir: string): string[] {
    const out: string[] = []
    for (let n = 1; fs.existsSync(path.join(dir, `vista-${n}`)); n++) out.push(fs.readFileSync(path.join(dir, `vista-${n}`), 'utf8'))
    return out
  }

  /** Avanza el reloj del tema un minuto y devuelve la fecha nueva. */
  tic(): number {
    this.reloj += 60
    return this.reloj
  }

  /** Ejecuta un script de bash con el entorno fijo; stderr va al mismo canal que stdout para conservar el orden. */
  bash(code: string, opts: { cwd?: string; persona?: Persona; fecha?: number } = {}): Resultado {
    const r = spawnSync('/bin/bash', ['--noprofile', '--norc', '-c', `exec 2>&1\n${code}`], {
      cwd: opts.cwd ?? this.dir,
      env: this.env(opts.persona, opts.fecha),
      input: '',
      encoding: 'utf8',
      timeout: 30_000,
    })
    if (r.error) throw r.error
    return { out: r.stdout, status: r.status ?? 1 }
  }

  /**
   * Ejecuta un bloque del lector dentro de una pseudoterminal de 80 columnas (`terminal.py`), como en su terminal:
   * Git muestra entonces las etiquetas de `git log --oneline` y los avisos de progreso. Devuelve lo que se vería
   * en la pantalla (`pantalla`) y la carpeta en la que quedó el shell, para que el bloque siguiente empiece ahí.
   */
  terminal(code: string, opts: { cwd: string; fecha: number; editor?: Guardados }): Resultado & { cwd: string; vistas: string[] } {
    const cwdFile = path.join(this.home, '.cwd')
    fs.rmSync(cwdFile, { force: true })
    const editorDir = opts.editor ? this.prepararEditor(opts.editor) : undefined
    const script = `trap 'pwd -P > ${JSON.stringify(cwdFile)}' EXIT\n${code}`
    const r = spawnSync('python3', ['-I', TERMINAL_PY, '/bin/bash', '--noprofile', '--norc', '-c', script], {
      cwd: opts.cwd,
      env: this.env('carla', opts.fecha, editorDir),
      input: '',
      encoding: 'utf8',
      timeout: 30_000,
    })
    if (r.error) throw r.error
    const cwd = fs.existsSync(cwdFile) ? fs.readFileSync(cwdFile, 'utf8').trim() : opts.cwd
    return { out: pantalla(r.stdout), status: r.status ?? 1, cwd, vistas: editorDir ? this.vistas(editorDir) : [] }
  }

  /** Ejecuta git y falla si git falla: para la preparación, que no debe salir mal. */
  git(args: string[], opts: Opciones = {}): string {
    const r = this.gitResultado(args, opts)
    if (r.status !== 0) throw new Error(`git ${args.join(' ')} falló en ${path.relative(this.raiz, opts.cwd ?? this.dir) || '.'}:\n${r.out}`)
    return r.out
  }

  /** Ejecuta git sin fallar: devuelve stdout (y stderr detrás) y el código de salida. */
  gitResultado(args: string[], opts: Opciones = {}): Resultado {
    const editorDir = opts.editor ? this.prepararEditor(opts.editor) : undefined
    const r = spawnSync('git', args, { cwd: opts.cwd ?? this.dir, env: this.env(opts.persona, opts.fecha, editorDir), input: '', encoding: 'utf8' })
    if (r.error) throw r.error
    return { out: r.stdout + r.stderr, status: r.status ?? 1 }
  }

  /** Escribe un archivo (ruta relativa a `base`, por defecto `tienda-api/`), creando sus carpetas. */
  escribir(ruta: string, contenido: string, base = this.dir): void {
    const file = path.join(base, ruta)
    fs.mkdirSync(path.dirname(file), { recursive: true })
    fs.writeFileSync(file, contenido)
  }

  /** Lee un archivo del repositorio de Carla. */
  leer(ruta: string): string {
    return fs.readFileSync(path.join(this.dir, ruta), 'utf8')
  }

  /** Hace un commit con todo lo que haya en el directorio de trabajo, con la fecha del reloj del tema. */
  commit(mensaje: string, opts: { cwd?: string; persona?: Persona } = {}): string {
    const fecha = this.tic()
    this.git(['add', '-A'], { ...opts, fecha })
    this.git(['commit', '-q', '-m', mensaje], { ...opts, fecha })
    return this.git(['rev-parse', 'HEAD'], opts).trim()
  }

  /** Crea un commit de la historia de ejemplo (A a F) en la rama actual de `cwd`, con su autor y su fecha. */
  aplicar(letra: string, cwd = this.dir): string {
    const c = COMMITS.find((x) => x.letra === letra)
    if (!c) throw new Error(`no hay commit ${letra} en la historia de ejemplo`)
    for (const [ruta, contenido] of Object.entries(c.archivos)) this.escribir(ruta, contenido, cwd)
    const opts = { cwd, persona: c.autor, fecha: fechaDe(letra) }
    this.git(['add', '-A'], opts)
    this.git(['commit', '-q', '-m', c.mensaje], opts)
    const hash = this.git(['rev-parse', 'HEAD'], { cwd }).trim()
    const antes = this.letraDe.get(letra)
    if (antes && antes !== hash) throw new Error(`el commit ${letra} no es reproducible: ${antes} y ${hash}`)
    this.letraDe.set(letra, hash)
    return hash
  }

  /**
   * Borra todo lo de la carpeta temporal salvo `.home/` (también lo que un tema crea al lado del repositorio, como
   * los clones de `repos-grandes`) y monta `estado` desde cero. El reloj del tema vuelve a empezar: así los hashes
   * de una sección (`bad`, `good`) no dependen de cuántos bloques tenga la anterior.
   */
  montar(estado: Estado): void {
    this.reloj = FECHA_TEMA
    for (const d of fs.readdirSync(this.raiz)) if (d !== '.home') fs.rmSync(path.join(this.raiz, d), { recursive: true, force: true })
    if (estado === 'vacio') {
      for (const [ruta, contenido] of Object.entries(COMMITS[0].archivos)) this.escribir(ruta, contenido)
      return
    }
    fs.mkdirSync(this.dir, { recursive: true })
    this.git(['init', '-q', '-b', 'main'])
    this.aplicar('A')
    this.aplicar('B')
    this.git(['switch', '-q', '-c', 'descuento'])
    this.aplicar('C')
    this.aplicar('D')
    this.git(['switch', '-q', 'main'])
    this.aplicar('E')
    if (estado === 'conflicto') this.aplicar('F')
    if (estado === 'remoto') {
      // El remoto es una carpeta junto al repositorio, creada con la rama inicial main (si no, su HEAD apunta a master).
      this.git(['init', '-q', '--bare', '-b', 'main', 'tienda-api.git'], { cwd: this.raiz })
      this.git(['remote', 'add', 'origin', '../tienda-api.git'])
      this.git(['push', '-q', '-u', 'origin', 'main'])
      this.git(['clone', '-q', 'tienda-api.git', 'diego'], { cwd: this.raiz, persona: 'diego' })
      // El clon guarda la ruta completa de la carpeta temporal, que cambia en cada ejecución: como el de Carla, relativa.
      this.git(['remote', 'set-url', 'origin', '../tienda-api.git'], { cwd: this.diegoDir })
    }
  }
}
