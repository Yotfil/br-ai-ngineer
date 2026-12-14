/**
 * `reescribir-historia` (content-map.md de pista-git, sección 4): parte de `base`, en `descuento`.
 * Paso 2: Carla cambió `calcular_total` para sumar sin crear la lista (la versión final de
 * `proyecto-total-del-pedido`, sin el decorador) y no lo confirmó: es lo que olvidó en el último commit.
 * Pasos 3 y 4 (un solo `git rebase -i`): una copia en `descuento` con dos commits más, G (`wip`: la suma sin crear la
 * lista) y H (`print para depurar`: una línea `print(subtotal)` de depuración).
 * Paso 5: una copia en `descuento` con la suma sin crear la lista sin confirmar: el cambio que pide quien revisa.
 * Paso 6 (el rescate): la copia de los pasos 3 y 4, después de un `git rebase -i` en el que Carla quitó con `drop`
 * también G, que sí necesitaba.
 * `bad`: en `descuento`, sin preparación. `good`: solo bloques sin ejecutar.
 */
import { type Pieza, type Repo, SERVICE_D } from '../historia.ts'

/** El `calcular_total` de D con la suma sin crear la lista: la versión final de `proyecto-total-del-pedido`, sin el decorador. */
const SERVICE_FINAL = SERVICE_D.replace(
  '    subtotales = [linea.cantidad * linea.precio_unitario for linea in lineas]\n    subtotal = sum(subtotales)\n',
  '    subtotal = sum(linea.cantidad * linea.precio_unitario for linea in lineas)\n',
)
/** La misma versión con una línea de depuración, que no se publica: el commit H existe para quitarlo. */
const SERVICE_CON_PRINT = SERVICE_FINAL.replace(
  '    subtotal = sum(linea.cantidad * linea.precio_unitario for linea in lineas)\n',
  '    subtotal = sum(linea.cantidad * linea.precio_unitario for linea in lineas)\n    print(subtotal)\n',
)

const G = 'wip'
const H = 'print para depurar'
const D_NUEVO = 'feat(pedidos): descuento para pedidos grandes'
const I = 'fixup! feat(pedidos): descuento desde 100000'

/** Una copia en `descuento` (D) con G y H encima. */
function conGyH(r: Repo): void {
  r.montar('base')
  r.git(['switch', '-q', 'descuento'])
  r.escribir('app/pedidos/service.py', SERVICE_FINAL)
  r.commit(G)
  r.escribir('app/pedidos/service.py', SERVICE_CON_PRINT)
  r.commit(H)
}

export default {
  estado: 'base',
  preparar: (r) => r.git(['switch', '-q', 'descuento']),
  antes: {
    'paso-2': (r) => r.escribir('app/pedidos/service.py', SERVICE_FINAL),
    'paso-3': conGyH,
    'paso-5': (r) => {
      r.montar('base')
      r.git(['switch', '-q', 'descuento'])
      r.escribir('app/pedidos/service.py', SERVICE_FINAL)
    },
    'paso-6': (r) => {
      conGyH(r)
      const todo = r.git(['rev-list', '--reverse', '--abbrev-commit', 'HEAD~3..HEAD']).trim().split('\n')
      const lista = [`pick ${todo[0]}`, `drop ${todo[1]}`, `drop ${todo[2]}`].join('\n')
      r.git(['rebase', '-q', '-i', 'HEAD~3'], { fecha: r.tic(), editor: [lista] })
    },
  },
  letras: { [G]: 'G', [H]: 'H', [D_NUEVO]: "D'", [I]: 'I' },
} satisfies Pieza
