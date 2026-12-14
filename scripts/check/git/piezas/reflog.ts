/**
 * `reflog` (content-map.md de pista-git, sección 4): parte de `base`, en `descuento`.
 * Paso 6 (el rescate): una copia del estado de partida, en `main`, para borrar `descuento` con `git branch -D`.
 */
import type { Pieza } from '../historia.ts'

export default {
  estado: 'base',
  antes: {
    'paso-1': (r) => r.git(['switch', '-q', 'descuento']),
    'paso-6': (r) => r.montar('base'),
  },
} satisfies Pieza
