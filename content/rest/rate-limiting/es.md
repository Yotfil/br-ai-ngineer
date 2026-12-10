---
title: Rate limiting, 429 y Retry-After
summary: El rate limiting fija cuántas peticiones puede hacer un cliente en un tiempo; al pasarse, la respuesta es 429 con Retry-After.
concepts:
  "429":
    name: 429 Too Many Requests
    aliases:
      - Too Many Requests
  token-bucket-concepto:
    name: token bucket
    aliases: []
  retry-after:
    name: Retry-After
    aliases: []
---

## definition

El **rate limiting** (límite de peticiones) fija cuántas peticiones puede hacer un cliente en un tiempo: por ejemplo, cinco intentos de login por minuto. Cuando un cliente se pasa, el servidor responde **`429 Too Many Requests`** y puede añadir la cabecera **`Retry-After`**, que dice cuánto esperar antes de volver a intentarlo.

La tienda no limita peticiones. Este tema muestra cómo sería si lo hiciera, empezando por su login.

## analogy

Un dispensador de fichas para una máquina de juegos: caben cinco (la capacidad) y entra una nueva cada doce segundos (el ritmo de recarga). Si está lleno, puedes jugar cinco veces seguidas (una ráfaga); cuando se vacía, esperas a la siguiente ficha. Así funciona el algoritmo **token bucket**, «cubo de fichas»: cada petición gasta una ficha y, sin fichas, no pasa.

## problem

Sin límite, nada impide que alguien pruebe miles de contraseñas en el login hasta acertar, o que un cliente con un error haga peticiones en bucle y deje sin servicio a los demás. La lista de riesgos de seguridad de APIs de OWASP incluye los dos: el login que permite probar contraseñas sin freno y el consumo de recursos sin límite.

## code:wire

### Momento 1. Hoy, en la tienda: un login fallido

```http
POST /v1/login HTTP/1.1
Content-Type: application/x-www-form-urlencoded

username=ana%40example.com&password=otra-clave

HTTP/1.1 401 Unauthorized
Content-Type: application/problem+json
WWW-Authenticate: Bearer

{"type":"about:blank","title":"Unauthorized","status":401,
 "detail":"Email o contraseña incorrectos","instance":"/v1/login"}
```

Es la respuesta real de la tienda, en Problem Details ([[errores-problem-details]]). Se puede repetir tantas veces como se quiera: la tienda no cuenta los intentos, así que alguien podría probar contraseñas sin parar.

### Momento 2. Si la tienda limitara el login: 429 con `Retry-After` {fuera}

```http
POST /v1/login HTTP/1.1
Content-Type: application/x-www-form-urlencoded

username=ana%40example.com&password=otra-clave

HTTP/1.1 429 Too Many Requests
Content-Type: application/problem+json
Retry-After: 60

{"type":"about:blank","title":"Too Many Requests","status":429,
 "detail":"Demasiados intentos. Espera 60 segundos.","instance":"/v1/login"}
```

Así sería, no es la tienda: con un límite de ejemplo de cinco intentos por minuto, el sexto recibe 429. `Retry-After: 60` dice que espere 60 segundos; también puede llevar una fecha. En FastAPI bastaría con lanzar `HTTPException(status_code=429, …, headers={"Retry-After": "60"})`: el manejador de Problem Details de la tienda lo convierte y conserva la cabecera. El RFC 6585, que define el 429, no dice a quién se cuenta ni cómo: por credenciales, por cookie, por recurso o en todo el servidor.

### Momento 3. En otra API: las cabeceras que avisan del cupo {fuera}

```http
HTTP/1.1 200 OK
Content-Type: application/json
RateLimit: "fixedwindow";a=99;w=50
RateLimit-Policy: "fixedwindow";q=100;w=60
```

No es la tienda: es el ejemplo de un borrador del IETF (`draft-ietf-httpapi-ratelimit-headers-12`, de noviembre de 2026) para que el servidor avise del cupo antes de llegar al 429. `RateLimit-Policy` describe la política, a la que el servidor pone nombre (aquí, `"fixedwindow"`): 100 peticiones (`q`) cada 60 segundos (`w`). `RateLimit` dice cómo va el cliente: le quedan 99 (`a`) para los próximos 50 segundos (`w`). Es un borrador, aún no un estándar; el propio borrador menciona que en la web ya se usan otras cabeceras para esto, como `X-RateLimit-Remaining`.

## code:server

