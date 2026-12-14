/**
 * `merge-rebase-squash` (content-map.md de pista-git, sección 4): parte de `base`, en `main`, tres veces: los pasos 2,
 * 3 y 4 empiezan cada uno desde el estado de partida. El paso 5 sigue al 4 (después del squash).
 * `bad`: después del squash, Carla siguió en `descuento` y confirmó otro cambio, G (la suma sin crear la lista, el paso
 * de proyecto de `generadores` sobre el código de D), y volvió a `main`.
 * `good`: después del squash, `descuento` ya se borró; el cambio nuevo se escribe entre `git switch -c` y el commit.
 */
import { type Pieza, type Repo, SERVICE_D } from '../historia.ts'

const S = 'feat(pedidos): descuento para pedidos grandes'
const G = 'refactor(pedidos): sumar sin crear la lista'

/** El `calcular_total` de D con la suma sin crear la lista: la versión final de `proyecto-total-del-pedido`, sin el decorador. */
const SERVICE_FINAL = SERVICE_D.replace(
  '    subtotales = [linea.cantidad * linea.precio_unitario for linea in lineas]\n    subtotal = sum(subtotales)\n',
  '    subtotal = sum(linea.cantidad * linea.precio_unitario for linea in lineas)\n',
)

/** `descuento` integrada en `main` con squash: el commit S. */
function conSquash(r: Repo): void {
  r.git(['merge', '-q', '--squash', 'descuento'])
  r.git(['commit', '-q', '-m', S], { fecha: r.tic() })
}

export default {
  estado: 'base',
  antes: {
    'paso-3': (r) => r.montar('base'),
    'paso-4': (r) => r.montar('base'),
    bad: (r) => {
      conSquash(r)
      r.git(['switch', '-q', 'descuento'])
      r.escribir('app/pedidos/service.py', SERVICE_FINAL)
      r.commit(G)
      r.git(['switch', '-q', 'main'])
    },
    good: (r) => {
      conSquash(r)
      r.git(['branch', '-q', '-D', 'descuento'])
    },
    'good.2': (r) => r.escribir('app/pedidos/service.py', SERVICE_FINAL),
  },
  letras: { [S]: 'S', [G]: 'G' },
} satisfies Pieza
