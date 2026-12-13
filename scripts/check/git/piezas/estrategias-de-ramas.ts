/**
 * `estrategias-de-ramas` (content-map.md de pista-git, sección 4): parte de `remoto`, en `main`.
 * Paso 2 (GitHub Flow de punta a punta), antes de su tercer bloque: Carla pone a `calcular_total` el decorador
 * `registrar` (como en `tres-areas`) en la rama nueva; el commit es G.
 * Los pasos 3 y 4 son ejemplos aparte (` {fuera}`), sin bloques que se ejecuten; `bad` y `good`, bloques `text`.
 */
import { type Pieza, SERVICE_B } from '../historia.ts'

/** El `service.py` de B con el decorador del paso de proyecto de `decoradores`: el import y la línea `@registrar`. */
const CON_REGISTRAR = SERVICE_B.replace('from app.pedidos.models', 'from app.core.registro import registrar\nfrom app.pedidos.models').replace(
  'def calcular_total',
  '@registrar\ndef calcular_total',
)

export default {
  estado: 'remoto',
  antes: {
    'paso-2.3': (r) => r.escribir('app/pedidos/service.py', CON_REGISTRAR),
  },
  letras: { 'feat(pedidos): registrar cada cálculo del total': 'G' },
} satisfies Pieza
