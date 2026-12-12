/**
 * `merge` (content-map.md de pista-git, sección 4): parte de `base`, en `main`.
 * Paso 4: Carla ya creó desde `main` (en M) la rama `registro-en-total`, con un commit, G, y volvió a `main`.
 * Paso 5: una copia del estado de partida, con las dos ramas separadas otra vez.
 */
import type { Pieza } from '../historia.ts'

const G = 'feat(pedidos): registrar cada cálculo del total'

export default {
  estado: 'base',
  antes: {
    'paso-4': (r) => {
      r.git(['switch', '-q', '-c', 'registro-en-total'])
      // El decorador del paso de proyecto de `decoradores` sobre el calcular_total que dejó el merge (el de D).
      r.escribir(
        'app/pedidos/service.py',
        r
          .leer('app/pedidos/service.py')
          .replace('from app.pedidos.models', 'from app.core.registro import registrar\nfrom app.pedidos.models')
          .replace('def calcular_total', '@registrar\ndef calcular_total'),
      )
      r.commit(G)
      r.git(['switch', '-q', 'main'])
    },
    'paso-5': (r) => r.montar('base'),
  },
  letras: { [G]: 'G' },
} satisfies Pieza
