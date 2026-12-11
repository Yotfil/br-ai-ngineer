---
title: Composición frente a herencia
summary: La herencia dice «es un» y la composición, «tiene un». Por qué conviene armar un objeto con piezas y cuándo sí heredar.
concepts:
  composicion:
    name: composición
    aliases:
      - composition
      - tiene un
      - has-a
      - es un
      - is-a
exercises:
  - type: classify
    prompt: ¿«Es un» o «tiene un»?
    categories:
      - '«Es un»: herencia'
      - '«Tiene un»: composición'
    items:
      - text: Un carro y su motor
        category: '«Tiene un»: composición'
        why: 'Un carro tiene un motor, y se lo puedes cambiar sin cambiar de carro.'
      - text: '`EnvioExpress` y `Envio`'
        category: '«Es un»: herencia'
        why: 'Un envío exprés es un envío, siempre, y puede ocupar su lugar en cualquier código que espere un `Envio`.'
      - text: Un carrito y su dirección de envío
        category: '«Tiene un»: composición'
        why: 'El carrito tiene una dirección; no es una dirección, y la dirección no es un carrito.'
      - text: '`ServicioDeFacturas` y el repositorio donde guarda sus facturas'
        category: '«Tiene un»: composición'
        why: 'El servicio usa un repositorio que recibe desde fuera, y en una prueba puede recibir otro.'
      - text: Una pila construida sobre una lista
        category: '«Tiene un»: composición'
        why: 'Si heredara de `list`, la pila traería `insert` y `sort`, que la rompen. Mejor guardar la lista dentro.'
      - text: Empleado y persona, en un sistema donde una persona puede ser empleada y clienta a la vez
        category: '«Tiene un»: composición'
        why: 'Los roles cambian y se combinan: la persona tiene roles. Heredar la ataría a uno solo.'
  - type: choice
    prompt: Pregunta rápida
    items:
      - q: ¿Cuál es la razón principal para preferir la composición sobre la herencia?
        options:
          - Usa menos memoria
          - Menos acoplamiento y piezas intercambiables
          - Evita escribir constructores
        answer: 1
        why: 'Una pieza solo depende del contrato, así que un cambio en otra clase no la rompe, y se puede cambiar por otra, incluso con el programa en marcha o por una falsa en una prueba.'
---

## definition

La **herencia** dice «es un»: un envío exprés es un envío, y por eso hereda todo lo suyo. La **composición** dice «tiene un»: un objeto guarda dentro otros objetos, sus piezas, y les pasa parte del trabajo, como un notificador que tiene canales de envío. Se prefiere componer, porque las piezas se cambian y se combinan sin escribir una clase nueva, y se hereda solo cuando el «es un» es verdadero y estable.

Para seguir el tema hace falta saber qué es heredar ([[herencia]]).

## analogy

Heredar es como un tatuaje (la clase padre queda fija desde que escribes la hija); componer es como una chaqueta (la pieza que guarda el objeto), que te cambias cuando cambia el clima (se cambia con el programa en marcha). Un computador de escritorio tiene una tarjeta gráfica (tiene un), y la puedes reemplazar sin cambiar de computador.

## problem

Si cada forma de avisar es una clase hija, avisar por email y por SMS a la vez obliga a escribir otra clase, y con cada canal nuevo las combinaciones se multiplican: con cinco canales ya son 31 clases. Y un cambio en la clase padre llega a todas sus hijas, lo necesiten o no.

## code:example

### Paso 1. Con herencia, cada combinación es otra clase

Un notificador avisa a un cliente por uno o varios canales. Con herencia, `Notificador` es una clase abstracta ([[clases-abstractas-y-protocolos]]) y cada canal, una hija:

```python
from abc import ABC, abstractmethod

class Notificador(ABC):
    @abstractmethod
    def enviar(self, mensaje): ...

class NotificadorEmail(Notificador):
    def enviar(self, mensaje):
        print("email:", mensaje)

class NotificadorSms(Notificador):
    def enviar(self, mensaje):
        print("sms:", mensaje)
```

Si un cliente quiere los dos canales a la vez, hace falta una tercera hija, que copia el código de las otras dos:

```python
class NotificadorEmailSms(Notificador):      # email y SMS a la vez: otra clase
    def enviar(self, mensaje):
        print("email:", mensaje)             # copiado de NotificadorEmail
        print("sms:", mensaje)               # copiado de NotificadorSms

NotificadorEmailSms().enviar("pago recibido")
# email: pago recibido
# sms: pago recibido
```

