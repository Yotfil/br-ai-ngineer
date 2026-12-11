---
title: "Clase abstracta frente a interfaz: ABC y Protocol"
short: Clases abstractas y protocolos
summary: Una clase abstracta trae código común y deja huecos para cada hija; un protocolo es solo el contrato, y lo cumple quien tenga sus métodos.
concepts:
  clase-abstracta:
    name: clase abstracta
    aliases:
      - abstract class
      - ABC
      - abstractmethod
  protocol:
    name: Protocol
    aliases:
      - interfaz
      - interface
      - tipado estructural
      - structural typing
exercises:
  - type: classify
    prompt: ¿Cuál usarías?
    categories:
      - Clase abstracta (ABC)
      - Interfaz (Protocol)
    items:
      - text: Todos los reportes comparten la cabecera y el pie de página; solo cambia el cuerpo.
        category: Clase abstracta (ABC)
        why: 'Hay código común que vale la pena heredar: la clase abstracta lo escribe una vez y cada hija escribe solo su cuerpo.'
      - text: Quieres guardar cualquier objeto que tenga un método `exportar`, sin importar de qué familia sea.
        category: Interfaz (Protocol)
        why: 'Solo te importa la capacidad, no el parentesco: un protocolo pide el método y no obliga a heredar de nadie.'
      - text: Una clase tiene que cumplir dos contratos a la vez, poder exportarse y poder imprimirse.
        category: Interfaz (Protocol)
        why: 'Una clase puede cumplir muchos protocolos a la vez; heredar de varias clases es más problemático, y en Java y C# ni siquiera se puede.'
      - text: Las hijas tienen que compartir datos, como un número y una fecha de creación, y un constructor común.
        category: Clase abstracta (ABC)
        why: 'Datos y código compartidos: eso solo lo da una clase de la que se hereda. Un protocolo no trae código ni datos.'
      - text: Quieres aceptar una clase de una librería que no puedes modificar, siempre que tenga el método que necesitas.
        category: Interfaz (Protocol)
        why: 'No puedes hacer que esa clase herede de tu clase abstracta, pero no hace falta: un protocolo solo comprueba que el objeto tenga la forma pedida.'
  - type: choice
    prompt: Pregunta rápida
    items:
      - q: ¿Cuál es la diferencia clave entre `ABC` y `Protocol` en Python?
        options:
          - Protocol permite instanciarse y ABC no
          - ABC exige heredar y puede traer código; Protocol solo comprueba la forma
          - Son sinónimos
        answer: 1
        why: '`ABC` es tipado nominal: la clase tiene que heredar de ella, y a cambio recibe su código común. `Protocol` es tipado estructural: le basta con que el objeto tenga los métodos. Y ninguno de los dos se puede instanciar.'
---

## definition

Una **clase abstracta** escribe el código que comparten sus hijas y deja huecos, métodos que cada hija tiene que escribir; no se puede crear un objeto de ella, solo de sus hijas, como un reporte que trae la cabecera y deja el cuerpo para cada tipo de reporte. Un **protocolo**, lo que en otros lenguajes se llama **interfaz**, es solo el contrato: la lista de métodos que un objeto tiene que tener, sin su código, y lo cumple cualquier clase que los tenga, aunque no herede de él.

En Python, la primera se escribe con `ABC` y la segunda con `Protocol`. Para seguir el tema hace falta saber qué es heredar ([[herencia]]).

## analogy

Una casa en obra gris (la clase abstracta) ya trae la estructura y las tuberías (el código común), y cada dueño termina los acabados (los métodos que escribe cada hija); en la obra gris no se vive (no se puede instanciar). La norma del enchufe (el protocolo) no trae nada construido: solo exige la forma de la clavija (los métodos), y encaja cualquier aparato que la tenga, sea de la marca que sea (lo cumple sin heredar de nada).

## problem

Sin un contrato, una función que guarda documentos recibe cualquier cosa y nada dice qué necesita: quien le pasa un objeto sin el método lo descubre cuando el programa falla. Y sin una clase abstracta, cada reporte copia la cabecera, o hereda de una clase normal cuyo hueco solo avisa cuando alguien lo llama, ya con el programa en marcha.

## code:example

### Paso 1. Una clase abstracta trae el código común y deja un hueco para cada hija

Una clase abstracta está pensada para heredar de ella. En Python se hace heredando de `ABC`, del módulo `abc`, y marcando con `@abstractmethod`, un [[decorador]], cada método que las hijas tienen que escribir. Los tres puntos, `...`, son un cuerpo vacío: el método abstracto no hace nada, solo marca el hueco.

```python
from abc import ABC, abstractmethod

class Reporte(ABC):                     # abstracta: hereda de ABC
    def generar(self):                  # código común para todas las hijas
        return self.cabecera() + self.cuerpo()

    def cabecera(self):
        return "Tienda en línea\n"

    @abstractmethod
    def cuerpo(self): ...               # el hueco: cada hija lo escribe

class ReporteVentas(Reporte):
    def cuerpo(self):                   # rellena el hueco
        return "Ventas del mes"
```

