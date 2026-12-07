---
title: Deployment with Uvicorn and Docker
short: Uvicorn and Docker
summary: "Uvicorn is the server that handles the requests; Docker packages the store into an image and Compose brings it up alongside PostgreSQL."
concepts:
  uvicorn:
    name: Uvicorn
    aliases: []
  docker:
    name: Docker
    aliases: []
exercises:
  - type: choice
    prompt: Quick question
    items:
      - q: Inside Docker Compose, which host goes in DATABASE_URL to reach Postgres?
        options:
          - localhost
          - 127.0.0.1
          - db (the service name)
          - 0.0.0.0
        answer: 2
        why: "Compose connects the services in a network where each one is found by its name, so the API reaches PostgreSQL at `db`. `localhost` and `127.0.0.1`, inside the API container, are that same container, where there is no database. And `0.0.0.0` is the address a server listens on, not a machine to connect to."
      - q: What sets `fastapi run` apart from `fastapi dev`?
        options:
          - None
          - "run is for production: no reloading and listens on 0.0.0.0"
          - run does not use Uvicorn
          - dev does not generate /docs
        answer: 1
        why: "`fastapi dev` is for developing: it reloads on save and listens on 127.0.0.1, so only your machine can connect. `fastapi run` does not reload and listens on 0.0.0.0, the production form, for example in a container. Both start Uvicorn under the hood and serve the same application, with its `/docs`."
---

## definition

**Uvicorn** is your application's server: it opens a port, receives the HTTP requests and passes them to FastAPI, which decides what to respond. FastAPI does not open any port on its own.

**Docker** packages the application with everything it needs to work (Python, the libraries and the code) into an *image*, and runs it in a *container*: an isolated process that works the same on your machine and on the server.

## analogy

A food truck. The whole kitchen, with its utensils and its recipes (Python, the libraries and the code), is mounted on the truck (the image), and wherever you park it (your machine or the server) it cooks the same (the container). At the window (the port), someone takes each order and passes it to the kitchen (Uvicorn), and the kitchen decides what to prepare (FastAPI).

## problem

If you install Python and the libraries by hand on the server, a single different version is enough for what worked on your machine to fail there, and nobody knows what changed. With Docker, the server runs the same image you tested. And automatic reloading, which helps while you program, is something the FastAPI documentation asks you not to use in production.

## code:example

### Step 1. Uvicorn starts the store on your machine

`uv add fastapi` does not bring any server. Uvicorn is added with `uv add "uvicorn[standard]"`: the `standard` extra also installs some dependencies that Uvicorn recommends. `app.main:app` tells it what to start: the module `app/main.py` and, inside it, the variable `app`. `--reload` restarts the server every time you save a file.

```bash
uv add "uvicorn[standard]"                # the server, with its recommended extras
uv run uvicorn app.main:app --reload      # from tienda-api/
# INFO:     Uvicorn running on http://127.0.0.1:8000 (Press CTRL+C to quit)
```

Uvicorn also writes five other lines; the ones with the folder it watches and the numbers of its processes change on every machine. Without `--host` or `--port`, it listens on `127.0.0.1`, the address your machine uses to talk to itself (`localhost`), on port 8000: it can only be connected to from your own machine.

### Step 2. `fastapi dev` and `fastapi run`, the commands of the `standard` extra

FastAPI also has its own command, `fastapi`, which comes with `uv add "fastapi[standard]"` and starts Uvicorn under the hood. `fastapi dev` is for developing: it reloads on save and listens on `127.0.0.1`. `fastapi run` is for production: it does not reload and listens on `0.0.0.0`, which means all the addresses of the machine, so it accepts connections from anyone who can reach it. Both serve the same application, with its documentation at `/docs` ([[openapi-automatico]]).

```bash
uv add "fastapi[standard]"       # brings the fastapi command
uv run fastapi dev app/main.py   # development: reloads on save, on 127.0.0.1
uv run fastapi run app/main.py   # production: no reloading, on 0.0.0.0
```

The store does not install that extra: it added each piece separately ([[entornos-y-dependencias]]) and starts Uvicorn directly.

### Step 3. The `Dockerfile` is the recipe for the image

A `Dockerfile` is the list of steps to build an image. The store's follows uv's Docker guide: it starts from an image with Python, copies uv and the code, and installs the exact versions from `uv.lock`.

```text
# Dockerfile
FROM python:3.14-slim
# uv, copied from its official image, in a fixed version
COPY --from=ghcr.io/astral-sh/uv:0.13.12 /uv /uvx /bin/

COPY . /app
# without the development dependencies (pytest, httpx2): they are not needed to serve
ENV UV_NO_DEV=1
WORKDIR /app
# the exact versions from uv.lock; fails if uv.lock is not up to date
RUN uv sync --locked

CMD ["/app/.venv/bin/uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "80"]
```

`slim` is the variant of the Python image with only the minimum to run it. The uv version is fixed because uv's guide recommends it: with `latest`, each build could use a different uv. `CMD` is the command the container runs on startup: Uvicorn, from the environment that `uv sync` created, on `0.0.0.0` so that requests from outside the container reach it, and on port 80. It is written in list form, in square brackets, as the FastAPI documentation asks, so that the container shuts down cleanly. If in front of the container there is a proxy that handles HTTPS, like Nginx or Traefik, that documentation adds `--proxy-headers`, so that Uvicorn trusts the headers that proxy sends it.

