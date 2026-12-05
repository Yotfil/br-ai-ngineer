---
title: Despliegue con Uvicorn y Docker
short: Uvicorn y Docker
summary: "Uvicorn es el servidor que atiende las peticiones; Docker empaqueta la tienda en una imagen y Compose la levanta junto a PostgreSQL."
concepts:
  uvicorn:
    name: Uvicorn
    aliases: []
  docker:
    name: Docker
    aliases: []
exercises:
  - type: choice
    prompt: Pregunta rápida
    items:
      - q: Dentro de Docker Compose, ¿qué host va en DATABASE_URL para llegar a Postgres?
        options:
          - localhost
          - 127.0.0.1
          - db (el nombre del servicio)
          - 0.0.0.0
        answer: 2
        why: "Compose conecta los servicios en una red donde cada uno se encuentra por su nombre, así que la API llega a PostgreSQL en `db`. `localhost` y `127.0.0.1`, dentro del contenedor de la API, son ese mismo contenedor, donde no hay ninguna base de datos. Y `0.0.0.0` es la dirección en la que escucha un servidor, no una máquina a la que conectarse."
      - q: ¿Qué diferencia a `fastapi run` de `fastapi dev`?
        options:
          - Ninguna
          - "run es para producción: sin recarga y escucha en 0.0.0.0"
          - run no usa Uvicorn
          - dev no genera /docs
        answer: 1
        why: "`fastapi dev` es para desarrollar: recarga al guardar y escucha en 127.0.0.1, así que solo tu máquina puede conectarse. `fastapi run` no recarga y escucha en 0.0.0.0, la forma de producción, por ejemplo en un contenedor. Los dos arrancan Uvicorn por debajo y sirven la misma aplicación, con su `/docs`."
---

## definition

**Uvicorn** es el servidor de tu aplicación: abre un puerto, recibe las peticiones HTTP y se las pasa a FastAPI, que decide qué responder. FastAPI no abre ningún puerto por sí sola.

**Docker** empaqueta la aplicación con todo lo que necesita para funcionar (Python, las librerías y el código) en una *imagen*, y la ejecuta en un *contenedor*: un proceso aislado que funciona igual en tu máquina y en el servidor.

## analogy

Un camión de comida. La cocina entera, con sus utensilios y sus recetas (Python, las librerías y el código), va montada en el camión (la imagen), y donde lo estaciones (tu máquina o el servidor) cocina igual (el contenedor). En la ventanilla (el puerto), alguien toma cada pedido y lo pasa a la cocina (Uvicorn), y la cocina decide qué preparar (FastAPI).

## problem

Si en el servidor instalas Python y las librerías a mano, basta una versión distinta para que lo que funcionaba en tu máquina falle allí, y nadie sabe qué cambió. Con Docker, el servidor ejecuta la misma imagen que probaste. Y la recarga automática, que ayuda mientras programas, la documentación de FastAPI pide no usarla en producción.

## code:example

### Paso 1. Uvicorn arranca la tienda en tu máquina

`uv add fastapi` no trae ningún servidor. Uvicorn se añade con `uv add "uvicorn[standard]"`: el extra `standard` instala además unas dependencias que Uvicorn recomienda. `app.main:app` le dice qué arrancar: el módulo `app/main.py` y, dentro, la variable `app`. `--reload` reinicia el servidor cada vez que guardas un archivo.

```bash
uv add "uvicorn[standard]"                # el servidor, con sus extras recomendados
uv run uvicorn app.main:app --reload      # desde tienda-api/
# INFO:     Uvicorn running on http://127.0.0.1:8000 (Press CTRL+C to quit)
```

Uvicorn escribe también otras cinco líneas; las que llevan la carpeta que vigila y los números de sus procesos cambian en cada máquina. Sin `--host` ni `--port`, escucha en `127.0.0.1`, la dirección con la que tu máquina se habla a sí misma (`localhost`), en el puerto 8000: solo se puede conectar desde tu propia máquina.

### Paso 2. `fastapi dev` y `fastapi run`, los comandos del extra `standard`

