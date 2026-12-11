---
title: 'Patrones: Observer y Singleton'
short: Observer y Singleton
summary: Observer avisa a varios interesados sin conocerlos; Singleton deja una sola instancia de algo, y conviene usarlo poco.
concepts:
  observer:
    name: Observer
    aliases:
      - publicar y suscribir
      - publish-subscribe
  singleton:
    name: Singleton
    aliases:
      - instancia única
exercises:
  - type: choice
    prompt: Pregunta rápida
    items:
      - q: '`boton.addEventListener("click", guardar)` hace que el navegador llame a `guardar` cada vez que alguien pulsa el botón. ¿Qué patrón es?'
        options:
          - Observer
          - Singleton
          - Inyección de dependencias
        answer: 0
        why: 'El botón publica el clic y avisa a cada función apuntada, sin saber qué hace, como `publicar` con los suscriptores de `Evento`. Singleton es una sola instancia, y la inyección de dependencias, recibir desde fuera lo que se necesita: ninguna de las dos avisa a nadie.'
      - q: ¿Por qué se recomienda usar poco el Singleton?
        options:
          - Porque Python no permite tener una sola instancia de una clase
          - 'Porque es estado global: esconde dependencias y dificulta las pruebas'
          - Porque con `__new__` cada llamada crea un objeto nuevo
        answer: 1
        why: 'Cualquier parte del programa puede leerlo y cambiarlo sin que su firma lo diga, y una prueba que lo cambia lo cambia para todos. Python sí permite una sola instancia, con `__new__` o con un módulo, y el `__new__` de `Config` devuelve siempre el mismo objeto.'
---

## definition

Un patrón de diseño es una solución con nombre para un problema que se repite ([[strategy-y-factory]]). **Observer** sirve cuando, al ocurrir algo, varios interesados deben enterarse: quien avisa no los conoce, porque son ellos los que se apuntan para recibir el aviso. **Singleton** sirve cuando debe existir una sola instancia de algo en toda la aplicación, como la configuración o un grupo de conexiones a la base de datos; se usa poco, por razones que se ven en el paso 5.

## analogy

Un canal de videos (quien publica) sube un video y avisa a todos sus suscriptores (los interesados), sin saber quiénes son ni qué hará cada uno con el aviso. La torre de control de un aeropuerto es única (la instancia única): todos los aviones hablan con la misma, porque dos torres dando órdenes distintas serían un desastre.

## problem

Sin Observer, quien hace algo llama uno por uno a todos los interesados: tiene que conocerlos, y cada interesado nuevo obliga a tocarlo. Con un Singleton usado por dentro, una función depende de un dato que cualquier parte del programa puede cambiar, sin que su firma lo diga, y en una prueba no se puede cambiar por otro.

## code:example

### Paso 1. Observer, el problema: quien hace algo avisa a cada interesado

Cuando vuelve a haber stock de un producto agotado, dos partes del programa quieren enterarse: la que avisa por correo y la que lo vuelve a mostrar en el catálogo. Sin Observer, la función que repone las llama una por una:

```python
def avisar_por_correo(producto):
    print("correo: volvió", producto)

def actualizar_catalogo(producto):
    print("catálogo: ya se muestra", producto)

def reponer(producto):
    print("repuesto:", producto)
    avisar_por_correo(producto)                 # reponer tiene que conocer a cada interesado
    actualizar_catalogo(producto)

reponer("molinillo")
# repuesto: molinillo
# correo: volvió molinillo
# catálogo: ya se muestra molinillo
```

Cada interesado nuevo obliga a abrir `reponer` y añadir una línea: la función que repone sabe de correos y de catálogos, que no son asunto suyo, y su [[acoplamiento]] con ellos crece con cada uno.

### Paso 2. Un `Evento`: quien publica no sabe quién escucha

Con **Observer**, el aviso pasa por un objeto `Evento`. Los interesados se **suscriben**, es decir, se apuntan para recibir el aviso; quien hace algo lo **publica**, y el evento avisa a todos los apuntados:

```python
class Evento:
    def __init__(self):
        self.suscriptores = []                  # las funciones que quieren enterarse

    def suscribir(self, funcion):
        self.suscriptores.append(funcion)

    def publicar(self, dato):
        for funcion in self.suscriptores:       # avisa a cada una, sin saber qué hace
            funcion(dato)
```

Cada función apuntada es un **suscriptor**. La reposición se publica una sola vez, y el evento llama a cada suscriptor con el producto:

