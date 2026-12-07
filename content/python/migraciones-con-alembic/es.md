---
title: Migraciones con Alembic
short: Migraciones con Alembic
summary: "Una migración es un archivo que cambia las tablas y sabe deshacerse. Alembic las genera desde tus modelos y aplica las que faltan."
concepts:
  alembic:
    name: Alembic
    aliases:
      - migraciones
      - migrations
exercises:
  - type: choice
    prompt: Pregunta rápida
    items:
      - q: ¿Qué hace `alembic revision --autogenerate`?
        options:
          - Aplica las migraciones
          - Compara tus modelos con el esquema actual y genera un script para revisar
          - Borra y recrea las tablas
          - Genera los modelos desde la BD
        answer: 1
        why: "Compara las tablas que declaran tus modelos (`target_metadata`) con las que tiene la base de datos y escribe en `versions/` un archivo con las diferencias. No cambia ninguna tabla: eso lo hace `upgrade`. Y el archivo se revisa antes, porque no lo detecta todo."
---

## definition

Una **migración** es un archivo de Python que describe un cambio en las tablas de la base de datos, como crear una tabla o añadir una columna, y cómo deshacerlo. **Alembic** es la herramienta de migraciones del proyecto SQLAlchemy: guarda las migraciones en orden, sabe cuál se aplicó ya en cada base de datos y aplica las que faltan.

Al conjunto de tablas y columnas de una base de datos se le llama su **esquema**. Con migraciones, el esquema cambia igual en tu equipo, en el de tus compañeros y en producción.

## analogy

El libro de reformas de un local. Cada reforma tiene su hoja numerada (una migración), que dice qué se hizo y cómo deshacerlo. En la puerta hay una placa con el número de la última reforma hecha (la tabla `alembic_version`): quien llega la lee y sabe qué hojas le quedan por ejecutar (`alembic upgrade head`).

## problem

Sin migraciones, cambiar una tabla es entrar en cada base de datos y escribir el cambio a mano, y tarde o temprano la de producción queda distinta de la tuya. `create_all` no ayuda: solo crea las tablas que faltan y no cambia las que ya existen ([[orm-y-sesiones]]).

## code:example

### Paso 1. Alembic crea su carpeta en el proyecto

Desde la carpeta `tienda-api/`:

```bash
uv add alembic                   # añade Alembic al proyecto
uv run alembic init migrations   # crea alembic.ini y la carpeta migrations/
```

`alembic init` deja estos archivos:

```text
tienda-api/
├── alembic.ini          # la configuración de Alembic
└── migrations/
    ├── env.py           # el programa que conecta Alembic con la tienda
    ├── script.py.mako   # la plantilla de cada migración nueva
    └── versions/        # aquí va cada migración, un archivo por cambio
```

### Paso 2. `env.py` le dice a Alembic qué tablas tiene la tienda y dónde está la base de datos

`target_metadata` son las tablas con las que Alembic compara la base de datos; con SQLModel es `SQLModel.metadata`, el mismo registro que usa `create_all`. Ese registro solo conoce las tablas cuyas clases ya se definieron, así que `env.py` importa cada archivo de modelos. `alembic.ini` trae una línea `sqlalchemy.url` para la dirección de la base de datos, pero la tienda no la escribe ahí: ese archivo va al repositorio, y la dirección lleva la contraseña.

```python
# migrations/env.py (las líneas que se añaden; el resto lo escribió alembic init)
from sqlmodel import SQLModel

import app.clientes.models          # importar cada archivo de modelos registra sus tablas
import app.pagos.models
import app.pedidos.models
import app.productos.models
from app.core.config import settings   # se da por hecho: la configuración de la tienda

config = context.config             # ya estaba: la configuración de alembic.ini
config.set_main_option("sqlalchemy.url", settings.database_url)   # la dirección, de .env
target_metadata = SQLModel.metadata   # antes decía None: las tablas que Alembic compara
```

`set_main_option` sustituye el valor de `sqlalchemy.url` de `alembic.ini` por `settings.database_url`, que sale del archivo `.env`.

### Paso 3. La plantilla de las migraciones necesita `import sqlmodel`

Alembic escribe las columnas de texto de SQLModel con un tipo propio de SQLModel, `sqlmodel.sql.sqltypes.AutoString()`, pero no añade `import sqlmodel` al archivo. Sin esa línea, aplicar la migración falla con `NameError: name 'sqlmodel' is not defined`. `script.py.mako` es la plantilla con la que Alembic crea cada migración nueva: si el import va ahí, todas lo llevan.

```python
# migrations/script.py.mako (los imports)
from alembic import op
import sqlalchemy as sa
import sqlmodel               # añadido: las migraciones generadas usan tipos de SQLModel
```

### Paso 4. `--autogenerate` escribe la migración; tú la revisas

`alembic revision` crea una migración nueva, y `-m` le pone un mensaje. Con `--autogenerate`, Alembic compara `target_metadata` con el esquema de la base de datos y escribe en el archivo las diferencias. Aquí la base de datos está vacía, así que la diferencia son las cinco tablas.

```bash
uv run alembic revision --autogenerate -m "crear las tablas"
# INFO  [alembic.autogenerate.compare.tables] Detected added table 'cliente'
# INFO  [alembic.autogenerate.compare.tables] Detected added table 'producto'
# INFO  [alembic.autogenerate.compare.tables] Detected added table 'pedido'
# INFO  [alembic.autogenerate.compare.tables] Detected added table 'lineapedido'
# INFO  [alembic.autogenerate.compare.tables] Detected added table 'pago'
```

