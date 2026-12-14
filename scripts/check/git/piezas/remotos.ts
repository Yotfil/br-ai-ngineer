/**
 * `remotos` (content-map.md de pista-git, sección 4): parte de `remoto`, en `main`. El remoto es la carpeta
 * `tienda-api.git`, junto al repositorio de Carla, y Diego trabaja en su clon, `diego/`: lo que hace él entre paso y
 * paso es preparación, y el texto lo cuenta en una frase.
 * Paso 2: Carla hizo en `main` el commit G (el decorador `registrar` sobre `calcular_total`, como en `tres-areas`) sin
 * subirlo; mientras tanto, Diego subió F desde su clon.
 * Paso 5, antes del último bloque: Diego trae `descuento`, hace en ella H (la suma sin crear la lista sobre el código
 * de D: la versión final de `proyecto-total-del-pedido`, sin el decorador) y lo sube.
 * `bad` y `good`: Carla ya subió `descuento` con `-u`, Diego subió H encima, y Carla, sin traerlo, cambió el mensaje
 * de D con `--amend`.
 */
import { type Pieza, type Repo, SERVICE_B, SERVICE_D } from '../historia.ts'

/** El `service.py` de B con el decorador del paso de proyecto de `decoradores`: el import y la línea `@registrar`. */
const CON_REGISTRAR = SERVICE_B.replace('from app.pedidos.models', 'from app.core.registro import registrar\nfrom app.pedidos.models').replace(
  'def calcular_total',
  '@registrar\ndef calcular_total',
)
/** El `calcular_total` de D con la suma sin crear la lista: la versión final de `proyecto-total-del-pedido`, sin el decorador. */
const SERVICE_FINAL = SERVICE_D.replace(
  '    subtotales = [linea.cantidad * linea.precio_unitario for linea in lineas]\n    subtotal = sum(subtotales)\n',
  '    subtotal = sum(linea.cantidad * linea.precio_unitario for linea in lineas)\n',
)
const G = 'feat(pedidos): registrar cada cálculo del total'
const H = 'refactor(pedidos): el descuento sin crear la lista'
const D_NUEVO = 'feat(pedidos): descuento para pedidos grandes'

/** Diego trae `descuento`, hace H en ella y lo sube. */
function diegoSubeH(r: Repo): void {
  const diego = { cwd: r.diegoDir, persona: 'diego' as const }
  r.git(['fetch', '-q'], diego)
  r.git(['switch', '-q', 'descuento'], diego)
  r.escribir('app/pedidos/service.py', SERVICE_FINAL, r.diegoDir)
  r.commit(H, diego)
  r.git(['push', '-q'], diego)
}

export default {
  estado: 'remoto',
  antes: {
    'paso-2': (r) => {
      r.escribir('app/pedidos/service.py', CON_REGISTRAR)
      r.commit(G)
      r.aplicar('F', r.diegoDir)
      r.git(['push', '-q'], { cwd: r.diegoDir, persona: 'diego' })
    },
    'paso-5.4': diegoSubeH,
    bad: (r) => {
      r.git(['switch', '-q', 'descuento'])
      r.git(['push', '-q', '-u', 'origin', 'descuento'])
      diegoSubeH(r)
      r.git(['commit', '-q', '--amend', '-m', D_NUEVO], { fecha: r.tic() })
    },
    good: (r) => {
      r.git(['switch', '-q', 'descuento'])
      r.git(['push', '-q', '-u', 'origin', 'descuento'])
      diegoSubeH(r)
      r.git(['commit', '-q', '--amend', '-m', D_NUEVO], { fecha: r.tic() })
    },
  },
  // G' es la copia de G que deja `git pull --rebase` en el paso 4: el mismo mensaje, otro hash.
  letras: { ad24b07: "G'", [G]: 'G', [H]: 'H', [D_NUEVO]: "D'" },
} satisfies Pieza
