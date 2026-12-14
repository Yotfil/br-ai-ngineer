/**
 * `proyecto-un-cambio-de-la-rama-al-merge` (content-map.md de pista-git, sección 5): parte de `remoto`, en `main`. Las
 * seis partes son una sola sesión: el comprobador monta el estado una vez, al empezar `walkthrough`.
 * Al empezar: Diego ya subió F desde su clon, así que `git pull --ff-only` de la parte 1 lo trae.
 * Parte 2: Carla escribe la regla del stock publicada en `errores-y-httpexception`, sin los comentarios de la lección,
 * en dos veces: antes del primer bloque, `StockInsuficiente` al final de `service.py`; antes del tercero,
 * `comprobar_stock` debajo y el `import` de `Producto` arriba.
 */
import { type Pieza, SERVICE_F } from '../historia.ts'

const STOCK_INSUFICIENTE = `class StockInsuficiente(Exception):
    def __init__(self, producto_id: int, disponible: int):
        self.producto_id = producto_id
        self.disponible = disponible
`
const COMPROBAR_STOCK = `def comprobar_stock(producto: Producto, cantidad: int) -> None:
    if cantidad > producto.stock:
        raise StockInsuficiente(producto.id, producto.stock)
`
/** `service.py` tras el primer commit: el de F con la excepción al final. */
const CON_EXCEPCION = `${SERVICE_F}\n${STOCK_INSUFICIENTE}`
/** `service.py` tras el segundo: con `comprobar_stock` al final y el `import` de `Producto` junto al de `LineaPedido`. */
const CON_REGLA = `${CON_EXCEPCION}\n${COMPROBAR_STOCK}`.replace(
  'from app.pedidos.models import LineaPedido\n',
  'from app.pedidos.models import LineaPedido\nfrom app.productos.models import Producto\n',
)

export default {
  estado: 'remoto',
  preparar(r) {
    r.aplicar('F', r.diegoDir)
    r.git(['push', '-q'], { cwd: r.diegoDir, persona: 'diego' })
  },
  antes: {
    'parte-2': (r) => r.escribir('app/pedidos/service.py', CON_EXCEPCION),
    'parte-2.3': (r) => r.escribir('app/pedidos/service.py', CON_REGLA),
  },
  letras: {
    'feat(pedidos): StockInsuficiente': 'G',
    'feat(pedidos): comprobar_stock': 'H',
    'feat(pedidos): regla del stock': 'S',
  },
} satisfies Pieza
