/**
 * `cherry-pick-y-stash` (content-map.md de pista-git, sección 4): parte de `base`, en `descuento`, con dos cambios
 * sin commit: `calcular_total` ya suma sin crear la lista (la versión final de `proyecto-total-del-pedido`, sin el
 * decorador) y un archivo nuevo, `notas.txt`, con lo que Carla quiere probar. Vale para cada sección (`bad` y `good`
 * parten de lo mismo).
 * Paso 4: Carla terminó el cambio y lo confirmó (G, solo `service.py`; `notas.txt` sigue sin rastrear).
 * Paso 5: ejemplo aparte (` {fuera}`), sin bloques que se ejecuten.
 */
import { type Pieza, SERVICE_D } from '../historia.ts'

/** El `calcular_total` de D con la suma sin crear la lista, como el commit H de `remotos`. */
const SERVICE_FINAL = SERVICE_D.replace(
  '    subtotales = [linea.cantidad * linea.precio_unitario for linea in lineas]\n    subtotal = sum(subtotales)\n',
  '    subtotal = sum(linea.cantidad * linea.precio_unitario for linea in lineas)\n',
)
const G = 'refactor(pedidos): el descuento sin crear la lista'

export default {
  estado: 'base',
  preparar(r) {
    r.git(['switch', '-q', 'descuento'])
    r.escribir('app/pedidos/service.py', SERVICE_FINAL)
    r.escribir('notas.txt', 'probar un pedido de 100000 y otro de 99999\n')
  },
  antes: {
    'paso-4': (r) => {
      const fecha = r.tic()
      r.git(['add', 'app/pedidos/service.py'], { fecha })
      r.git(['commit', '-q', '-m', G], { fecha })
    },
  },
  letras: { [G]: 'G' },
} satisfies Pieza