FastAPI tiene también su propio comando, `fastapi`, que llega con `uv add "fastapi[standard]"` y arranca Uvicorn por debajo. `fastapi dev` es para desarrollar: recarga al guardar y escucha en `127.0.0.1`. `fastapi run` es para producción: no recarga y escucha en `0.0.0.0`, que quiere decir todas las direcciones de la máquina, así que acepta conexiones de cualquiera que pueda llegar a ella. Los dos sirven la misma aplicación, con su documentación en `/docs` ([[openapi-automatico]]).

```bash
uv add "fastapi[standard]"       # trae el comando fastapi
uv run fastapi dev app/main.py   # desarrollo: recarga al guardar, en 127.0.0.1
uv run fastapi run app/main.py   # producción: sin recarga, en 0.0.0.0
```

La tienda no instala ese extra: añadió cada pieza por separado ([[entornos-y-dependencias]]) y arranca Uvicorn directamente.

### Paso 3. El `Dockerfile` es la receta de la imagen

Un `Dockerfile` es la lista de pasos para construir una imagen. El de la tienda sigue la guía de Docker de uv: parte de una imagen con Python, copia uv y el código, e instala las versiones exactas de `uv.lock`.

```text
# Dockerfile
FROM python:3.14-slim
# uv, copiado de su imagen oficial, en una versión fija
COPY --from=ghcr.io/astral-sh/uv:0.13.12 /uv /uvx /bin/

COPY . /app
# sin las dependencias de desarrollo (pytest, httpx2): no hacen falta para servir
ENV UV_NO_DEV=1
WORKDIR /app
# las versiones exactas de uv.lock; falla si uv.lock no está al día
RUN uv sync --locked

CMD ["/app/.venv/bin/uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "80"]
```

`slim` es la variante de la imagen de Python con solo lo mínimo para ejecutarlo. La versión de uv se fija porque la guía de uv lo recomienda: con `latest`, cada construcción podría usar un uv distinto. `CMD` es el comando que ejecuta el contenedor al arrancar: Uvicorn, desde el entorno que creó `uv sync`, en `0.0.0.0` para que le lleguen las peticiones de fuera del contenedor, y en el puerto 80. Va en forma de lista, entre corchetes, como pide la documentación de FastAPI, para que el contenedor se apague limpiamente. Si delante del contenedor hay un proxy que atiende HTTPS, como Nginx o Traefik, esa documentación añade `--proxy-headers`, para que Uvicorn confíe en las cabeceras que ese proxy le envía.

Al lado del `Dockerfile`, `.dockerignore` dice qué archivos no se copian a la imagen:

```text
# .dockerignore
.venv
.env
```

`.venv` depende de tu máquina, y la imagen crea el suyo. `.env` lleva los secretos: no deben quedar dentro de la imagen, y al contenedor le llegan como variables de entorno.

### Paso 4. En el proyecto: la API y PostgreSQL con Docker Compose

Docker Compose levanta varios contenedores juntos, descritos en `compose.yaml`: aquí, la API (`api`, construida con el `Dockerfile`) y la base de datos PostgreSQL, Postgres para abreviar (`db`, con la imagen oficial). Compose los conecta en una red donde cada servicio se encuentra por su nombre.

```text
# compose.yaml
services:
  api:
    build: .                 # la imagen del Dockerfile de esta carpeta
    ports: ["8000:80"]       # el puerto 8000 de tu máquina llega al 80 del contenedor
    env_file: .env           # cada línea del .env, como variable de entorno
    depends_on: [db]         # arranca db antes que api
```

```text
# compose.yaml (sigue)
  db:
    image: postgres:17       # una versión fija de la imagen oficial
    environment:             # crean el usuario y la base de datos la primera vez
      POSTGRES_USER: tienda
      POSTGRES_PASSWORD: clave-de-ejemplo
      POSTGRES_DB: tienda
    volumes: ["pgdata:/var/lib/postgresql/data"]   # los datos sobreviven al contenedor
volumes:
  pgdata:
```

Por eso, en el `.env` que usa Compose, el *host* de `DATABASE_URL` (la parte de la dirección que dice a qué máquina conectarse) es `db`. Para trabajar sin contenedores, como en [[estructura-del-proyecto]], es `localhost`; pero dentro del contenedor de la API, `localhost` es ese mismo contenedor, donde no hay ninguna base de datos.

```text
# .env que lee Compose
DATABASE_URL=postgresql+psycopg://tienda:clave-de-ejemplo@db:5432/tienda
```

