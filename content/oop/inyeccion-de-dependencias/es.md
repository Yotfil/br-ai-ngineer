---
title: Inyección de dependencias
summary: Una clase no crea lo que necesita, lo recibe desde fuera. Así se cambia una pieza sin tocarla y se prueba con un doble.
concepts:
  doble-de-prueba:
    name: doble de prueba
    aliases:
      - test double
      - fake
      - objeto falso
exercises:
  - type: verdict
    prompt: '`ServicioDeFacturas` crea un `RepoEnArchivo()` dentro de su `__init__`. ¿Cada afirmación es correcta o tiene un error?'
    items:
      - statement: Para probar `facturar` sin escribir en `facturas.txt`, basta con pasarle un `RepoEnMemoria` al crearlo.
        ok: false
        why: 'Su `__init__` no recibe ningún repositorio: el servicio siempre crea el suyo, y con él escribe en el archivo. Para poder pasarle otro, tiene que recibirlo como parámetro.'
      - statement: Cambiar el archivo por otra forma de guardar las facturas obliga a editar `ServicioDeFacturas`.
        ok: true
        why: 'Correcto: el nombre de la herramienta está escrito dentro del servicio. Si lo recibiera, bastaría con pasarle otra al crearlo.'
      - statement: El servicio está más acoplado a `RepoEnArchivo` que si recibiera el repositorio.
        ok: true
        why: 'Correcto: depende de esa clase concreta, y cambiarla obliga a cambiar el servicio. Recibiéndolo, solo necesita que lo que le pasen tenga `guardar`.'
      - statement: Con `repo=RepoEnArchivo()` como valor por defecto en `__init__`, cada servicio crea su propio repositorio.
        ok: false
        why: 'El valor por defecto se crea una sola vez, cuando Python lee la definición, y todos los servicios creados sin repositorio comparten ese mismo objeto.'
  - type: choice
    prompt: Pregunta rápida
    items:
      - q: ¿Cuál es el mayor beneficio práctico de la inyección de dependencias?
        options:
          - El código corre más rápido
          - Poder sustituir dependencias, por ejemplo en las pruebas, sin tocar la clase
          - Ahorra escribir imports
        answer: 1
        why: 'La clase deja de estar atada a una herramienta concreta: quien la crea decide qué le pasa, el repositorio de verdad en producción o un doble en una prueba, y la clase no cambia ni una línea.'
---

## definition

La **inyección de dependencias** es entregarle a una clase, desde fuera, los objetos que necesita para trabajar, en lugar de que los cree ella. Un servicio que guarda facturas, por ejemplo, recibe al crearse el repositorio donde guardarlas: en producción, uno que escribe en un archivo; en una prueba, uno que guarda en una lista.

Es la técnica con la que se aplica la [[inversion-de-dependencias]], la D de [[solid]]: el principio dice que las reglas dependen de un contrato, y la inyección es la forma de pasarles el objeto que lo cumple.

## analogy

Un chef (la clase) no cultiva los tomates ni fabrica los cuchillos (las dependencias): se los entrega el restaurante (quien crea la clase), y él cocina. Si mañana cambia el proveedor de tomates (otra implementación), la receta (el código de la clase) sigue igual. Y en un concurso de cocina le pueden dar tomates de utilería para la foto (un doble de prueba), sin que cambie su forma de cocinar.

## problem

Una clase que crea dentro lo que necesita queda atada a eso: si `ServicioDeFacturas` crea su propio repositorio de archivos, cada prueba escribe en el archivo de verdad, y guardar las facturas de otra forma obliga a editar el servicio. Lo mismo pasa con una base de datos, un correo o una pasarela de pagos creados dentro: probar la clase exige tenerlos funcionando.

## code:example

### Paso 1. Sin inyección: el servicio crea su repositorio dentro

Un **repositorio** es la clase que se encarga de guardar los datos, como en el paso de la S de [[solid]]. Este guarda el total de cada factura en un archivo:

```python
class RepoEnArchivo:                          # guarda cada total en un archivo
    def guardar(self, total):
        with open("facturas.txt", "a") as archivo:
            archivo.write(f"{total}\n")
        print("guardado en facturas.txt:", total)

class ServicioDeFacturas:
    def __init__(self):
        self.repo = RepoEnArchivo()           # lo crea dentro: siempre el archivo

    def facturar(self, montos):
        self.repo.guardar(sum(montos))

ServicioDeFacturas().facturar([38000, 25000])
# guardado en facturas.txt: 63000
```

