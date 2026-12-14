/**
 * `objetos-de-git` (content-map.md de pista-git, sección 4): parte de `base`, en `main`. Solo lee objetos: no cambia
 * nada del repositorio.
 */
import type { Pieza } from '../historia.ts'

export default {
  estado: 'base',
} satisfies Pieza