### Paso 2. Con composición, el notificador tiene canales y les pasa el trabajo

Con composición, cada canal es una pieza que sabe enviar, y el notificador **tiene** una lista de piezas: no hereda de ellas. Al pedirle que envíe, le pasa el trabajo a cada pieza; a eso se le llama **delegar**.

```python
class Email:                             # una pieza: envía por email
    def enviar(self, mensaje):
        print("email:", mensaje)

class Sms:                               # otra pieza: envía por SMS
    def enviar(self, mensaje):
        print("sms:", mensaje)

class Notificador:
    def __init__(self, canales):
        self.canales = canales           # TIENE canales: los guarda dentro

    def enviar(self, mensaje):
        for canal in self.canales:       # delega en cada uno
            canal.enviar(mensaje)
```

```python
Notificador([Email(), Sms()]).enviar("pago recibido")
# email: pago recibido
# sms: pago recibido
```

El mismo resultado que el paso 1, sin una clase para la combinación y sin código copiado.

### Paso 3. Otra combinación es otra lista, no otra clase

Un canal nuevo es una pieza nueva, y cada combinación, solo otra lista:

```python
class Push:                                    # un canal más
    def enviar(self, mensaje):
        print("push:", mensaje)

solo_sms = Notificador([Sms()])
todos = Notificador([Email(), Sms(), Push()])  # otra combinación: otra lista
solo_sms.enviar("pago recibido")
# sms: pago recibido
todos.enviar("pago recibido")
# email: pago recibido
# sms: pago recibido
# push: pago recibido
```

Con tres canales hay siete combinaciones: cada canal solo (tres), de dos en dos (tres) y los tres juntos (una). Con herencia son siete clases hijas, una por combinación, con el código copiado; con composición, cuatro clases: `Notificador` y una por canal. Con cinco canales serían 31 frente a seis. A ese crecimiento se le llama la **explosión de subclases**.

### Paso 4. Una pieza se cambia con el programa en marcha, y en una prueba se pasa una falsa

Un objeto hecho con herencia queda de su clase para siempre: un `NotificadorEmail` no empieza a enviar SMS. Un objeto compuesto cambia de piezas mientras el programa corre:

```python
notificador = Notificador([Email()])
notificador.canales.append(Push())             # el cliente activa push: una pieza más
notificador.enviar("pago recibido")
# email: pago recibido
# push: pago recibido
```

Y en una prueba se le pasa una pieza falsa, que guarda los mensajes en lugar de enviarlos:

```python
class CanalFalso:                              # para las pruebas: no envía nada
    def __init__(self):
        self.enviados = []

    def enviar(self, mensaje):
        self.enviados.append(mensaje)

falso = CanalFalso()
Notificador([falso]).enviar("pago recibido")
print(falso.enviados)                          # la prueba mira qué se habría enviado
# ['pago recibido']
```

Con herencia, probar un notificador arrastra todo lo de su padre, y cada hija envía de verdad. Recibir las piezas desde fuera, como aquí `Notificador` recibe sus canales, es lo que hace la inyección de dependencias: un `ServicioDeFacturas` recibe el repositorio donde guarda sus facturas, en lugar de crearlo él. Se explica, con su ejemplo, en un tema posterior de la pista ([[inyeccion-de-dependencias]]).

### Paso 5. Cuándo sí heredar: cuando el «es un» es verdadero y estable

Heredar ata la hija a su padre: un cambio en la clase padre llega a todas sus hijas, y puede romperlas. Esa dependencia entre clases, en la que cambiar una obliga a cambiar otra, es el [[acoplamiento]], que se explica, con su ejemplo, en un tema posterior de la pista. Una pieza, en cambio, solo depende del contrato: a `Notificador` le basta con que cada canal tenga `enviar`. Y una jerarquía de tres niveles, la hija de una hija de una clase, ya cuesta seguirla. Por eso se hereda solo cuando la relación es «es un» y lo será siempre: un `EnvioExpress` es un `Envio` ([[herencia]]). Los roles que cambian y se combinan se componen:

```python
class Persona:
    def __init__(self, nombre, roles):
        self.nombre = nombre
        self.roles = roles                 # TIENE roles: cambian y se combinan

luis = Persona("Luis", ["cliente"])
luis.roles.append("empleado")              # empieza a trabajar: sigue siendo él
print(luis.nombre, luis.roles)
# Luis ['cliente', 'empleado']
```

Si «empleado» y «cliente» fueran clases hijas de `Persona`, alguien que es las dos cosas necesitaría una tercera clase, y dejar de ser empleado obligaría a crear otro objeto.

### Paso 6. En el proyecto: un pedido tiene líneas

Las tablas de la tienda heredan de `SQLModel`, de la librería ([[sqlmodel]]): esa es la herencia que usa la tienda. Entre ellas, en cambio, componen:

```python
# app/pedidos/models.py
class Pedido(SQLModel, table=True):
    id: int | None = Field(default=None, primary_key=True)
    cliente_id: int = Field(foreign_key="cliente.id")
    estado: str
    creado_en: datetime = Field(default_factory=ahora)

    lineas: list["LineaPedido"] = Relationship(back_populates="pedido")   # tiene líneas
```

`pedido.lineas` es la lista de las líneas de un pedido, cada una con su producto, su cantidad y su precio ([[orm-y-sesiones]]). Un pedido **tiene** líneas: no hereda de `LineaPedido`, ni `LineaPedido` de `Pedido`, porque un pedido no es una línea. La usa, por ejemplo, el endpoint de pago: `calcular_total(pedido.lineas)` suma las líneas del pedido que se va a cobrar.

## bad

```python
class Pila(list):                       # hereda TODO lo de list
    def apilar(self, elemento):
        self.append(elemento)

    def desapilar(self):                # saca el último que entró
        return self.pop()

pila = Pila()
pila.apilar("taza")
pila.apilar("café")                     # el último en entrar
pila.sort()                             # heredado de list: reordena la pila
print(pila.desapilar())
# taza
```

Una pila es una lista en la que solo se pone y se saca por el final: sale primero el último que entró. Esta hereda de `list` y trae también `sort` e `insert`, que la rompen: tras el `sort` sale `taza`, y el último en entrar fue `café`.

## good

```python
class Pila:                             # TIENE una lista; no ES una lista
    def __init__(self):
        self._items = []

    def apilar(self, elemento):
        self._items.append(elemento)

    def desapilar(self):
        return self._items.pop()

pila = Pila()
pila.apilar("taza")
pila.sort()
# AttributeError: 'Pila' object has no attribute 'sort'
```

La lista queda dentro y la pila solo ofrece lo que una pila hace: `sort` e `insert` no existen, y `desapilar` devuelve siempre el último en entrar.

## bridge:typescript

En TypeScript es igual: `class EnvioExpress extends Envio` es «es un», y un `Notificador` que recibe sus canales en el constructor y los guarda en un campo es «tiene un». Cambia la sintaxis, no la regla: también allí se hereda solo cuando el «es un» es verdadero y estable, y lo demás se compone.

## interview

La herencia dice «es un» y la composición, «tiene un»: un objeto guarda dentro las piezas que hacen parte de su trabajo y les delega. Uso herencia solo cuando hay una relación «es un» real y estable; en los demás casos compongo. La composición tiene menos acoplamiento, porque una pieza solo depende del contrato, mientras que un cambio en una clase padre puede romper a todas sus hijas. Además, las piezas se cambian con el programa en marcha, en una prueba se pasa una falsa, y se evitan las jerarquías profundas y la explosión de subclases, en la que cada combinación es otra clase. Los roles que cambian y se combinan, como una persona que es empleada y clienta a la vez, también se componen.

## myths

- **"Con composición hay que escribir más clases."** Es al revés en cuanto las piezas se combinan: con tres canales son cuatro clases frente a siete hijas, y con cinco, seis frente a 31.
- **"Si una clase de Python ya hace casi todo lo que necesito, heredo de ella."** La hija recibe también lo que no debería tener: una `Pila` que hereda de `list` trae `sort` e `insert`, y con ellos cualquiera la desordena. Si solo quieres usar lo que hace otra clase, guarda un objeto suyo dentro.
- **"Una persona que es empleada y clienta se modela con dos clases hijas de `Persona`."** Los roles cambian y se combinan: con herencia, ser las dos cosas necesitaría otra clase, y dejar de ser empleado, otro objeto. Con composición, la persona tiene una lista de roles, y cambiarla no cambia quién es.