El servicio funciona, pero no hay forma de pedirle que guarde en otro sitio: cada vez que se crea, crea su `RepoEnArchivo`. Para probar `facturar` hace falta el archivo de verdad, y cada prueba deja en él una línea más.

### Paso 2. Con inyección: el servicio recibe el repositorio en su constructor

Ahora `ServicioDeFacturas` recibe el repositorio como parámetro de `__init__` y lo guarda: a esto se le llama **inyección por constructor**. Cualquier objeto con un método `guardar` le sirve, como este, que guarda en una lista:

```python
class RepoEnMemoria:                          # guarda en una lista: no toca archivos
    def __init__(self):
        self.totales = []

    def guardar(self, total):
        self.totales.append(total)

class ServicioDeFacturas:
    def __init__(self, repo):
        self.repo = repo                      # lo recibe: no sabe cuál es

    def facturar(self, montos):
        self.repo.guardar(sum(montos))
```

El mismo servicio, sin cambiar una línea, con cada uno de los dos:

```python
ServicioDeFacturas(RepoEnArchivo()).facturar([38000, 25000])   # en producción
# guardado en facturas.txt: 63000
en_memoria = RepoEnMemoria()
ServicioDeFacturas(en_memoria).facturar([38000, 25000])       # otra pieza
print(en_memoria.totales)
# [63000]
```

Quien crea el servicio decide qué repositorio le da. El servicio ya no está atado a una herramienta concreta: depende menos de otras clases, que es bajar el [[acoplamiento]], la dependencia entre clases que se explica, con su ejemplo, en un tema posterior de la pista.

### Paso 3. El doble de prueba: en una prueba se pasa uno que no toca nada

Un **doble de prueba** es un objeto que ocupa en una prueba el lugar del de verdad: tiene los mismos métodos, pero no escribe en archivos ni habla con una base de datos. `RepoEnMemoria` es uno: funciona de verdad, pero de una forma que no sirve para producción, porque guarda en una lista que se pierde al terminar. A un doble así se le llama **fake**.

```python
def test_facturar_guarda_el_total():
    repo = RepoEnMemoria()                    # el doble de prueba
    ServicioDeFacturas(repo).facturar([38000, 25000])
    assert repo.totales == [63000]            # mira qué guardó, sin abrir archivos

test_facturar_guarda_el_total()               # pytest la llamaría por ti
print("la prueba pasó")
# la prueba pasó
```

`assert` comprueba que la condición se cumple, y si no, la prueba falla ([[pytest-y-testclient]]). La prueba no deja nada en `facturas.txt` y comprueba exactamente lo que el servicio quiso guardar.

### Paso 4. No hace falta una clase: una función que recibe lo que necesita

La inyección no es cosa de clases. Una función que recibe como parámetro lo que necesita, en lugar de crearlo dentro, también la usa:

```python
def facturar(repo, montos):                   # recibe el repositorio como parámetro
    repo.guardar(sum(montos))

en_memoria = RepoEnMemoria()
facturar(en_memoria, [120000])
print(en_memoria.totales)
# [120000]
```

En Python puro se hace así, a mano: quien llama le pasa el objeto. Así está hecha la tienda, con funciones (paso 6).

### Paso 5. Un framework puede entregar las dependencias por ti: `Depends` en FastAPI

En un endpoint de FastAPI no eres tú quien llama a la función, sino FastAPI, así que tampoco eres tú quien le pasa las dependencias: declaras con `Depends` qué necesita el endpoint, y FastAPI lo crea y se lo entrega en cada petición. Es la misma idea con la entrega automatizada, y se explica con su ejemplo en la pista Python ([[inyeccion-con-depends]]).

### Paso 6. En el proyecto: `guardar_cliente` recibe la sesión, no la crea

```python
# app/clientes/service.py
def guardar_cliente(session: Session, datos: ClienteCrear) -> Cliente:
    if buscar_por_email(session, datos.email) is not None:
        raise EmailYaRegistrado()           # app/main.py lo convierte en un 409
    cliente = Cliente(nombre=datos.nombre, email=datos.email,
                      password_hash=crear_hash(datos.password))   # nunca la contraseña
    session.add(cliente)                    # 1. lo apunta en la sesión
    session.commit()                        # 2. lo guarda: la base de datos le da un id
    session.refresh(cliente)                # 3. lo vuelve a leer, ya con su id
    return cliente
```