Next to the `Dockerfile`, `.dockerignore` says which files are not copied into the image:

```text
# .dockerignore
.venv
.env
```

`.venv` depends on your machine, and the image creates its own. `.env` holds the secrets: they must not end up inside the image, and they reach the container as environment variables.

### Step 4. In the project: the API and PostgreSQL with Docker Compose

Docker Compose brings up several containers together, described in `compose.yaml`: here, the API (`api`, built with the `Dockerfile`) and the PostgreSQL database, Postgres for short (`db`, with the official image). Compose connects them in a network where each service is found by its name.

```text
# compose.yaml
services:
  api:
    build: .                 # the image from the Dockerfile in this folder
    ports: ["8000:80"]       # port 8000 of your machine reaches port 80 of the container
    env_file: .env           # each line of the .env, as an environment variable
    depends_on: [db]         # starts db before api
```

```text
# compose.yaml (continued)
  db:
    image: postgres:17       # a fixed version of the official image
    environment:             # they create the user and the database the first time
      POSTGRES_USER: tienda
      POSTGRES_PASSWORD: clave-de-ejemplo
      POSTGRES_DB: tienda
    volumes: ["pgdata:/var/lib/postgresql/data"]   # the data outlives the container
volumes:
  pgdata:
```

That is why, in the `.env` that Compose uses, the *host* of `DATABASE_URL` (the part of the address that says which machine to connect to) is `db`. To work without containers, as in [[estructura-del-proyecto]], it is `localhost`; but inside the API container, `localhost` is that same container, where there is no database.

```text
# .env read by Compose
DATABASE_URL=postgresql+psycopg://tienda:clave-de-ejemplo@db:5432/tienda
```

From `tienda-api/`, one command builds the image and starts the two containers, and another creates the tables with the migration from [[migraciones-con-alembic]], run inside the API container:

```bash
docker compose up --build -d     # builds and starts; -d: in the background
docker compose exec api /app/.venv/bin/alembic upgrade head   # inside the api container
# INFO  [alembic.runtime.migration] Context impl PostgresqlImpl.
# INFO  [alembic.runtime.migration] Will assume transactional DDL.
# INFO  [alembic.runtime.migration] Running upgrade  -> e57f5159aec3, crear las tablas
```

`exec` runs a command in a container that is already running. The migration identifier is this project's; in yours it will be another. With that, `http://localhost:8000/docs` opens the store's documentation, and registering Ana with `POST /v1/clientes` responds 201: her record is saved in the PostgreSQL of `db`.

## bad

```text
CMD /app/.venv/bin/uvicorn app.main:app --host 0.0.0.0 --port 80 --reload
```

```text
# .env read by Compose
DATABASE_URL=postgresql+psycopg://tienda:clave-de-ejemplo@localhost:5432/tienda
```

The `CMD` has no square brackets, and the FastAPI documentation asks for the list form so that the container shuts down cleanly; besides, it carries the development reloading. And with `localhost`, the API looks for the database inside its own container: the first query fails.

## good

```text
CMD ["/app/.venv/bin/uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "80"]
```

```text
# .env read by Compose
DATABASE_URL=postgresql+psycopg://tienda:clave-de-ejemplo@db:5432/tienda
```

List form, no reloading, and `db`, the name of the Compose service, as host.

## bridge:typescript

It is like the `Dockerfile` of a Node application: it starts from an image with the language, installs the exact versions from the lock file (`npm ci` with `package-lock.json`; here, `uv sync --locked` with `uv.lock`) and starts the server. The difference that confuses the most: in Express, `app.listen(3000)` opens the port from your own code; in FastAPI there is nothing like that, and the port is opened by Uvicorn, which imports your `app` from outside.

## interview

I start FastAPI with Uvicorn: in development with `--reload`, and in production without reloading and listening on `0.0.0.0` inside the container. I package the application in a Docker image: I start from a Python image, install with uv the exact versions from the lock file, without the development dependencies, and write the `CMD` in list form. Secrets do not go in the image: they arrive as environment variables. Locally I bring up the API and PostgreSQL with Docker Compose, and the API reaches the database by the service name. And if a system like Kubernetes distributes the replicas, I leave a single Uvicorn process per container.

## myths

- **"More workers inside the container is always better."** `--workers 4` starts four Uvicorn processes in the same container, and on a single machine it makes sense. But if a cluster (several machines coordinated by a system like Kubernetes) already starts several copies of the container, the FastAPI documentation recommends distributing the work with those copies and leaving a single Uvicorn process in each one.
- **"`depends_on` waits for PostgreSQL to be ready."** It only orders the startup: Compose waits for the `db` container to be running, not for the database to accept connections. To wait, the Docker documentation adds a `healthcheck` to `db` and asks for `condition: service_healthy`. The store starts fine without that, because it does not connect to the database until the first query.
- **"If the image is private, the secrets can go inside."** Whoever has the image can read any file it carries. With `COPY . /app`, an `.env` that is not in `.dockerignore` ends up inside, with the database password and the tokens' key. That is why `.dockerignore` excludes it, and the values reach the container with `env_file`.