Desde `tienda-api/`, un comando construye la imagen y arranca los dos contenedores, y otro crea las tablas con la migración de [[migraciones-con-alembic]], ejecutada dentro del contenedor de la API:

```bash
docker compose up --build -d     # construye y arranca; -d: en segundo plano
docker compose exec api /app/.venv/bin/alembic upgrade head   # dentro del contenedor api
# INFO  [alembic.runtime.migration] Context impl PostgresqlImpl.
# INFO  [alembic.runtime.migration] Will assume transactional DDL.
# INFO  [alembic.runtime.migration] Running upgrade  -> e57f5159aec3, crear las tablas
```

`exec` ejecuta un comando en un contenedor que ya está en marcha. El identificador de la migración es el de este proyecto; en el tuyo será otro. Con eso, `http://localhost:8000/docs` abre la documentación de la tienda, y registrar a Ana con `POST /v1/clientes` responde 201: su registro queda en el PostgreSQL de `db`.

## bad

```text
CMD /app/.venv/bin/uvicorn app.main:app --host 0.0.0.0 --port 80 --reload
```

```text
# .env que lee Compose
DATABASE_URL=postgresql+psycopg://tienda:clave-de-ejemplo@localhost:5432/tienda
```

El `CMD` va sin corchetes, y la documentación de FastAPI pide la forma de lista para que el contenedor se apague limpiamente; además lleva la recarga de desarrollo. Y con `localhost`, la API busca la base de datos dentro de su propio contenedor: la primera consulta falla.

## good

```text
CMD ["/app/.venv/bin/uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "80"]
```

```text
# .env que lee Compose
DATABASE_URL=postgresql+psycopg://tienda:clave-de-ejemplo@db:5432/tienda
```

Forma de lista, sin recarga, y `db`, el nombre del servicio de Compose, como host.

## bridge:typescript

Es como el `Dockerfile` de una aplicación de Node: parte de una imagen con el lenguaje, instala las versiones exactas del archivo de bloqueo (`npm ci` con `package-lock.json`; aquí, `uv sync --locked` con `uv.lock`) y arranca el servidor. La diferencia que más confunde: en Express, `app.listen(3000)` abre el puerto desde tu propio código; en FastAPI no hay nada parecido, y el puerto lo abre Uvicorn, que importa tu `app` desde fuera.

## interview

Arranco FastAPI con Uvicorn: en desarrollo con `--reload`, y en producción sin recarga y escuchando en `0.0.0.0` dentro del contenedor. Empaqueto la aplicación en una imagen de Docker: parto de una imagen de Python, instalo con uv las versiones exactas del archivo de bloqueo, sin las dependencias de desarrollo, y escribo el `CMD` en forma de lista. Los secretos no van en la imagen: llegan como variables de entorno. En local levanto la API y PostgreSQL con Docker Compose, y la API llega a la base de datos por el nombre del servicio. Y si un sistema como Kubernetes reparte las réplicas, dejo un solo proceso de Uvicorn por contenedor.

## myths

- **"Más workers dentro del contenedor siempre es mejor."** `--workers 4` arranca cuatro procesos de Uvicorn en el mismo contenedor, y en una sola máquina tiene sentido. Pero si un clúster (varias máquinas coordinadas por un sistema como Kubernetes) ya arranca varias copias del contenedor, la documentación de FastAPI recomienda repartir el trabajo con esas copias y dejar un solo proceso de Uvicorn en cada una.
- **"`depends_on` espera a que PostgreSQL esté listo."** Solo ordena el arranque: Compose espera a que el contenedor `db` esté en marcha, no a que la base de datos acepte conexiones. Para esperar, la documentación de Docker añade a `db` un `healthcheck` y pide `condition: service_healthy`. La tienda arranca igual sin eso, porque no se conecta a la base de datos hasta la primera consulta.
- **"Si la imagen es privada, los secretos pueden ir dentro."** Quien tenga la imagen puede leer cualquier archivo que lleve. Con `COPY . /app`, un `.env` que no esté en `.dockerignore` queda dentro, con la contraseña de la base de datos y la clave de los tokens. Por eso `.dockerignore` lo excluye, y los valores llegan al contenedor con `env_file`.