`guardar_cliente` guarda un cliente nuevo con la **sesión**, el objeto que habla con la base de datos ([[orm-y-sesiones]]), y no la crea: la recibe como primer parámetro, como `facturar` recibía su repositorio. La llama `crear_cliente`, el endpoint de `POST /v1/clientes`, que a su vez recibe la sesión de FastAPI: FastAPI la saca de `get_session` en cada petición. En las pruebas, `tests/conftest.py` cambia `get_session` por una función que da una sesión con una base de datos en memoria ([[pytest-y-testclient]]), y `guardar_cliente` no cambia ni una línea.

## bad

```python
class RepoEnArchivo:
    def guardar(self, total):
        with open("facturas.txt", "a") as archivo:
            archivo.write(f"{total}\n")

class ServicioDeFacturas:
    def __init__(self, repo=RepoEnArchivo()):    # se crea una sola vez
        self.repo = repo

servicio_ana = ServicioDeFacturas()
servicio_luis = ServicioDeFacturas()
print(servicio_ana.repo is servicio_luis.repo)   # ¿el mismo repositorio?
# True
```

El valor por defecto se crea una sola vez, cuando Python lee la definición de `__init__`, y todos los servicios creados sin repositorio comparten ese mismo objeto ([[default-mutable]]). Además, esconde la dependencia: una prueba que olvida pasar su doble escribe en el archivo de verdad, sin ningún error que lo avise.

## good

```python
class RepoEnArchivo:
    def guardar(self, total):
        with open("facturas.txt", "a") as archivo:
            archivo.write(f"{total}\n")

class ServicioDeFacturas:
    def __init__(self, repo):                    # obligatorio: quien lo crea lo elige
        self.repo = repo

servicio_ana = ServicioDeFacturas(RepoEnArchivo())
servicio_luis = ServicioDeFacturas(RepoEnArchivo())
print(servicio_ana.repo is servicio_luis.repo)
# False
```

`repo` es obligatorio: cada servicio recibe el repositorio que le dan, y nadie puede crearlo sin decir cuál. Si hace falta un valor por defecto, se usa `None` y el repositorio se crea dentro de `__init__`, en cada llamada.

## bridge:typescript

En TypeScript es igual: `constructor(private repo: RepoFacturas)` recibe el repositorio por el constructor y, con `private` delante, lo guarda además en un campo del objeto, en una sola línea. La diferencia: algunos frameworks traen un **contenedor**, una pieza que crea las instancias y se las entrega a cada clase que las pide en su constructor. En Python puro no hay contenedor: pasas el objeto a mano, y en FastAPI se lo pides con `Depends`.

## interview

La inyección de dependencias es entregarle a una clase los objetos que necesita en lugar de que los cree ella. Reduce el acoplamiento, porque la clase deja de estar atada a una herramienta concreta; permite cambiar implementaciones sin tocarla, y facilita las pruebas, porque puedo pasarle dobles de prueba, como un repositorio que guarda en memoria. Lo más común es la inyección por constructor: el objeto llega como parámetro de `__init__`. En Python puro la hago a mano, pasando el objeto, y en FastAPI el equivalente es `Depends`. Y no es lo mismo que la inversión de dependencias: esa es el principio, depender de contratos, y la inyección es la técnica para aplicarlo.

## myths

- **"La inyección de dependencias necesita un framework o un contenedor."** En Python puro basta con pasar el objeto: `ServicioDeFacturas(RepoEnMemoria())`. FastAPI automatiza la entrega con `Depends`, pero la idea es la misma: la clase recibe lo que necesita, no lo crea.
- **"Para inyectar dependencias hace falta una clase."** Una función que recibe lo que necesita como parámetro también inyecta: `guardar_cliente` recibe la sesión en lugar de abrirla.
- **"Con `repo=RepoEnArchivo()` en la firma, cada servicio tiene su propio repositorio."** Ese objeto se crea una sola vez, al definir `__init__`, y lo comparten todos los servicios creados sin repositorio. Además, una prueba que olvida pasar su doble usa el de verdad sin que nada avise.
