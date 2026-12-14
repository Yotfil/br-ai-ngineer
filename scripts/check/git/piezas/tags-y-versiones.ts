/**
 * `tags-y-versiones` (content-map.md de pista-git, sección 4): parte de `remoto`, en `main`.
 * Paso 2: Carla integró `descuento` en `main` con squash, como hace la tienda (`merge-rebase-squash`): el commit S.
 * Paso 5: después de publicar `v1.1.0`, hizo en `main` el commit G (el decorador `registrar` sobre `calcular_total`,
 * como en `tres-areas`), sin tag.
 * `bad` y `good`: solo bloques sin ejecutar.
 */
import type { Pieza } from '../historia.ts'

const S = 'feat(pedidos): descuento para pedidos grandes'
const G = 'feat(pedidos): registrar cada cálculo del total'

export default {
  estado: 'remoto',
  antes: {
    'paso-2': (r) => {
      r.git(['merge', '-q', '--squash', 'descuento'])
      r.git(['commit', '-q', '-m', S], { fecha: r.tic() })
    },
    'paso-5': (r) => {
      // El service.py de S con el decorador del paso de proyecto de `decoradores`: el import y la línea `@registrar`.
      const actual = r.leer('app/pedidos/service.py')
      r.escribir(
        'app/pedidos/service.py',
        actual.replace('from app.pedidos.models', 'from app.core.registro import registrar\nfrom app.pedidos.models').replace('def calcular_total', '@registrar\ndef calcular_total'),
      )
      r.commit(G)
    },
  },
  letras: { [S]: 'S', [G]: 'G' },
} satisfies Pieza
