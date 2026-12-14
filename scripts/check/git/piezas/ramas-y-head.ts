/**
 * `ramas-y-head` (content-map.md de pista-git, sección 4): parte de `base`, en `main`.
 * Paso 3: entre `git switch -c` y el commit, Carla pone el decorador `registrar` a `calcular_total` (como en `tres-areas`);
 * el commit es G.
 * Paso 6 (el rescate): una copia del estado de partida en la que Carla ya llevó HEAD a B con `git switch --detach HEAD~1`,
 * cambió `calcular_total` por la suma sin crear la lista (el paso de proyecto de `generadores`) e hizo el commit H.
 * `bad` y `good`: HEAD separado en B, con ese mismo cambio sin confirmar.
 */
import { type Pieza, type Repo, SERVICE_B, SERVICE_F } from '../historia.ts'

/** El `service.py` de E (el de B) con el decorador del paso de proyecto de `decoradores`. */
const CON_REGISTRAR = SERVICE_B.replace('from app.pedidos.models', 'from app.core.registro import registrar\nfrom app.pedidos.models').replace(
  'def calcular_total',
  '@registrar\ndef calcular_total',
)
const G = 'feat(pedidos): registrar cada cálculo del total'
const H = 'refactor(pedidos): sumar sin crear la lista'

/** HEAD separado en B, con la suma sin crear la lista escrita en `service.py` y sin confirmar. */
function separadoEnB(r: Repo): void {
  r.git(['switch', '-q', '--detach', 'HEAD~1'])
  r.escribir('app/pedidos/service.py', SERVICE_F)
}

export default {
  estado: 'base',
  antes: {
    'paso-3.2': (r) => r.escribir('app/pedidos/service.py', CON_REGISTRAR),
    'paso-6': (r) => {
      r.montar('base')
      separadoEnB(r)
      r.commit(H)
    },
    bad: separadoEnB,
    good: separadoEnB,
  },
  letras: { [G]: 'G', [H]: 'H' },
} satisfies Pieza
