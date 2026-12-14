/**
 * `rebase` (content-map.md de pista-git, sección 4): parte de `base`, en `descuento`.
 * Paso 5: una copia del estado `remoto` en la que Carla ya había subido `descuento` a `origin` antes de hacer el mismo
 * rebase del paso 1: `origin/descuento` sigue en D y `descuento` está en D'.
 * Paso 6 (el rescate): una copia del estado `conflicto`, en `descuento`; el rebase se detiene en D.
 * `bad` y `good`: en `main`.
 */
import type { Pieza } from '../historia.ts'

export default {
  estado: 'base',
  preparar: (r) => r.git(['switch', '-q', 'descuento']),
  antes: {
    'paso-5': (r) => {
      r.montar('remoto')
      r.git(['switch', '-q', 'descuento'])
      r.git(['push', '-q', 'origin', 'descuento'])
      r.git(['rebase', '-q', 'main'])
    },
    'paso-6': (r) => {
      r.montar('conflicto')
      r.git(['switch', '-q', 'descuento'])
    },
    bad: (r) => r.git(['switch', '-q', 'main']),
    good: (r) => r.git(['switch', '-q', 'main']),
  },
} satisfies Pieza