Así funciona por dentro un cubo de fichas. No es código de la tienda: es el algoritmo en Python puro, con el tiempo como dato de entrada (el segundo en que llega cada petición) para que el resultado sea siempre el mismo.

```python
CAPACIDAD, POR_SEGUNDO = 5, 5 / 60          # 5 fichas, y una nueva cada 12 segundos
cubo = {"fichas": 5.0, "ultimo": 0.0}       # empieza lleno: admite una ráfaga de 5

def permitir(cubo: dict, ahora: float) -> bool:   # ahora: el segundo en que llega la petición
    recarga = (ahora - cubo["ultimo"]) * POR_SEGUNDO
    cubo["fichas"] = min(CAPACIDAD, cubo["fichas"] + recarga)   # 1. recarga, sin pasar del máximo
    cubo["ultimo"] = ahora
    if cubo["fichas"] < 1:
        return False                        # 2. sin fichas: la API respondería 429
    cubo["fichas"] -= 1                     # 3. con una ficha: la gasta y pasa
    return True

print([permitir(cubo, s) for s in [0, 1, 2, 3, 4, 5, 24]])
# [True, True, True, True, True, False, True]
```

Las cinco primeras peticiones, una por segundo, pasan: es la ráfaga. La del segundo 5 no, porque en esos cinco segundos se recargó menos de media ficha. En el segundo 24 ya se juntaron dos fichas, y pasa. Cada cliente tendría su propio cubo; en un login, por ejemplo, uno por email. Si la API corre en varios procesos, el cubo no puede vivir en la memoria de cada uno, porque cada proceso tendría su propio cupo: tiene que estar en un almacén que todos compartan. Hay otros algoritmos: la **ventana fija** (*fixed window*, como el nombre `"fixedwindow"` de la política del momento 3) cuenta las peticiones de cada tramo de tiempo, por ejemplo cada minuto, y vuelve a cero al empezar el siguiente, así que alrededor del cambio de tramo un cliente puede llegar a gastar dos cupos seguidos; la **ventana deslizante** (*sliding window*) cuenta en cada momento las de los últimos 60 segundos, y no da ese salto.

## bad

```http
HTTP/1.1 503 Service Unavailable
```

El 503 dice que el servidor no puede atender por sobrecarga o mantenimiento: el cliente cree que la API está caída para todos, y no sabe que el problema es su propio ritmo.

## good

```http
HTTP/1.1 429 Too Many Requests
Retry-After: 60
```

El 429 dice que este cliente hizo demasiadas peticiones en poco tiempo, y `Retry-After`, cuándo puede volver.

## bridge:typescript

Un buscador con autocompletado que envía una petición por cada tecla es la forma más rápida de recibir un 429: espera a que el usuario deje de teclear un momento antes de enviar. Y tu función que envuelve `fetch` debería leer `Retry-After` en un 429 y esperar ese tiempo antes de reintentar, en lugar de reintentar enseguida ([[idempotencia-en-la-practica]]).

## interview

El rate limiting limita cuántas peticiones puede hacer cada cliente en un tiempo, para protegerse de quien prueba contraseñas en el login y de clientes que abusan o tienen errores. Un algoritmo habitual es token bucket: un cubo de fichas con una capacidad, que se recarga a ritmo fijo y admite ráfagas cortas; otros son la ventana fija, que pone el contador a cero en cada tramo de tiempo, y la deslizante, que cuenta los últimos segundos. Al pasarse el límite respondo 429 Too Many Requests con Retry-After, que dice cuánto esperar, y si hay varios procesos, el contador vive en un almacén compartido. Para avisar del cupo antes, hay un borrador del IETF con las cabeceras RateLimit y RateLimit-Policy. Del lado del cliente, se respeta Retry-After.

## myths

- **"Basta con limitar por IP."** Muchos usuarios pueden salir a internet con la misma IP pública: los de una oficina, o los clientes de un operador que comparte una IP entre varios hogares (RFC 6269). Un límite por IP castiga a todos por uno. En un login, contar por email protege la cuenta aunque quien ataca cambie de IP.
- **"429 y 503 son lo mismo."** El 429 dice que este cliente se pasó de su cupo, y los demás siguen bien. El 503 dice que el servidor no puede atender a nadie, por sobrecarga o mantenimiento. Los dos pueden llevar `Retry-After`.
- **"Al recibir un 429, se reintenta enseguida."** Reintentar antes de tiempo solo trae otro 429 y gasta cupo. Con `Retry-After`, se espera lo que dice; sin él, se espera cada vez más entre intentos.