```python
repuesto = Evento()
repuesto.suscribir(avisar_por_correo)           # cada interesado se apunta
repuesto.suscribir(actualizar_catalogo)
repuesto.publicar("molinillo")                  # quien repone solo publica
# correo: volvió molinillo
# catálogo: ya se muestra molinillo
```

`suscribir` recibe la función misma, sin paréntesis, y la guarda en una lista; `publicar` las llama una por una con el dato. Quien publica no sabe quién escucha ni qué hace cada uno.

### Paso 3. Un interesado nuevo no toca a quien publica, y sin interesados no falla

El registro de analítica, que cuenta qué productos interesan, también quiere enterarse. Se suscribe, y nada más cambia:

```python
def registrar_analitica(producto):
    print("analítica:", producto)

repuesto.suscribir(registrar_analitica)         # uno nuevo: Evento no cambia
repuesto.publicar("taza")
# correo: volvió taza
# catálogo: ya se muestra taza
# analítica: taza

sin_nadie = Evento()
sin_nadie.publicar("taza")                      # sin suscriptores: el for no da ninguna vuelta
print("publicado sin error")
# publicado sin error
```

Y si nadie se ha suscrito, publicar no falla: el `for` recorre una lista vacía.

### Paso 4. Singleton: una sola instancia, con `__new__`

Cada llamada a una clase crea, normalmente, un objeto nuevo. Un **Singleton** es una clase que devuelve siempre el mismo. En Python se puede hacer con `__new__`, el método que crea el objeto: Python lo llama antes que a `__init__`, que solo lo rellena.

```python
class Config:
    _instancia = None                           # atributo de clase: uno para toda la clase

    def __new__(cls):                           # crea el objeto; corre antes que __init__
        if cls._instancia is None:
            cls._instancia = super().__new__(cls)   # la primera vez, lo crea de verdad
        return cls._instancia                   # las demás, devuelve el mismo

a = Config()
b = Config()
print(a is b)                                   # ¿el mismo objeto?
# True
```

`cls` es la clase, como en un método de clase ([[atributos-y-metodos-de-clase]]), y `_instancia` es un [[atributo-de-clase]]: lo comparten todas las llamadas. `super().__new__(cls)` crea el objeto de la forma normal, la que Python usaría sin este `__new__` (`super()` se explica en [[herencia]]). Desde la segunda llamada, `Config()` devuelve el mismo objeto: `is` dice que `a` y `b` son uno solo.

### Paso 5. Por qué usarlo poco, y por qué en Python casi no hace falta

Un Singleton es **estado global**: un dato que cualquier parte del programa puede leer y cambiar. Una función que lo usa por dentro depende de él sin que su firma lo diga, y una prueba no puede cambiarlo sin cambiarlo para todo el programa, como se ve más abajo, en el ejemplo riesgoso. Además, en Python un módulo ya da una sola instancia: el archivo se ejecuta solo la primera vez que alguien lo importa, y los demás reciben los mismos objetos ([[modulos-y-paquetes]]). Se ve con tres archivos:

```python
# config.py
print("config.py se ejecuta")                   # se verá una sola vez
ajustes = {"moneda": "COP"}
```

```python
# precios.py
import config

def moneda():
    return config.ajustes["moneda"]
```

```python
# main.py
import config
import precios                                  # precios importa config otra vez

config.ajustes["moneda"] = "USD"                # se cambia aquí...
print(precios.moneda())                         # ...y precios lo ve: es el mismo diccionario
```

```bash
python3 main.py
# config.py se ejecuta
# USD
```

`config.py` se ejecutó una sola vez, aunque lo importan dos archivos, y los dos ven el mismo `ajustes`: es una instancia única sin `__new__`. Y también es estado global: el cambio de `main.py` lo ve `precios.py` sin que nadie se lo pase.

### Paso 6. Si la tienda lo hiciera: avisar a varios interesados cuando un pedido se paga {fuera}

La tienda no tiene eventos. Al aprobarse un pago, `crear_pago` encola directamente el correo de confirmación con `tareas.add_task(enviar_confirmacion, ...)`, porque solo hay un interesado ([[tareas-en-segundo-plano]]). Si hubiera varios, un `Evento` `pedido_pagado` los reuniría:

```python
def enviar_correo(pedido_id):
    print("correo de confirmación del pedido", pedido_id)

def avisar_a_bodega(pedido_id):
    print("bodega: preparar el pedido", pedido_id)

pedido_pagado = Evento()
pedido_pagado.suscribir(enviar_correo)
pedido_pagado.suscribir(avisar_a_bodega)
pedido_pagado.publicar(1201)                    # lo haría crear_pago al aprobarse el cobro
# correo de confirmación del pedido 1201
# bodega: preparar el pedido 1201
```

