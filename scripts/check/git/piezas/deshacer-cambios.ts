/**
 * `deshacer-cambios` (content-map.md de pista-git, sección 4): parte de `base`, en `descuento`, con `calcular_total` ya
 * cambiada para sumar sin crear la lista (la versión final de `proyecto-total-del-pedido`, sin el decorador) y sin
 * confirmar.
 * Pasos 3 y 5: una copia del estado de partida en `descuento`, sin el cambio. Paso 4: otra, con el cambio sin confirmar.
 * Paso 6 (el rescate): una copia de `base` en la que Carla hizo en `main`, por error, el commit G (el decorador
 * `registrar` sobre `calcular_total`, como en `tres-areas`).
 * Avanzado: una copia de `base` con `descuento` integrada en `main` con un merge de tres vías (M).
 * `bad` y `good`: en `main`, sin preparación.
 */
import { type Pieza, type Repo, SERVICE_B, SERVICE_D } from '../historia.ts'

/** El `calcular_total` de D con la suma sin crear la lista: la versión final de `proyecto-total-del-pedido`, sin el decorador. */
const SERVICE_FINAL = SERVICE_D.replace(
  '    subtotales = [linea.cantidad * linea.precio_unitario for linea in lineas]\n    subtotal = sum(subtotales)\n',
  '    subtotal = sum(linea.cantidad * linea.precio_unitario for linea in lineas)\n',
)

/** El `service.py` de B con el decorador del paso de proyecto de `decoradores`: el import y la línea `@registrar`. */
const CON_REGISTRAR = SERVICE_B.replace('from app.pedidos.models', 'from app.core.registro import registrar\nfrom app.pedidos.models').replace(
  'def calcular_total',
  '@registrar\ndef calcular_total',
)
const G = 'feat(pedidos): registrar cada cálculo del total'

/** Una copia del estado de partida, en `descuento` (D), con o sin el cambio sin confirmar. */
function enDescuento(r: Repo, conCambio: boolean): void {
  r.montar('base')
  r.git(['switch', '-q', 'descuento'])
  if (conCambio) r.escribir('app/pedidos/service.py', SERVICE_FINAL)
}

export default {
  estado: 'base',
  antes: {
    'paso-1': (r) => {
      r.git(['switch', '-q', 'descuento'])
      r.escribir('app/pedidos/service.py', SERVICE_FINAL)
    },
    'paso-3': (r) => enDescuento(r, false),
    'paso-4': (r) => enDescuento(r, true),
    'paso-5': (r) => enDescuento(r, false),
    'paso-6': (r) => {
      r.montar('base')
      r.escribir('app/pedidos/service.py', CON_REGISTRAR)
      r.commit(G)
    },
    avanzado: (r) => {
      r.montar('base')
      r.git(['merge', '-q', '--no-edit', 'descuento'], { fecha: r.tic() })
    },
  },
  letras: { [G]: 'G' },
} satisfies Pieza
