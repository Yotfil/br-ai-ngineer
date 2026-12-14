/**
 * `proyecto-kit-de-rescate` (content-map.md de pista-git, sección 5): seis accidentes y su salida. `walkthrough` es
 * una sola sección, así que cada parte vuelve a montar su estado en `antes` (`r.montar`, como `merge-rebase-squash`)
 * y deja hecho el accidente; el comentario inicial del primer bloque de cada parte lo dice.
 *
 * - Parte 1 (`base`, en `main`): Carla confirmó en `main` el decorador sobre `calcular_total` (G), que iba en una rama.
 * - Parte 2 (`base`, en `descuento`): `git reset --hard HEAD~2` dejó `descuento` en B, sin C ni D.
 * - Parte 3 (`conflicto`, en `descuento`): `git rebase main` se detuvo en D con un conflicto.
 * - Parte 4 (`base`, en `main`): `git merge --no-edit descuento` creó el merge commit M. Antes del tercer bloque,
 *   el mismo merge ya subido: `remoto`, merge y `git push`.
 * - Parte 5 (`base`, en `main`): sin preparación; el primer bloque es el accidente (`git branch -D descuento`), cuya
 *   salida da el hash.
 * - Parte 6 (`remoto`): Carla subió `descuento`, Diego subió encima H, y Carla, sin traerlo, cambió el mensaje de D
 *   con `--amend` e hizo `git push --force`: H ya no está en el remoto. El rescate se hace desde `diego/`.
 */
import { type Pieza, type Repo, SERVICE_B, SERVICE_D } from '../historia.ts'

/** El `service.py` de B con el decorador del paso de proyecto de `decoradores`: el import y la línea `@registrar`. */
const CON_REGISTRAR = SERVICE_B.replace('from app.pedidos.models', 'from app.core.registro import registrar\nfrom app.pedidos.models').replace(
  'def calcular_total',
  '@registrar\ndef calcular_total',
)
/** El `calcular_total` de D con la suma sin crear la lista, como H en `remotos`. */
const SERVICE_FINAL = SERVICE_D.replace(
  '    subtotales = [linea.cantidad * linea.precio_unitario for linea in lineas]\n    subtotal = sum(subtotales)\n',
  '    subtotal = sum(linea.cantidad * linea.precio_unitario for linea in lineas)\n',
)
const G = 'feat(pedidos): registrar cada cálculo del total'
const H = 'refactor(pedidos): el descuento sin crear la lista'
const D_NUEVO = 'feat(pedidos): descuento para pedidos grandes'

function mergeEquivocado(r: Repo): void {
  r.git(['merge', '-q', '--no-edit', 'descuento'], { fecha: r.tic() })
}

export default {
  estado: 'base',
  antes: {
    'parte-1': (r) => {
      r.montar('base')
      r.escribir('app/pedidos/service.py', CON_REGISTRAR)
      r.commit(G)
    },
    'parte-2': (r) => {
      r.montar('base')
      r.git(['switch', '-q', 'descuento'])
      r.git(['reset', '-q', '--hard', 'HEAD~2'])
    },
    'parte-3': (r) => {
      r.montar('conflicto')
      r.git(['switch', '-q', 'descuento'])
      const res = r.gitResultado(['rebase', 'main'], { fecha: r.tic() })
      if (res.status === 0) throw new Error('el rebase de la parte 3 tenía que detenerse con un conflicto')
    },
    'parte-4': (r) => {
      r.montar('base')
      mergeEquivocado(r)
    },
    'parte-4.3': (r) => {
      r.montar('remoto')
      mergeEquivocado(r)
      r.git(['push', '-q'])
    },
    'parte-5': (r) => r.montar('base'),
    'parte-6': (r) => {
      r.montar('remoto')
      r.git(['switch', '-q', 'descuento'])
      r.git(['push', '-q', '-u', 'origin', 'descuento'])
      const diego = { cwd: r.diegoDir, persona: 'diego' as const }
      r.git(['fetch', '-q'], diego)
      r.git(['switch', '-q', 'descuento'], diego)
      r.escribir('app/pedidos/service.py', SERVICE_FINAL, r.diegoDir)
      r.commit(H, diego)
      r.git(['push', '-q'], diego)
      r.git(['commit', '-q', '--amend', '-m', D_NUEVO], { fecha: r.tic() })
      r.git(['push', '-q', '--force'])
    },
  },
  letras: { [G]: 'G', [H]: 'H', [D_NUEVO]: "D'" },
} satisfies Pieza