```python
print(ReporteVentas().generar())
# Tienda en línea
# Ventas del mes
```

`generar` y `cabecera` se escriben una sola vez, en `Reporte`, y `ReporteVentas` solo escribe su `cuerpo`. Cuando `generar` llama a `self.cuerpo()`, Python usa el de la hija.

### Paso 2. De una clase abstracta no se crea ningún objeto

Crear un objeto de una clase también se dice **instanciarla**. Una clase abstracta no se puede instanciar: el objeto tendría un hueco sin rellenar.

```python
Reporte()
# TypeError: Can't instantiate abstract class Reporte without an implementation for abstract method 'cuerpo'
```

Tampoco una hija que olvida rellenarlo, y el error dice qué método falta:

```python
class ReporteClientes(Reporte):         # olvida escribir cuerpo
    pass

ReporteClientes()
# TypeError: Can't instantiate abstract class ReporteClientes without an implementation for abstract method 'cuerpo'
```

El olvido se descubre al crear el objeto, la primera vez que alguien prueba la clase, y no más tarde, cuando se llama al método.

### Paso 3. Un protocolo es solo el contrato

Un **protocolo** dice qué métodos tiene que tener un objeto, sin escribir su código. En Python es una clase que hereda de `Protocol`, del módulo `typing`, con los métodos del contrato y su cuerpo vacío:

```python
from typing import Protocol

class Exportable(Protocol):             # el contrato: tener exportar
    def exportar(self) -> str: ...

class Factura:                          # no hereda de nadie
    def exportar(self) -> str:
        return "factura.pdf"

def guardar(documento: Exportable):     # pide algo que cumpla el contrato
    print(documento.exportar())

guardar(Factura())
# factura.pdf
```

`documento: Exportable` es una anotación de tipo: dice qué espera `guardar`. `Factura` no hereda de `Exportable` y aun así lo cumple, porque tiene `exportar` con la forma que pide. A eso se le llama **tipado estructural**: cuenta la forma del objeto, no de qué clase hereda. Es el duck typing de [[polimorfismo]], escrito como un contrato. Un protocolo tampoco se puede instanciar:

```python
Exportable()
# TypeError: Protocols cannot be instantiated
```

### Paso 4. Python no revisa el contrato al llamar: lo hace una herramienta de tipos

Python no comprueba la anotación `documento: Exportable` cuando se llama a `guardar`. La revisa, antes de ejecutar, una herramienta de tipos como mypy, que lee las anotaciones ([[type-hints]]) y avisa si le pasas a `guardar` un objeto sin `exportar`. Si nadie la pasa, el programa arranca igual, y el fallo llega al usar el método:

```python
class Cupon:                            # no tiene exportar
    pass

guardar(Cupon())                        # Python no revisa la anotación
# AttributeError: 'Cupon' object has no attribute 'exportar'
```

Es la diferencia con la clase abstracta: `ReporteClientes()` falló al crearse, porque `ABC` lo comprueba Python mismo; con un protocolo, al ejecutar no lo comprueba nadie, y el error aparece dentro de `guardar`, como en el duck typing.

### Paso 5. Cuál elegir: «es un» o «puede hacer»

Las dos dicen lo que una clase debe tener, y se pueden usar juntas: `ReporteVentas` es un `Reporte` y, además, puede exportarse.

```python
class ReporteVentas(Reporte):           # es un Reporte: hereda generar
    def cuerpo(self):
        return "Ventas del mes"

    def exportar(self) -> str:          # y puede exportarse: cumple Exportable
        return "ventas.pdf"

guardar(ReporteVentas())
# ventas.pdf
```

Una clase abstracta va cuando las hijas son de la misma familia, con una relación «es un», y comparten código o datos: un reporte de ventas es un reporte. Exige heredar de ella, y a eso se le llama **tipado nominal**: cuenta de qué clase hereda el objeto. Un protocolo va cuando solo importa una capacidad, «puede hacer», en clases que no tienen relación entre sí, o para aceptar una clase de una librería que no puedes modificar: no puedes hacer que herede de tu clase abstracta, pero si tiene el método, cumple el protocolo. Una clase puede cumplir muchos protocolos a la vez. En Java y en C#, en cambio, solo puede heredar de una clase, y solo cumple una interfaz si lo declara: en Java, con `implements`; en C#, nombrándola tras los dos puntos de su declaración.

### Paso 6. Si la tienda lo hiciera: la pasarela de pagos detrás de un contrato {fuera}

Así quedaría la pasarela de pagos de la tienda detrás de un protocolo, con dos clases que lo cumplen: una de verdad y una falsa para las pruebas, que no cobra nada.