Alembic escribe además unas líneas sobre la base de datos a la que se conecta, y el nombre del archivo nuevo: `migrations/versions/85a13cffb220_crear_las_tablas.py`. El número es el identificador de la migración; Alembic lo genera al azar, así que en tu proyecto será otro.

```python
# migrations/versions/85a13cffb220_crear_las_tablas.py (un fragmento)
revision: str = '85a13cffb220'                          # el identificador de esta migración
down_revision: Union[str, Sequence[str], None] = None   # la anterior: esta es la primera

def upgrade() -> None:                      # lo que hace al aplicarla
    op.create_table('cliente',
    sa.Column('id', sa.Integer(), nullable=False),
    sa.Column('nombre', sqlmodel.sql.sqltypes.AutoString(), nullable=False),
    sa.Column('email', sqlmodel.sql.sqltypes.AutoString(), nullable=False),
    sa.Column('password_hash', sqlmodel.sql.sqltypes.AutoString(), nullable=False),
    sa.PrimaryKeyConstraint('id'),
    sa.UniqueConstraint('email')            # el email único de Cliente
    )
```

`upgrade` crea las tablas; las otras cuatro siguen a `cliente` en el mismo archivo. `down_revision` es la migración que va antes: así Alembic sabe en qué orden aplicarlas. `downgrade` hace lo contrario de `upgrade`:

```python
def downgrade() -> None:                    # lo que hace al deshacerla
    op.drop_table('pago')                   # al revés que upgrade: las que apuntan a otras, antes
    op.drop_table('lineapedido')
    op.drop_table('pedido')
    op.drop_table('producto')
    op.drop_table('cliente')
```

La documentación de Alembic pide revisar y corregir a mano cada migración generada, porque no lo detecta todo. Por eso el archivo trae un comentario que pide ajustarlo (*please adjust!*).

### Paso 5. En el proyecto: aplicar la migración y deshacerla

`upgrade head` aplica las migraciones que falten, hasta `head`, la más reciente. Alembic anota en una tabla propia, `alembic_version`, en qué migración está la base de datos: así sabe cuáles faltan. `current` lo muestra, `downgrade -1` deshace la última y `alembic history` lista todas.

```bash
uv run alembic upgrade head      # aplica las que falten, hasta la más reciente
# INFO  [alembic.runtime.migration] Running upgrade  -> 85a13cffb220, crear las tablas
uv run alembic current           # en qué migración está la base de datos
# 85a13cffb220 (head)
uv run alembic downgrade -1      # deshace la última: ejecuta su downgrade()
# INFO  [alembic.runtime.migration] Running downgrade 85a13cffb220 -> , crear las tablas
```

Se ejecuta desde `tienda-api/`, contra la base de datos de `settings.database_url`. Cada base de datos de la tienda, la tuya o la de producción, se pone al día con el mismo `upgrade head`, porque cada una guarda en `alembic_version` dónde se quedó.

## bad

```python
# migrations/env.py
from sqlmodel import SQLModel

from app.core.config import settings

config = context.config
config.set_main_option("sqlalchemy.url", settings.database_url)
target_metadata = SQLModel.metadata   # sin importar los modelos, no conoce ninguna tabla
```

`env.py` no importa los archivos de modelos, así que `SQLModel.metadata` está vacío. Con la base de datos vacía, `--autogenerate` escribe una migración que no hace nada; con las tablas ya creadas, escribe una que las borra todas (`op.drop_table`).

## good

```python
# migrations/env.py
from sqlmodel import SQLModel

import app.clientes.models          # cada import registra las tablas de ese archivo
import app.pagos.models
import app.pedidos.models
import app.productos.models
from app.core.config import settings

config = context.config
config.set_main_option("sqlalchemy.url", settings.database_url)
target_metadata = SQLModel.metadata   # ahora conoce las cinco tablas
```

Con los cuatro imports, `SQLModel.metadata` tiene las cinco tablas de la tienda, y `--autogenerate` solo escribe lo que de verdad cambió.

## bridge:typescript

Alembic cumple el papel de las migraciones de TypeORM o de Prisma: archivos en orden que cambian las tablas de la base de datos. La diferencia que más confunde: TypeORM define una migración como un archivo con consultas SQL, y en Alembic la migración es Python, con llamadas como `op.create_table`.

## interview

Las tablas las creo y las cambio con migraciones de Alembic, no con `create_all`. En `env.py` importo los modelos, uso `SQLModel.metadata` como `target_metadata` y tomo la dirección de la configuración, para no dejar la contraseña en `alembic.ini`. Genero cada migración con `--autogenerate` y la reviso antes de aplicarla, porque no lo detecta todo: un cambio de nombre sale como borrar y crear. La aplico con `upgrade head` en cada base de datos, y Alembic sabe por la tabla `alembic_version` cuáles le faltan a cada una; `downgrade` la deshace.

## myths

- **"`--autogenerate` detecta cualquier cambio."** No detecta los cambios de nombre. Si renombras una columna, Alembic lo escribe como borrar una columna y crear otra, y al aplicarlo los datos de esa columna se pierden. La documentación de Alembic pide revisar cada migración generada y convertir esos casos a mano en un cambio de nombre.
- **"`alembic revision --autogenerate` ya cambia la base de datos."** Solo escribe el archivo en `versions/`. Las tablas no cambian hasta `alembic upgrade`, y por eso hay tiempo de revisar el archivo antes.
- **"`downgrade` deshace el cambio sin perder nada."** Deshace el esquema, no los datos. El `downgrade` de la migración de la tienda borra las cinco tablas (`op.drop_table`), con todos los clientes y pedidos que tuvieran.
