/**
 * `gitignore-y-secretos` (content-map.md de pista-git, sección 4): parte de `remoto`, en `main`, con el `.env` de la
 * tienda (el publicado en `estructura-del-proyecto`, con sus valores de ejemplo) en `tienda-api/`. `.gitignore` lo
 * ignora desde A.
 * Paso 2: Carla lo añadió igual con `git add -f`, lo confirmó (G) y lo subió; después cambió la contraseña de la base
 * de datos en su `.env`, sin confirmar.
 * Paso 5, `bad` y `good`: solo bloques sin ejecutar.
 */
import type { Pieza } from '../historia.ts'

export const ENV = `DATABASE_URL=postgresql+psycopg://tienda:clave-de-ejemplo@localhost:5432/tienda
SECRET_KEY=clave-secreta-de-ejemplo-de-32-bytes
CORS_ORIGINS=["https://app.tienda.co","http://localhost:4200"]
`
const G = 'chore: configuración local'

export default {
  estado: 'remoto',
  preparar(r) {
    r.escribir('.env', ENV)
  },
  antes: {
    'paso-2': (r) => {
      const fecha = r.tic()
      r.git(['add', '-f', '.env'], { fecha })
      r.git(['commit', '-q', '-m', G], { fecha })
      r.git(['push', '-q'])
      r.escribir('.env', ENV.replace('tienda:clave-de-ejemplo@', 'tienda:otra-clave-de-ejemplo@'))
    },
  },
  letras: { [G]: 'G', 'chore: dejar de versionar .env': 'H' },
} satisfies Pieza