`crear_pago` solo publicaría el evento, y un interesado nuevo, como la bodega, se suscribiría sin tocar el pago.

### Paso 7. En el proyecto: `settings` es la instancia única de la configuración

La tienda tiene su instancia única, y sin `__new__`: la configuración.

```python
# app/core/config.py
settings = Settings()             # una vez, al arrancar; los demás archivos importan este objeto
```

La clase `Settings` está justo encima, en el mismo archivo, y lee los valores del archivo `.env` y de las variables de entorno ([[estructura-del-proyecto]]). `settings = Settings()` está escrito en el módulo, fuera de cualquier función, así que se ejecuta una sola vez: cuando arranca la aplicación y alguien importa `app/core/config.py` por primera vez. Los demás archivos no crean otro, sino que importan este con `from app.core.config import settings`: `app/db.py` para conectarse, `app/core/security.py` para firmar los tokens y `app/main.py` para CORS. Es el módulo del paso 5, en la tienda.

## bad

```python
class Config:
    def __init__(self):
        self.moneda = "COP"

configuracion = Config()                        # la única, creada en el módulo

def mostrar_precio(precio):
    return f"{precio} {configuracion.moneda}"   # la usa por dentro: la firma no lo dice

configuracion.moneda = "USD"                    # una prueba la cambia para probar en dólares...
print(mostrar_precio(38000))                    # ...y queda cambiada para todo el programa
# 38000 USD
```

Aquí `Config` es una clase normal, y la instancia única es la del módulo, como en el paso 5. Nada en `mostrar_precio(precio)` dice que depende de `configuracion`: para probarla en dólares, la prueba cambia el objeto que usa todo el programa, y todo lo que se ejecute después ve el precio en dólares.

## good

```python
class Config:
    def __init__(self, moneda="COP"):
        self.moneda = moneda

configuracion = Config()                        # la única, para el programa

def mostrar_precio(precio, config):             # la recibe: la dependencia se ve
    return f"{precio} {config.moneda}"

print(mostrar_precio(38000, Config("USD")))     # una prueba le pasa la suya...
# 38000 USD
print(mostrar_precio(38000, configuracion))     # ...y la del programa sigue igual
# 38000 COP
```

`mostrar_precio` recibe la configuración como parámetro ([[inyeccion-de-dependencias]]): su firma dice de qué depende, y una prueba le pasa la suya sin tocar la del programa. La instancia única sigue existiendo, pero se crea una vez y se entrega desde fuera.

## bridge:typescript

`addEventListener` es Observer: `boton.addEventListener("click", guardar)` suscribe la función `guardar` al clic, y el botón no sabe qué hace cada función que escucha. Un objeto exportado desde un módulo de TypeScript es, como en Python, una instancia única para todo el que lo importa: el módulo se evalúa una sola vez, y todos reciben el mismo objeto.

## interview

Observer resuelve que, cuando algo ocurre, varios interesados se enteren sin que quien lo emite los conozca: ellos se suscriben y quien publica los avisa a todos, así que añadir uno nuevo no lo toca. Singleton garantiza una sola instancia de algo en toda la aplicación, como la configuración o un grupo de conexiones, pero lo uso poco: es estado global disfrazado, dificulta las pruebas y esconde dependencias. En Python un módulo ya se comporta como singleton, porque se ejecuta una sola vez, y prefiero crear la instancia única una vez y entregarla como parámetro a quien la necesita. Y si me piden uno que haya usado, cuento primero el problema: por ejemplo, varias partes debían enterarse de un pago y el código del pago las llamaba una por una; con un evento, cada una se suscribe y el pago solo publica.

## myths

- **"Si nadie está suscrito, publicar da error."** `publicar` recorre la lista de suscriptores, y si está vacía el `for` no da ninguna vuelta. Quien publica no necesita saber si alguien escucha.
- **"En Python, para tener una sola instancia hay que escribir un Singleton con `__new__`."** Un módulo se ejecuta solo la primera vez que se importa, así que un objeto creado en él ya es el mismo para todos: es lo que hace la tienda con `settings = Settings()`.
- **"Un Singleton no afecta al resto del código: es solo una clase con un objeto."** Es estado global. Las funciones que lo usan por dentro esconden esa dependencia, y una prueba que lo cambia lo cambia para todo el programa.
