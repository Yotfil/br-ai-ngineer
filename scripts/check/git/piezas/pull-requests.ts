/**
 * `pull-requests` (content-map.md de pista-git, sección 4): parte de `remoto`, con `descuento` (C y D) ya subida con
 * `-u` y Carla en ella: es la rama corta del pull request. `bad` y `good` son bloques `text`, sin preparación.
 */
import type { Pieza } from '../historia.ts'

export default {
  estado: 'remoto',
  preparar(r) {
    r.git(['switch', '-q', 'descuento'])
    r.git(['push', '-q', '-u', 'origin', 'descuento'])
  },
} satisfies Pieza
