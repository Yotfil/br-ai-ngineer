/**
 * `hooks-y-ci` (content-map.md de pista-git, sección 4): parte de `base`, en `main`, con el `.env` de la tienda en
 * `tienda-api/` (el de `gitignore-y-secretos`), que `.gitignore` ignora.
 * Los pasos 2, 3 y 4 son el ejemplo aparte (` {fuera}`) de un hook `pre-commit`: el lector lo escribe en el paso 2,
 * lo confirma (G) y lo activa con `core.hooksPath` en el 3, y se lo salta con `--no-verify` en el 4 (H).
 */
import type { Pieza } from '../historia.ts'
import { ENV } from './gitignore-y-secretos.ts'

export default {
  estado: 'base',
  preparar(r) {
    r.escribir('.env', ENV)
  },
  letras: { 'chore: hook que impide confirmar el .env': 'G', 'chore: configuración local': 'H' },
} satisfies Pieza
