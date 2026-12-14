/**
 * `conflictos` (content-map.md de pista-git, sección 4): parte de `conflicto`, en `main`; el paso 1 pone
 * `merge.conflictStyle zdiff3` antes del merge.
 * Paso 3: entre el conflicto y el commit, Carla deja `calcular_total` como lo publica `proyecto-total-del-pedido`, sin el
 * decorador: la suma sin crear la lista (F) guardada en `subtotal` y el descuento (D).
 * Paso 4: una copia del estado con el mismo merge detenido; antes de su segundo bloque, otra copia en `descuento`, para el
 * rebase.
 * `bad` y `good`: el merge detenido del paso 1; en `good`, con el archivo ya combinado como en el paso 3.
 */
import { type Pieza, type Repo, SERVICE_D } from '../historia.ts'

/** El `calcular_total` de D con la suma sin crear la lista: la versión final de `proyecto-total-del-pedido`, sin el decorador. */
const SERVICE_FINAL = SERVICE_D.replace(
  '    subtotales = [linea.cantidad * linea.precio_unitario for linea in lineas]\n    subtotal = sum(subtotales)\n',
  '    subtotal = sum(linea.cantidad * linea.precio_unitario for linea in lineas)\n',
)

/** El merge del paso 1, detenido por el conflicto. */
function mergeDetenido(r: Repo): void {
  r.git(['config', 'merge.conflictStyle', 'zdiff3'])
  if (r.gitResultado(['merge', 'descuento']).status === 0) throw new Error('el merge debía detenerse con un conflicto')
}

export default {
  estado: 'conflicto',
  antes: {
    'paso-3': (r) => r.escribir('app/pedidos/service.py', SERVICE_FINAL),
    'paso-4': (r) => {
      r.montar('conflicto')
      mergeDetenido(r)
    },
    'paso-4.2': (r) => {
      r.montar('conflicto')
      r.git(['config', 'merge.conflictStyle', 'zdiff3'])
      r.git(['switch', '-q', 'descuento'])
    },
    bad: mergeDetenido,
    good: (r) => {
      mergeDetenido(r)
      r.escribir('app/pedidos/service.py', SERVICE_FINAL)
    },
  },
} satisfies Pieza
