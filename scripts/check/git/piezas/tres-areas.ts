/**
 * `tres-areas` (content-map.md de pista-git, sección 4): parte de `base`, en `main`, con dos archivos editados.
 * El paso 5 vuelve a editar `.gitignore` después del `git add` (aparece `MM`).
 */
import { type Pieza, SERVICE_B } from '../historia.ts'

/** El `service.py` de B con el decorador del paso de proyecto de `decoradores`: el import y la línea `@registrar`. */
const CON_REGISTRAR = SERVICE_B.replace('from app.pedidos.models', 'from app.core.registro import registrar\nfrom app.pedidos.models').replace(
  'def calcular_total',
  '@registrar\ndef calcular_total',
)

export default {
  estado: 'base',
  preparar(r) {
    r.escribir('app/pedidos/service.py', CON_REGISTRAR)
    r.escribir('.gitignore', `${r.leer('.gitignore')}__pycache__/\n`)
  },
  antes: {
    // Después del add, un comentario encima de la línea nueva: el disco ya no es igual que el staging.
    'paso-5.2': (r) => r.escribir('.gitignore', r.leer('.gitignore').replace('__pycache__/', '# caché de Python\n__pycache__/')),
  },
  letras: { 'feat(pedidos): registrar cada cálculo del total': 'G' },
} satisfies Pieza