```python
class Pasarela(Protocol):                     # el contrato de cualquier pasarela
    def cobrar(self, pedido_id: int, monto: int) -> bool: ...

class PasarelaReal:                           # aquí iría la llamada a la pasarela
    def cobrar(self, pedido_id: int, monto: int) -> bool:
        print(f"cobrando {monto} del pedido {pedido_id}")
        return True

class PasarelaFalsa:                          # para las pruebas: no cobra nada
    def __init__(self, aprobar: bool):
        self.aprobar = aprobar                # la prueba decide la respuesta

    def cobrar(self, pedido_id: int, monto: int) -> bool:
        return self.aprobar
```

```python
def pagar(pasarela: Pasarela, pedido_id: int, monto: int) -> str:
    if pasarela.cobrar(pedido_id, monto):     # no sabe qué pasarela es
        return "pagado"
    return "rechazado"

print(pagar(PasarelaReal(), 1201, 63000))
# cobrando 63000 del pedido 1201
# pagado
print(pagar(PasarelaFalsa(aprobar=False), 1201, 63000))
# rechazado
```

`pagar` es el mismo en producción y en las pruebas: solo cambia el objeto que recibe. La tienda no lo hace así: `cobrar` es una función de `app/pagos/service.py`, cuyo interior no se muestra, y la tienda no nombra ninguna pasarela. Por eso este tema no tiene paso de proyecto: la tienda no define clases abstractas ni protocolos.

## bad

```python
class Reporte:                          # «abstracta» a mano, sin ABC
    def generar(self):
        return "Tienda en línea\n" + self.cuerpo()

    def cuerpo(self):
        raise NotImplementedError       # el hueco: solo avisa al llamarlo

class Resumen(Reporte):                 # olvida escribir cuerpo
    pass

reporte = Resumen()                     # se crea sin error
reporte.generar()
# NotImplementedError
```

El objeto se crea sin problema, y el olvido aparece después, cuando alguien llama a `generar`: quizá con el programa ya en producción y lejos de donde se escribió la clase.

## good

```python
from abc import ABC, abstractmethod

class Reporte(ABC):
    def generar(self):
        return "Tienda en línea\n" + self.cuerpo()

    @abstractmethod
    def cuerpo(self): ...               # el hueco, marcado como abstracto

class Resumen(Reporte):                 # olvida escribir cuerpo
    pass

reporte = Resumen()                     # no llega a crearse
# TypeError: Can't instantiate abstract class Resumen without an implementation for abstract method 'cuerpo'
```

Con `ABC` y `@abstractmethod`, el mismo olvido se descubre al crear el objeto, y el mensaje dice qué método falta.

## bridge:typescript

`Protocol` funciona como una `interface` de TypeScript: si el objeto tiene los métodos pedidos, cumple, sin declarar `implements`. `abstract class` es la `ABC`: trae código, marca con `abstract` los métodos que cada hija escribe y no se puede instanciar. La diferencia que más confunde: TypeScript revisa el contrato al compilar y da error si no se cumple; Python no lo revisa nunca por sí mismo, solo si pasas una herramienta de tipos como mypy.

## interview

Una clase abstracta y una interfaz definen lo que una clase debe tener, pero la abstracta además trae código y estado. Uso una clase abstracta cuando las hijas son de la misma familia, con una relación «es un», y comparten código o estado; no se puede instanciar, y en Python se escribe con `ABC` y `@abstractmethod`. Uso una interfaz cuando solo necesito garantizar una capacidad en clases sin relación entre sí; en Python es `typing.Protocol`. `ABC` exige heredar, que es tipado nominal, y `Protocol` solo comprueba la forma, que es tipado estructural: por eso sirve para aceptar una clase de una librería que no puedo modificar. Una clase puede cumplir muchas interfaces, pero en Java y C# hereda de una sola clase y tiene que declarar las interfaces que cumple; en Python y TypeScript no hace falta.

## myths

- **"Si la clase no hereda del protocolo, no lo cumple."** Lo cumple si tiene sus métodos con la forma pedida: `Factura` no hereda de `Exportable`, y `guardar(Factura())` funciona. Es tipado estructural: cuenta la forma del objeto, no su parentesco.
- **"Un método que lanza `NotImplementedError` ya hace abstracta la clase."** La clase se instancia igual, y una hija que olvida el método se crea sin error: el fallo llega al llamarlo. Solo `ABC` con `@abstractmethod` impide crear el objeto.
- **"Python comprueba que lo que paso cumple el protocolo."** No lo comprueba al llamar: `guardar(Cupon())` se ejecuta y falla dentro, al usar `exportar`. Lo revisa una herramienta de tipos, antes de ejecutar. Tampoco sirve preguntarlo con `isinstance(objeto, Exportable)`: da `TypeError`, porque solo se puede con un protocolo marcado con `@runtime_checkable`, y aun así solo mira que el método exista, no qué recibe ni qué devuelve.
