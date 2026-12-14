/**
 * `bisect-blame-y-log` (content-map.md de pista-git, sección 4): parte de un estado propio, `largo`, que se monta
 * aquí: `base` con `descuento` ya integrada en `main` con squash (S) y la rama borrada, como hace la tienda, y cinco
 * commits más en `main` (G a K), pequeños y con Conventional Commits. Todo es código publicado de la tienda (la
 * versión final de `proyecto-total-del-pedido` y sus comentarios), salvo el error de I: al comentar el descuento,
 * `MINIMO_PARA_DESCUENTO` quedó en 10000 en lugar de 100000. El estado termina con el error dentro.
 *
 * Las fechas de los commits de `largo` van del 2026-10-07 al 2026-10-08, cada seis horas (después de F y antes de
 * lo que se hace en el tema, que empieza el 2026-10-10).
 */
import { type Persona, type Pieza, type Repo, GITIGNORE, REGISTRO, SERVICE_D } from '../historia.ts'

const IMPORT = 'from app.pedidos.models import LineaPedido'
const LISTA = '    subtotales = [linea.cantidad * linea.precio_unitario for linea in lineas]\n    subtotal = sum(subtotales)\n'
const SIN_LISTA = '    subtotal = sum(linea.cantidad * linea.precio_unitario for linea in lineas)\n'

/** G: la suma sin crear la lista, sobre el código de D. */
const SERVICE_G = SERVICE_D.replace(LISTA, SIN_LISTA)
/** H: el decorador `registrar` sobre `calcular_total` (versión final de `proyecto-total-del-pedido`, sin comentarios). */
const SERVICE_H = SERVICE_G.replace(IMPORT, `from app.core.registro import registrar\n${IMPORT}`).replace('def calcular_total', '@registrar\ndef calcular_total')
/** K: `registro.py` con los comentarios de `proyecto-total-del-pedido`, parte 1. */
const REGISTRO_K = REGISTRO.replace('logger = logging.getLogger(__name__)', 'logger = logging.getLogger(__name__)     # __name__ es el nombre de este módulo: app.core.registro')
  .replace('    @functools.wraps(func)', '    @functools.wraps(func)                # la envoltura conserva el nombre y los parámetros de func')
  .replace('        logger.info("llamando a %s", func.__name__)', '        logger.info("llamando a %s", func.__name__)   # %s se sustituye por el nombre de la función')
  .replace('        return resultado', '        return resultado                  # sin este return, quien llama recibe None')
/** I: los comentarios de la parte 2, y el error: el mínimo pierde un cero. */
const SERVICE_I = SERVICE_H.replace('        return total * (100 - porcentaje) // 100', '        return total * (100 - porcentaje) // 100   # porcentaje sale de la mochila; // deja un entero')
  .replace('MINIMO_PARA_DESCUENTO = 100000', 'MINIMO_PARA_DESCUENTO = 10000                   # en mayúsculas, por costumbre: es un valor fijo')
  .replace('diez_por_ciento = crear_descuento(10)', 'diez_por_ciento = crear_descuento(10)           # se crea una sola vez, la primera vez que se importa')
const S = 'feat(pedidos): descuento para pedidos grandes'
const COMMITS: { letra: string; mensaje: string; persona: Persona; archivos: Record<string, string> }[] = [
  { letra: 'G', mensaje: 'refactor(pedidos): el descuento sin crear la lista', persona: 'diego', archivos: { 'app/pedidos/service.py': SERVICE_G } },
  { letra: 'H', mensaje: 'feat(pedidos): registrar cada cálculo del total', persona: 'carla', archivos: { 'app/pedidos/service.py': SERVICE_H } },
  { letra: 'I', mensaje: 'docs(pedidos): comentar el descuento', persona: 'carla', archivos: { 'app/pedidos/service.py': SERVICE_I } },
  { letra: 'J', mensaje: 'chore: ignorar __pycache__', persona: 'diego', archivos: { '.gitignore': `${GITIGNORE}__pycache__/\n` } },
  { letra: 'K', mensaje: 'docs(core): comentar registrar', persona: 'diego', archivos: { 'app/core/registro.py': REGISTRO_K } },
]

const HORAS = 6 * 60 * 60
const DESDE = Date.UTC(2026, 9, 7, 10, 0, 0) / 1000

/** El estado `largo`, montado sobre `base` (en `main`). */
function largo(r: Repo): void {
  let fecha = DESDE
  r.git(['merge', '-q', '--squash', 'descuento'], { fecha })
  r.git(['commit', '-q', '-m', S], { fecha })
  r.git(['branch', '-q', '-D', 'descuento'])
  for (const c of COMMITS) {
    fecha += HORAS
    for (const [ruta, contenido] of Object.entries(c.archivos)) r.escribir(ruta, contenido)
    r.git(['add', '-A'], { fecha, persona: c.persona })
    r.git(['commit', '-q', '-m', c.mensaje], { fecha, persona: c.persona })
  }
}

export default {
  estado: 'base',
  preparar: largo,
  letras: { [S]: 'S', ...Object.fromEntries(COMMITS.map((c) => [c.mensaje, c.letra])) },
} satisfies Pieza
