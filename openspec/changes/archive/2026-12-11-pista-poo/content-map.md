# Mapa de contenido de `pista-poo`

Vinculante. Dice qué temas tiene la pista, con qué identificadores, conceptos y relaciones, qué materia lleva cada uno y qué ejercicios. Se lee junto con `design.md` de este cambio, `openspec/proyecto-tienda.md` (sección "La tienda en la pista POO") y `openspec/guia-de-contenido.md` (sección "Temas de POO").

**Cómo leer las fichas (sección 4).** Cada ficha fija **qué** enseña el tema y **qué materia de entrevista del original tiene que seguir en la pista**. El código exacto, su salida y los mensajes de error los obtiene Opus ejecutando. Lo que Fable 5.2 ejecutó al fijar las fichas (Python 3.14.7, el 2026-12-10) está en "Lo que Fable ejecutó": Opus lo vuelve a ejecutar. Toda otra afirmación sobre Python o sobre otro lenguaje viene del original y está **sin confirmar**: Opus la confirma, ejecutando o en la documentación oficial, antes de escribirla. Si resulta falsa o distinta, escribe lo que es cierto y lo anota `[por ratificar]`. Si no se puede confirmar, no se quita en silencio: Opus se detiene en esa tarea (`tasks.md`, "Cuándo sigue Opus y cuándo se detiene").

"El original" es `legacy/POO en Python para entrevistas.html`; "tema N del original" es su sección número N, en el orden del archivo (1 `clase-objeto` … 12 `mutabilidad`, 13 `simulacro`).

## 1. Temas, orden y grupos

Grupos de la pista en `content/tracks.yaml`, en este orden:

| id | Español | Inglés |
|---|---|---|
| `clases` | Clases y pilares | Classes & pillars |
| `diseno-de-clases` | Diseño de clases | Class design |
| `patrones` | Patrones de diseño | Design patterns |

Frecuencia: "Casi siempre" del original es `always`; "Sale seguido", `often`; "A veces", `sometimes`.

| order | id | Grupo | freq | Sale del original |
|---|---|---|---|---|
| 1 | `clases-y-objetos` (piloto) | clases | often | tema 1 |
| 2 | `atributos-y-metodos-de-clase` | clases | sometimes | tema 11 |
| 3 | `encapsulamiento-y-abstraccion` | clases | often | tema 3; pestañas "Encapsulamiento" y "Abstracción" del tema 2 |
| 4 | `herencia` | clases | always | nuevo; pestaña "Herencia" del tema 2; la sobrescritura, del tema 4 |
| 5 | `polimorfismo` | clases | always | tema 4; pestaña "Polimorfismo" del tema 2 |
| 6 | `cuatro-pilares` | clases | always | tema 2 (las cuatro tarjetas, el ejemplo corto y el cuestionario) |
| 7 | `proyecto-las-clases-de-la-tienda` | clases | — | nueva (entrada de proyecto) |
| 8 | `clases-abstractas-y-protocolos` | diseno-de-clases | always | tema 5 |
| 9 | `composicion-vs-herencia` | diseno-de-clases | always | tema 6 |
| 10 | `solid` (piloto) | diseno-de-clases | always | tema 7 |
| 11 | `inyeccion-de-dependencias` | diseno-de-clases | often | tema 8 |
| 12 | `acoplamiento-y-cohesion` | diseno-de-clases | sometimes | tema 10 |
| 13 | `inmutabilidad-por-diseno` | diseno-de-clases | sometimes | tema 12 (solo la inmutabilidad) |
| 14 | `proyecto-la-regla-del-stock` | diseno-de-clases | — | nueva (entrada de proyecto) |
| 15 | `strategy-y-factory` | patrones | often | tema 9 (Strategy y Factory) |
| 16 | `observer-y-singleton` | patrones | often | tema 9 (Observer y Singleton) |

### Títulos

| id | `title` (es) | `title` (en) | `short` (es) | `short` (en) |
|---|---|---|---|---|
| `clases-y-objetos` | Clases y objetos | Classes and objects | — | — |
| `atributos-y-metodos-de-clase` | De instancia o de clase: atributos, @classmethod y @staticmethod | Instance or class: attributes, @classmethod and @staticmethod | Atributos y métodos de clase | Class attributes & methods |
| `encapsulamiento-y-abstraccion` | Encapsulamiento y abstracción | Encapsulation and abstraction | — | — |
| `herencia` | Herencia, super() y sobrescritura | Inheritance, super() and overriding | Herencia | Inheritance |
| `polimorfismo` | Polimorfismo y duck typing | Polymorphism and duck typing | Polimorfismo | Polymorphism |
| `cuatro-pilares` | Los cuatro pilares de la POO | The four pillars of OOP | Los cuatro pilares | The four pillars |
| `proyecto-las-clases-de-la-tienda` | Proyecto: las clases de la tienda | Project: the store's classes | — | — |
| `clases-abstractas-y-protocolos` | Clase abstracta frente a interfaz: ABC y Protocol | Abstract class vs. interface: ABC and Protocol | Clases abstractas y protocolos | Abstract classes & protocols |
| `composicion-vs-herencia` | Composición frente a herencia | Composition vs. inheritance | — | — |
| `solid` | SOLID | SOLID | — | — |
| `inyeccion-de-dependencias` | Inyección de dependencias | Dependency injection | — | — |
| `acoplamiento-y-cohesion` | Acoplamiento y cohesión | Coupling and cohesion | — | — |
| `inmutabilidad-por-diseno` | Inmutabilidad como decisión de diseño | Immutability as a design decision | Inmutabilidad | Immutability |
| `proyecto-la-regla-del-stock` | Proyecto: la regla del stock, pieza por pieza | Project: the stock rule, piece by piece | — | — |
| `strategy-y-factory` | Patrones: Strategy y Factory | Patterns: Strategy and Factory | Strategy y Factory | Strategy & Factory |
| `observer-y-singleton` | Patrones: Observer y Singleton | Patterns: Observer and Singleton | Observer y Singleton | Observer & Singleton |

Ningún título lleva comillas invertidas: la app las muestra tal cual en el lector, en los relacionados y en los botones (`design.md`, decisión 17). El `summary` de cada pieza (una oración, sin HTML, 140 caracteres como máximo) lo escribe Opus con el tema terminado.

## 2. Conceptos y relaciones

Cada concepto tiene su hogar en el tema de su fila. `aliases` incluye siempre el nombre en el otro idioma. Si el texto final de un tema no llega a explicar uno de sus conceptos, Opus no lo declara y lo anota `[por ratificar]`. Antes de declarar un id, Opus comprueba que ningún tema ni concepto publicado lo usa ya; si choca, le añade un sufijo (`-poo`) y lo anota.

| Tema | Concepto (id) | Nombre (es) | Nombre (en) | Otros alias |
|---|---|---|---|---|
| `clases-y-objetos` | `clase` | clase | class | class |
| | `objeto` | objeto | object | instancia, instance |
| | `constructor` | constructor | constructor | `__init__`, self |
| `atributos-y-metodos-de-clase` | `atributo-de-clase` | atributo de clase | class attribute | atributo estático, static attribute, miembro estático |
| | `classmethod` | método de clase | class method | @classmethod, cls, constructor alternativo |
| | `staticmethod` | método estático | static method | @staticmethod |
| `encapsulamiento-y-abstraccion` | `encapsulamiento` | encapsulamiento | encapsulation | encapsulación |
| | `abstraccion` | abstracción | abstraction | |
| | `property` | property | property | @property, getter, setter |
| | `name-mangling` | name mangling | name mangling | doble guion bajo, atributo privado, private |
| `herencia` | `super` | super() | super() | clase padre, clase hija, parent class, subclass, subclase |
| | `sobrescritura` | sobrescritura | overriding | override, sobrescribir |
| `polimorfismo` | `duck-typing` | duck typing | duck typing | tipado de pato |
| | `sobrecarga` | sobrecarga | overloading | overload, singledispatch |
| `cuatro-pilares` | `pilares-de-la-poo` | pilares de la POO | pillars of OOP | cuatro pilares, four pillars |
| `clases-abstractas-y-protocolos` | `clase-abstracta` | clase abstracta | abstract class | ABC, abstractmethod |
| | `protocol` | Protocol | Protocol | interfaz, interface, tipado estructural, structural typing |
| `composicion-vs-herencia` | `composicion` | composición | composition | tiene un, has-a, es un, is-a |
| `solid` | `responsabilidad-unica` | responsabilidad única | single responsibility | SRP |
| | `abierto-cerrado` | abierto/cerrado | open/closed | OCP |
| | `sustitucion-de-liskov` | sustitución de Liskov | Liskov substitution | LSP |
| | `segregacion-de-interfaces` | segregación de interfaces | interface segregation | ISP |
| | `inversion-de-dependencias` | inversión de dependencias | dependency inversion | DIP |
| `inyeccion-de-dependencias` | `doble-de-prueba` | doble de prueba | test double | fake, objeto falso |
| `acoplamiento-y-cohesion` | `acoplamiento` | acoplamiento | coupling | |
| | `cohesion` | cohesión | cohesion | |
| `inmutabilidad-por-diseno` | `inmutabilidad` | inmutabilidad | immutability | objeto inmutable, immutable object |
| | `dataclass-congelada` | dataclass congelada | frozen dataclass | frozen=True |
| `strategy-y-factory` | `strategy` | Strategy | Strategy | patrón estrategia |
| | `factory` | Factory | Factory | fábrica, factory function |
| `observer-y-singleton` | `observer` | Observer | Observer | publicar y suscribir, publish-subscribe |
| | `singleton` | Singleton | Singleton | instancia única |

No se declaran como concepto, porque su tema es su hogar y los enlaces apuntan al tema: herencia, polimorfismo, SOLID e inyección de dependencias (`design.md`, decisión 11).

### Relaciones (`related`)

Además de los enlaces `[[id]]` del texto. Los ids en cursiva tienen su hogar en la pista Python y FastAPI y solo se enlazan.

| Tema | `related` |
|---|---|
| `clases-y-objetos` | `atributo-de-clase`, `encapsulamiento`, *`dataclass`*, *`is-vs-igual`* |
| `atributos-y-metodos-de-clase` | `constructor`, `singleton`, *`decorador`*, *`pydantic`* |
| `encapsulamiento-y-abstraccion` | `objeto`, `pilares-de-la-poo`, `acoplamiento`, *`decorador`* |
| `herencia` | `composicion`, `sustitucion-de-liskov`, `clase-abstracta`, *`try-except`*, *`modelos-de-entrada-y-salida`* |
| `polimorfismo` | `sobrescritura`, `protocol`, `abierto-cerrado`, `strategy` |
| `cuatro-pilares` | `encapsulamiento`, `abstraccion`, `herencia`, `polimorfismo` |
| `clases-abstractas-y-protocolos` | `duck-typing`, `herencia`, `segregacion-de-interfaces`, *`type-hints`* |
| `composicion-vs-herencia` | `herencia`, `inyeccion-de-dependencias`, `acoplamiento`, *`sqlmodel`* |
| `solid` | `protocol`, `inyeccion-de-dependencias`, `cohesion`, *`capas`* |
| `inyeccion-de-dependencias` | `inversion-de-dependencias`, `composicion`, `strategy`, *`depends`*, *`dependency-overrides`*, *`fixture`* |
| `acoplamiento-y-cohesion` | `responsabilidad-unica`, `encapsulamiento`, `inyeccion-de-dependencias`, *`capas`* |
| `inmutabilidad-por-diseno` | `objeto`, *`mutabilidad`*, *`dataclass`*, *`default-mutable`*, *`copia-superficial-y-profunda`* |
| `strategy-y-factory` | `polimorfismo`, `abierto-cerrado`, `classmethod`, *`closure`* |
| `observer-y-singleton` | `acoplamiento`, `atributo-de-clase`, *`settings`*, *`modulo`* |

Opus quita de `related` lo que la compilación o las pruebas rechacen (por ejemplo, un id que resulte ser un tema y no un concepto, o al revés) y añade los que el texto final justifique; lo anota.

## 3. La familia de ejemplos aislados

`design.md`, decisión 2. Son clases pequeñas del mundo de una tienda en línea que la tienda publicada no tiene. Cada tema usa las de su fila en sus pasos aislados; un tema posterior puede reutilizar una ya presentada, recordándola en una frase con su enlace. Los nombres de esta tabla son los que se usan; los cuerpos los escribe Opus.

| Clases | Las presenta | Para enseñar | Sustituyen en el original a |
|---|---|---|---|
| `Carrito` (con `cliente` e `items`; `agregar_item`, `total`) | `clases-y-objetos` | clase, objeto, estado propio, constructor | `Pedido` del tema 1 |
| `Usuario` (con `total` de clase; `saludar`, `desde_email`, `es_email_valido`) | `atributos-y-metodos-de-clase` | atributo de clase y de instancia, los tres tipos de método | igual que el tema 11 |
| `Inventario` (unidades de un producto; `reservar` rechaza si no alcanza) | `encapsulamiento-y-abstraccion` | `_`, `__`, `@property`, la regla en un solo lugar | `Cuenta` y `CuentaBancaria` de los temas 2 y 3 |
| `AlmacenFacturas` (`guardar` esconde la ruta, la subida y el enlace) | `encapsulamiento-y-abstraccion` | abstracción: el qué y el cómo | igual que el tema 2, con cuerpos que se ejecutan |
| `Envio` y `EnvioExpress` | `herencia` | "es un", `super()`, sobrescritura | `CuentaBancaria` y `CuentaAhorros` del tema 2 |
| `Tarjeta`, `Transferencia` y `ContraEntrega` (todas con `procesar(monto)`) | `polimorfismo` | el `if` por tipo frente a la misma llamada | `Tarjeta`, `Pse` y `Nequi` del tema 4 |
| `Reporte` (abstracta) y `ReporteVentas`; `Exportable` (protocolo) y `Factura` | `clases-abstractas-y-protocolos` | `ABC` frente a `Protocol` | igual que el tema 5 |
| `Notificador` con canales `Email` y `Sms` | `composicion-vs-herencia` | "tiene un", la explosión de subclases | igual que el tema 6 |
| `Factura`, `RepositorioFacturas`, `NotificadorEmail`; descuentos `Navidad` y `Empleado`; `ArchivoLegible` y `ArchivoEditable`; `Imprime` y `Escanea` | `solid` | una pareja "mal" y "bien" por letra | igual que el tema 7; en la D, `ServicioDeFacturas`, `RepoFacturas` (el contrato, un `Protocol`) y `RepoEnArchivo` (la herramienta concreta) en lugar de `ServicioPedidos`, `RepoPedidos` y `RepoMySQL` (ratificado el 2026-12-10) |
| `ServicioDeFacturas` con `RepoEnArchivo` y `RepoEnMemoria` | `inyeccion-de-dependencias` | crear dentro frente a recibir; el doble de prueba | `ServicioUsuarios`, `RepoPostgres` y `RepoEnMemoria` del tema 8 |
| `Utilidades` frente a `Carrito` | `acoplamiento-y-cohesion` | baja y alta cohesión | igual que el tema 10 |
| `Direccion` (dataclass congelada) | `inmutabilidad-por-diseno` | un objeto que no cambia; `replace` | nuevo; el original solo nombraba `@dataclass(frozen=True)` |
| `Carrito` con envíos `Estandar`, `Express` y `RecogerEnTienda`; `crear_exportador` con `ExportadorCsv` y `ExportadorJson` | `strategy-y-factory` | la estrategia que se inyecta; quién decide qué clase crear | igual que el tema 9, con exportadores que se ejecutan sin instalar nada |
| `Evento` (con `suscribir` y `publicar`); `Config` (con `__new__`) | `observer-y-singleton` | avisar sin conocer a quién; una sola instancia | igual que el tema 9 |

- Los dos repositorios de `inyeccion-de-dependencias` tienen que poder ejecutarse sin base de datos: por eso `RepoEnArchivo` y no `RepoPostgres`. Si Opus encuentra una pareja mejor que cumpla eso, la usa y lo anota.
- Ninguna de estas clases se llama como una de la tienda (regla de los nombres). `Carrito`, `Factura`, `Usuario` y `Envio` no existen en la tienda, y ningún tema las presenta como si existieran.
- Montos y nombres de ejemplo: los de la tienda cuando hagan falta (Ana y Luis; café 38000, taza 25000, molinillo 120000).

## 4. Fichas de los temas

Formato de cada ficha: **Pasos** (el recorrido de `code:example`; Opus puede fundir o partir pasos dentro del máximo de la guía), **Riesgoso y correcto** (`bad` y `good`), **Materia de entrevista que sigue** (todo lo de esta lista tiene que quedar explicado en el tema, en la sección que mejor le vaya), **Proyecto** (el paso "En el proyecto:", con el archivo y el tema publicado donde ya está ese código) y **Puente** (`bridge:typescript`). La analogía de cada tema parte de la del original, reescrita para que diga qué parte es qué.

**Reglas que valen para todas las fichas:**

- **Menciones a otros temas de la pista.** Cuando una ficha pide un "enlace a `[[…]]`" o nombra una idea que tiene su propio tema, el tema la nombra con una frase en palabras llanas que diga qué es y con su enlace, y nada más: ni un detalle, ni una excepción suya. Si ese tema es posterior y el paso no la muestra en un bloque, la frase dice que se explica más adelante en la pista. Si la ficha pide de verdad un ejemplo, lo dice con la palabra "ejemplo".
- **Ejemplo aparte.** Todo paso que la ficha llama "Si la tienda lo hiciera" lleva la marca ` {fuera}` al final de su título, en los dos idiomas, y la frase que lo acompaña dice qué hace la tienda en su lugar. Cada ficha dice cuántos pasos ocupa: siempre uno.
- **Una clase aislada redefinida.** Si un paso vuelve a definir, con otro cuerpo, una clase aislada que el tema ya mostró, la frase que presenta el bloque lo dice (`design.md`, decisión 18).
- **`bad` y `good`** van con las clases aisladas del tema, salvo que la ficha diga otra cosa, y no repiten la pareja de un paso.
- **Cuántos pasos.** Cinco pasos numerados como máximo antes del paso "Si la tienda lo hiciera" y del de proyecto, que van al final y en ese orden. Si un tema no cabe, Opus funde dos pasos vecinos y lo anota.
- **Paso de proyecto.** El código es el publicado, sin cambiar nada; puede acortarse a las líneas que hacen falta, y puede añadir a una línea un comentario que señale la idea del tema (`design.md`, decisión 18), que se anota sin marca. La ficha nombra el tema publicado donde está para que Opus lo copie de ahí y lo enlace.
- **Entender en un tema que reúne varias ideas** (`design.md`, decisión 15, tras el piloto). Un tema que reúne varias ideas con nombre propio dice ya en `definition`, de cada una, qué es o qué pide y qué evita, con una sola frase en palabras llanas. Con tres ideas o más, en una lista de un punto por idea, sin subpuntos (es la excepción a las 2 a 4 frases de la guía); vale para cualquier tema que las reúna, lo diga o no su ficha, como `atributos-y-metodos-de-clase` con sus tres tipos de método, y no lleva marca; con dos, en dos frases seguidas dentro de esa extensión. Una palabra que el tema define más abajo, en un paso, no aparece ahí sin decir en la misma frase qué es. Cada frase usa el ejemplo de su paso. Las fichas de `solid`, `cuatro-pilares`, `strategy-y-factory` y `observer-y-singleton` dicen qué va en cada una; en los temas que comparan dos ideas, lo dice su materia de entrevista.

### Lo que Fable ejecutó

Con `python3 -I`, Python 3.14.7, el 2026-12-10. Son la última línea de cada salida o error; Opus las vuelve a obtener.

| Qué | Resultado |
|---|---|
| Leer `c.__saldo` desde fuera de una clase que lo define como `self.__saldo` | `AttributeError: 'Cuenta' object has no attribute '__saldo'` |
| Leer `c._Cuenta__saldo` en ese mismo objeto | Devuelve el valor: el nombre cambiado sigue siendo accesible |
| Asignar a una `@property` sin setter | `AttributeError: property 'saldo' of 'Cuenta' object has no setter` |
| Asignar a `c._saldo` desde fuera | Funciona: el guion bajo no impide nada |
| Dos métodos `sumar` en la misma clase, con dos y con tres parámetros; llamar con dos argumentos | `TypeError: Calc.sumar() missing 1 required positional argument: 'c'` (el segundo reemplazó al primero) |
| Instanciar una clase `ABC` con un `@abstractmethod`, o una hija que no lo define | `TypeError: Can't instantiate abstract class Reporte without an implementation for abstract method 'cuerpo'` |
| Pasar a una función anotada con un `Protocol` un objeto sin el método | Python no lo revisa al llamar; falla al usar el método: `AttributeError: 'Otro' object has no attribute 'exportar'` |
| `isinstance(obj, UnProtocol)` sin `@runtime_checkable` | `TypeError: Instance and class checks can only be used with @runtime_checkable protocols` |
| Instanciar un `Protocol` | `TypeError: Protocols cannot be instantiated` |
| Asignar un campo de una `@dataclass(frozen=True)` | `FrozenInstanceError: cannot assign to field 'monto'` |
| `dataclasses.replace(p, monto=40000)` | Devuelve otro objeto con ese campo cambiado |
| Una dataclass congelada con un campo `list`; `c.items.append(2)` | Funciona: la lista de dentro sigue siendo mutable |
| `Config() is Config()` con el `__new__` del original | `True` |
| `Usuario.total` tras crear dos; después `a.total = 99` | `Usuario.total` y `b.total` siguen en 2; `a.total` es 99: la asignación creó un atributo de instancia |
| Un atributo de clase que es una lista; `a.etiquetas.append("vip")` | `b.etiquetas` también lo ve |
| Llamar a un método definido sin `self` | `TypeError: Pedido.total() takes 0 positional arguments but 1 was given` |
| Una hija que define `__init__` sin llamar a `super().__init__` | `AttributeError: 'B' object has no attribute 'x'` |
| `except` con la clase padre cuando se lanza una hija | La atrapa |
| `functools.singledispatch` con una implementación para `int` | Elige por el tipo del primer argumento |
| `print` de un objeto sin `__repr__` | `<Pedido object at 0x…>` |

### Fuentes de lo que no se ejecuta

- **Python.** `https://docs.python.org/3.14/`: el tutorial ("Classes": variables privadas y name mangling, herencia, herencia múltiple), "Data model" (cuándo se destruye un objeto), `abc`, `typing` (`Protocol`, `runtime_checkable`, `overload`), `dataclasses` (`frozen`, `replace`), `functools` (`singledispatch`) y el tutorial de módulos (un módulo se ejecuta la primera vez que se importa).
- **Pydantic y FastAPI**, para los pasos de proyecto: su documentación oficial, como en la pista Python.
- **TypeScript, Java y C#**, para lo que el original afirma de ellos: el manual de TypeScript (`https://www.typescriptlang.org/docs/handbook/`), la especificación o el tutorial oficial de Java y la documentación de C# en Microsoft Learn.
- **SOLID, patrones, acoplamiento y cohesión.** No tienen documentación oficial. El tema afirma solo lo que está en la "materia de entrevista que sigue" de su ficha y lo que su código ejecutado muestra. No se escribe quién formuló un principio, en qué año ni de qué libro sale un patrón, salvo que Opus lo lea en una fuente primaria (el texto del autor) y anote la dirección y la cita; si no la encuentra, el tema va sin ese dato y no es un motivo para detenerse.

### `clases-y-objetos` (piloto)

- **Pasos.** (1) Una clase es un molde y un objeto es cada cosa hecha con él: `class Carrito` vacía de reglas, dos carritos, y lo que imprime un objeto. (2) `__init__` deja el objeto listo: recibe los datos y los guarda en `self`; qué es `self`. (3) Un método es una función de la clase que trabaja con el estado del objeto: `agregar_item` y `total`. (4) Cada objeto tiene su propio estado: se añade un ítem al carrito de Ana y el de Luis no cambia. (5) En el proyecto.
- **Riesgoso y correcto.** Un método definido sin `self` (el error real al llamarlo) frente al mismo con `self`.
- **Materia de entrevista que sigue.** La clase define qué datos y qué comportamiento tiene un tipo de cosa; el objeto es una instancia concreta con su propio estado en memoria. El constructor garantiza que el objeto nazca en un estado válido. `self` es el objeto sobre el que se llama al método, y en Python se escribe como primer parámetro. El ciclo de vida: se crea, el constructor le pone su estado, se usa, deja de tener referencias y Python libera su memoria solo (se confirma en la documentación antes de afirmar cuándo). Instancia y objeto son la misma cosa.
- **Proyecto.** `app/pedidos/service.py`: la clase `StockInsuficiente`, con su `__init__` que guarda `producto_id` y `disponible`, y la línea de `comprobar_stock` que crea el objeto al lanzarlo. Está en `errores-y-httpexception`. La frase dice que la clase es además un error (hereda de `Exception`) y que eso se explica en `[[herencia]]`, más adelante en la pista.
- **Puente.** `class`, `constructor` y `this`: en TypeScript `this` no se declara; en Python `self` es un parámetro más, y por eso olvidarlo da el error del ejemplo riesgoso.
- **Enlaces.** A `[[dataclass]]`, en una frase: una dataclass escribe el `__init__` por ti.

### `atributos-y-metodos-de-clase`

- **Pasos.** (1) Un atributo de instancia vive en cada objeto; uno de clase, en la clase, y lo ven todos: `Usuario.total`. (2) La trampa: asignar `a.total = 99` no cambia el de la clase, crea uno en ese objeto. (3) Un método de clase recibe la clase (`cls`) y sirve para construir objetos de otra forma: `Usuario.desde_email`. (4) Un método estático no recibe ni `self` ni `cls`: una función de ayuda que vive en la clase. (5) En el proyecto.
- **Riesgoso y correcto.** Una lista como atributo de clase que todos los objetos comparten sin querer (`etiquetas = []` en la clase) frente a crearla en `__init__`.
- **Materia de entrevista que sigue.** Un miembro de instancia pertenece a cada objeto; uno estático (de clase) pertenece a la clase y se comparte. Método de instancia: recibe `self`, trabaja con el estado del objeto. `@classmethod`: recibe `cls`, constructores alternativos. `@staticmethod`: no recibe nada, funciones de ayuda relacionadas con la clase. Se evita guardar estado mutable en la clase, porque se convierte en estado global.
- **Proyecto.** `scripts/importar_catalogo.py`: el validador `precio_sin_decimales` de `ProductoImportado`, que lleva `@classmethod` porque Pydantic lo llama antes de que exista el objeto. Está en `dataclasses-y-pydantic` y en `proyecto-importar-catalogo`. Opus confirma en la documentación de Pydantic por qué el validador es un método de clase antes de escribir esa frase; si la documentación no lo dice, el paso muestra el código y dice solo que recibe la clase y no un objeto.
- **Puente.** `static` en TypeScript cubre los dos casos; Python distingue el método que recibe la clase (`@classmethod`) del que no recibe nada (`@staticmethod`).

### `encapsulamiento-y-abstraccion`

- **Pasos.** (1) Sin protección, cualquiera deja el objeto en un estado imposible: un `Inventario` con unidades negativas por una asignación directa. (2) Encapsular: el dato se guarda con guion bajo y solo cambia por un método que valida, `reservar`. (3) `@property` deja leer sin dejar asignar: el error real. (4) Python no tiene `private`: `_` es una convención, `__` cambia el nombre por dentro y no impide llegar a él. (5) Abstraer es otra cosa: `AlmacenFacturas.guardar` muestra el qué y esconde el cómo. (6) Si la tienda lo hiciera: el estado de un pedido con sus transiciones permitidas ` {fuera}`. (7) En el proyecto.
- **Riesgoso y correcto.** Un `total` guardado como atributo que alguien puede dejar desincronizado frente a un `total` calculado a partir de los ítems (con `@property`).
- **Materia de entrevista que sigue.** Encapsular es proteger el estado: los datos solo cambian a través de métodos que hacen cumplir las reglas; responde a "¿quién puede tocar esto?". Abstraer es simplificar el uso: se expone qué hace el objeto y se oculta cómo; responde a "¿qué necesita saber quien lo usa?". La prueba de una buena abstracción: se puede cambiar todo lo de dentro y quien la usa no se entera. Python no tiene `private` real: `_x` es una convención que significa "no lo toques"; `__x` activa el name mangling, que lo renombra a `_Clase__x`, lo que dificulta el acceso pero no lo impide; en Java, C# o TypeScript el compilador sí lo prohíbe. `@property` y la propiedad sin setter. La regla vive en un solo lugar: sin eso, cada endpoint, tarea y script tendría que acordarse de validarla. Ejemplos del original que se nombran en prosa: el stock que solo baja con `reservar`, la contraseña que solo se compara con `verificar_password`, el ORM que esconde el `INSERT`, un cliente HTTP que esconde la conexión.
- **El paso "Si la tienda lo hiciera".** Una clase `PedidoConEstados` con el diccionario de transiciones del original, adaptado a los estados de la tienda: de `pendiente` a `pagado` o `cancelado`; de `pagado` a `enviado`. El estado se lee con una propiedad y solo cambia con métodos (`marcar_pagado`, `cancelar`). La frase dice qué hace la tienda: `Pedido` es una tabla sin métodos, y son los endpoints los que comprueban que el pedido está `pendiente` antes de pagarlo o cancelarlo (reglas 4 y 5 de la tienda). Si no cabe en 15 líneas, se muestran dos estados y se dice.
- **Proyecto.** `app/pagos/router.py`: la línea `aprobado = cobrar(pedido.id, monto)` de `crear_pago`. El endpoint pide "cobra esto" y recibe si se aprobó; no sabe qué pasarela hay detrás. Es abstracción hecha con una función, no con una clase, y el paso lo dice. Está en `proyecto-pedidos-con-login`.
- **Puente.** `private` y `readonly` de TypeScript los comprueba el compilador; en Python no hay quien lo impida, solo la convención. `get saldo()` es la `@property`.

### `herencia`

- **Pasos.** (1) Una clase hija toma todo lo de su padre: `EnvioExpress(Envio)` sin cuerpo ya sabe calcular el costo. (2) La hija cambia lo que es distinto: sobrescribe un método. (3) `super()` llama a la versión del padre para no copiarla: en un método y en `__init__`. (4) La relación tiene que ser "es un", y verdadera siempre: `isinstance`, y un ejemplo en prosa de cuándo no lo es, con enlace a `[[composicion-vs-herencia]]`. (5) Si la tienda lo hiciera: un padre común para sus errores ` {fuera}`. (6) En el proyecto. (Avanzado) Una clase puede tener más de un padre, y Python decide el orden de búsqueda.
- **Riesgoso y correcto.** Una hija que define `__init__` y olvida `super().__init__(...)` (el error real al leer el atributo del padre) frente a la que lo llama.
- **Materia de entrevista que sigue.** Una clase toma lo que ya tiene otra y agrega o cambia lo suyo; relación "es un". Sin herencia se copia el mismo código en clases parecidas. Sobrescritura: la hija redefine un método heredado con la misma firma, y se decide al ejecutar según el tipo real del objeto. En un backend real se hereda mucho más de las clases del framework que entre clases propias: errores propios con `Exception`, esquemas de entrada y salida con campos comunes, modelos del ORM, `BaseModel`. Un `except` con la clase padre atrapa también a las hijas. Herencia solo cuando el "es un" es real y estable.
- **El paso "Si la tienda lo hiciera".** `ErrorDeTienda(Exception)` con un `codigo_http` de clase, y dos hijas que solo cambian ese valor, como la familia `ErrorDeNegocio` del original. La frase dice qué hace la tienda: sus dos errores, `StockInsuficiente` y `EmailYaRegistrado`, heredan cada uno de `Exception` y cada uno tiene su manejador.
- **El paso avanzado.** Una frase y un bloque corto: una clase con dos padres y su `__mro__`. Solo lo que la documentación de Python dice sobre el orden; sin el algoritmo. En Java y C# una clase tiene un solo padre (se confirma).
- **Proyecto.** `app/clientes/schemas.py`: `ClienteBase`, `ClienteCrear` y `ClientePublico`. Las dos hijas heredan `nombre` y `email`; una añade la contraseña y la otra el `id`. Está en `modelos-y-response-model`.
- **Puente.** `extends` y `super(...)`: en TypeScript el constructor de la hija está obligado a llamar a `super` antes de usar `this`; en Python nadie lo obliga, y olvidarlo da el error del ejemplo riesgoso.

### `polimorfismo`

- **Pasos.** (1) Sin polimorfismo: una función `checkout` con un `if` por cada tipo de pago. (2) Con polimorfismo: cada medio de pago es una clase con `procesar`, y `checkout` llama siempre igual; se ejecuta un bucle sobre los tres. (3) Añadir un medio nuevo es añadir una clase: `checkout` no cambia. (4) Duck typing: las clases no necesitan un padre común; basta con que tengan el método, y qué pasa si no lo tienen. (5) Python no tiene sobrecarga: la segunda definición reemplaza a la primera; el error real y las salidas (valor por defecto, `*args`). (6) En el proyecto.
- **Riesgoso y correcto.** Preguntar el tipo con `isinstance` en cadena para decidir qué hacer frente a llamar al método y dejar que cada objeto responda.
- **Materia de entrevista que sigue.** Tratar objetos de tipos distintos a través de una misma interfaz, y que cada uno responda con su implementación; el código que llama no pregunta de qué tipo es. La ventaja: se agrega un caso creando una clase, sin modificar el código que ya funciona. Dos caminos: por herencia (las clases comparten un padre y sobrescriben) o por interfaz (solo cumplen el mismo contrato; en Python basta con tener el método, duck typing, y se formaliza con `Protocol`, con enlace a `[[protocol]]`). Sobrecarga frente a sobrescritura: la sobrecarga son varios métodos con el mismo nombre y distintos parámetros en la misma clase, y se decide al compilar; la sobrescritura es de una hija y se decide al ejecutar. En Python la sobrecarga no existe: se usan valores por defecto, `*args` o `functools.singledispatch` (una frase; sin ejemplo). Dónde se ve: proveedores intercambiables, producción frente a pruebas, exportadores.
- **Proyecto.** `tests/conftest.py`: los endpoints llaman a `session.exec(...)` igual cuando la sesión habla con PostgreSQL que cuando, en las pruebas, habla con SQLite; el objeto que hay debajo responde a su manera. Está en `pytest-y-testclient`. Opus confirma en la documentación de SQLAlchemy qué objeto cambia entre una base y otra antes de nombrarlo; si no se puede decir con exactitud en dos frases, el tema va sin paso de proyecto y se anota el motivo.
- **Puente.** TypeScript tampoco tiene sobrecarga real: sus *overloads* son firmas de tipos sobre una única implementación (se confirma en el manual). El duck typing es el tipado estructural de sus interfaces, pero comprobado al ejecutar.

### `cuatro-pilares`

Tema corto de repaso. No vuelve a explicar: reúne.

- **Entender** (`design.md`, decisión 15). `definition` lleva una frase que presenta los cuatro pilares y una lista de cuatro puntos, uno por pilar, con su nombre en negrita y una sola frase: qué hace y qué pasa sin él, con las parejas de la materia de entrevista (encapsulamiento protege el estado, y sin él queda un estado imposible; abstracción esconde la complejidad, y sin ella quien usa la clase tiene que conocer sus detalles internos; herencia reutiliza código entre tipos relacionados, y sin ella se copia y se pega; polimorfismo permite tratar objetos distintos de la misma forma, y sin él aparecen cadenas de `if` por tipo). Sin nombre en inglés entre paréntesis. Los pasos no repiten esa frase palabra por palabra: enseñan las líneas del ejemplo donde se ve.
- **Pasos.** Cuatro, uno por pilar, sobre una sola pareja de clases aisladas (`Envio` y `EnvioExpress`, de `herencia`, con un dato protegido): (1) encapsulamiento, (2) abstracción, (3) herencia, (4) polimorfismo. Cada paso lleva una frase con qué problema resuelve ese pilar y qué pasa sin él, las líneas del ejemplo donde se ve y el enlace al tema del pilar. Sin paso de proyecto: cada pilar ya tiene el suyo en su tema; se anota.
- **Riesgoso y correcto.** No lleva `bad` ni `good`: son opcionales, y cada pilar ya tiene los suyos en su tema.
- **Materia de entrevista que sigue.** La frase de los cuatro: encapsulamiento protege el estado, abstracción esconde la complejidad, herencia reutiliza código entre tipos relacionados y polimorfismo permite tratar objetos distintos de la misma forma. El "sin él" de cada uno: un estado imposible; quien usa la clase tiene que conocer los detalles internos; copiar y pegar; cadenas de `if tipo == ...`. El consejo de cerrar con un ejemplo propio de al menos un pilar.
- **Puente.** Las cuatro palabras clave de TypeScript que corresponden: `private`, una `interface` o un método público, `extends`, y llamar a un método de una `interface` sin saber la clase.

### `clases-abstractas-y-protocolos`

- **Pasos.** (1) Una clase abstracta trae código común y deja un hueco que cada hija rellena: `Reporte` y `ReporteVentas`. (2) No se puede crear un objeto de una clase abstracta, ni de una hija que no rellena el hueco: el error real. (3) Un protocolo es solo el contrato: `Exportable`, y `Factura` lo cumple sin heredar de nadie. (4) Quién lo comprueba: Python no revisa la anotación al llamar; lo hace una herramienta de tipos como mypy, con enlace a `[[type-hints]]`; lo que pasa al ejecutar con un objeto que no cumple. (5) Cuál elegir. (6) Si la tienda lo hiciera: dos pasarelas de pago detrás de un contrato ` {fuera}`.
- **Riesgoso y correcto.** Una clase base "abstracta" hecha a mano, cuyo método lanza `NotImplementedError` (el fallo aparece tarde, al llamar al método) frente a `ABC` con `@abstractmethod` (aparece al crear el objeto).
- **Materia de entrevista que sigue.** Las dos definen lo que una clase debe tener; una además trae código y estado, la otra solo es un contrato. Clase abstracta: relación "es un", misma familia, comparte código o estado, no se puede instanciar. Interfaz: "puede hacer", misma capacidad, solo firmas, para clases sin relación entre sí. Una clase puede cumplir muchas interfaces, pero en Java y C# hereda de una sola clase. En Python: `ABC` con `@abstractmethod` y `typing.Protocol`. `ABC` exige heredar (tipado nominal); `Protocol` solo comprueba la forma (tipado estructural), y sirve para aceptar una clase de una librería que no puedes modificar. En Java y C# la clase tiene que declarar las interfaces que cumple (en Java, con `implements`; en C#, nombrándolas tras los dos puntos de su declaración); en Python y TypeScript, no.
- **El paso "Si la tienda lo hiciera".** Un `Protocol` `Pasarela` con `cobrar(pedido_id, monto) -> bool`, y dos clases que lo cumplen, una de ellas falsa para pruebas. La frase dice qué hace la tienda: `cobrar` es una función de `app/pagos/service.py` y la tienda no nombra ninguna pasarela.
- **Proyecto.** No tiene: la tienda no define clases abstractas ni protocolos. Se anota el motivo (convención 5).
- **Puente.** `Protocol` funciona como una `interface` de TypeScript: si el objeto tiene la forma, cumple, sin `implements`. `abstract class` es la `ABC`. La diferencia: TypeScript lo comprueba al compilar; Python, solo si pasas una herramienta de tipos.

### `composicion-vs-herencia`

- **Pasos.** (1) Con herencia: un `Notificador` y una hija por canal; pedir email y SMS a la vez obliga a otra clase por cada combinación. (2) Con composición: el notificador tiene una lista de canales y les delega. (3) Otra combinación es otra lista, no otra clase; se cuenta cuántas clases hacen falta de cada forma con tres canales. (4) La pieza se cambia mientras el programa corre, y en una prueba se pasa una falsa. (5) Cuándo sí heredar. (6) En el proyecto.
- **Riesgoso y correcto.** Una `Pila` que hereda de `list` (y expone `insert` y `sort`, que la rompen) frente a una `Pila` que tiene una lista dentro.
- **Materia de entrevista que sigue.** Herencia dice "es un"; composición dice "tiene un". Por qué se prefiere la composición: menos acoplamiento (un cambio en el padre puede romper a todos los hijos; una pieza solo depende del contrato), cambia en ejecución, es fácil de probar con una pieza falsa y evita jerarquías profundas (tres niveles ya cuestan de seguir). La explosión de subclases. Herencia solo cuando hay un "es un" real y estable. Los roles que cambian y se combinan (una persona que es empleado y cliente a la vez) se componen.
- **Proyecto.** `app/pedidos/models.py`: `Pedido` tiene `lineas: list["LineaPedido"]`. Un pedido tiene líneas; no hereda de ellas ni ellas de él. Está en `orm-y-sesiones`. La frase puede añadir que `crear_pago` recibe su sesión y sus tareas en lugar de heredarlas, con enlace a `[[inyeccion-de-dependencias]]`.
- **Puente.** Recibir un objeto en el constructor y guardarlo en un campo es "tiene un"; `extends` es "es un". Vale lo mismo en los dos lenguajes.

### `solid` (piloto)

- **Entender, corregido tras el piloto** (`design.md`, decisión 15). En `definition`, la primera frase ("SOLID son cinco principios…") no cambia. La que hoy nombra las cinco letras seguidas pasa a ser una frase corta que presenta la lista ("Cada letra es la inicial de un principio en inglés:") y, debajo, una lista de cinco puntos. El segundo párrafo ("En una entrevista suelen pedir…") no cambia. Cada punto: la letra en negrita, el nombre del principio, en español el nombre en inglés entre paréntesis y en cursiva, y una sola frase de unas 20 a 25 palabras. En inglés, sin paréntesis. Qué dice cada frase (la redacción final es de Opus; el contenido es este):
  - **S**, responsabilidad única (*Single Responsibility*): una clase tiene un solo motivo para cambiar; si la misma clase calcula, guarda y avisa, cambiar cómo se avisa obliga a tocar la clase que calcula.
  - **O**, abierto/cerrado (*Open/Closed*): un caso nuevo, como otro descuento, se añade escribiendo código nuevo, sin editar el que ya funciona.
  - **L**, sustitución de Liskov (*Liskov Substitution*): una clase hecha a partir de otra tiene que poder usarse donde se usa la original, sin sorpresas; si falla en algo que la original sí hace, rompe al código que confiaba en ella. La frase dice "hecha a partir de otra" o explica en ella misma qué es una clase hija: heredar se define en el paso 3.
  - **I**, segregación de interfaces (*Interface Segregation*): es mejor pedir varias listas pequeñas de métodos que una grande; así ninguna clase queda obligada a tener un método que no puede cumplir. La frase dice qué es un contrato o una interfaz (la lista de métodos que una clase promete tener) si usa la palabra: se define en el paso 4.
  - **D**, inversión de dependencias (*Dependency Inversion*): el código con las reglas de la aplicación depende de un contrato, no de una herramienta concreta, como el archivo donde se guarda; así la herramienta se cambia sin tocarlo.
  - Los nombres en inglés son los que ya usa `en.md` en su definición. La lista no añade materia: cada frase dice lo mismo que la primera frase de su paso, que no se toca. `interview` tampoco cambia.
- **Pasos.** Cinco, uno por letra. Cada uno lleva el nombre del principio, una frase que lo dice en palabras llanas, un bloque "mal" y un bloque "bien" (`design.md`, decisión 10), y una frase con lo que se gana. (1) S, responsabilidad única: `Factura` que calcula, guarda y envía, frente a tres clases. (2) O, abierto/cerrado: una función con un `if` por descuento frente a una clase por descuento. (3) L, sustitución de Liskov: `ArchivoSoloLectura` que hereda `escribir` y lanza un error, frente a `ArchivoLegible` y `ArchivoEditable`. (4) I, segregación de interfaces: un contrato con tres métodos que una impresora básica no puede cumplir, frente a contratos pequeños. (5) D, inversión de dependencias: un servicio que crea su repositorio dentro, frente a uno que depende de un contrato. (6) En el proyecto.
- **Lo que el tema nombra de temas que aún no existen.** `Protocol` (pasos 4 y 5): una frase que dice que es una clase que solo describe qué métodos debe tener un objeto, y que tiene su tema en la pista. Herencia (paso 3): una frase. La inyección de dependencias (paso 5): la D es el principio, y la inyección, la técnica para aplicarlo, que tiene su tema. Los enlaces quedan pendientes hasta que esos temas existan.
- **Riesgoso y correcto.** Una pareja distinta de las cinco: una clase que hace de todo ("clase dios") frente a la misma repartida; o, si repite demasiado la S, una función que recibe un tipo como texto y decide con `if` frente a recibir el objeto. Opus elige y lo anota.
- **Materia de entrevista que sigue.** Las cinco frases: S, una clase, una razón para cambiar; O, abierto para extender, cerrado para modificar, se agrega comportamiento con código nuevo; L, donde funciona la clase padre debe funcionar cualquier hija, sin sorpresas; I, mejor varias interfaces pequeñas que una gigante, nadie implementa métodos que no usa; D, la lógica de negocio depende de contratos, no de herramientas concretas. En entrevista piden nombrarlas y explicar dos o tres; las más pedidas son la S y la D. La D es el principio y la inyección de dependencias la técnica. Cerrar con un caso propio.
- **Proyecto.** La S en la tienda, con la regla del stock: `app/pedidos/service.py` decide (`comprobar_stock`), `app/main.py` responde (el manejador) y el endpoint solo llama. Un solo bloque corto, el de `comprobar_stock`, con una frase que dice dónde está cada una de las otras dos piezas. Está en `errores-y-httpexception` y `estructura-del-proyecto`. La frase dice además que en la tienda cada responsabilidad es una función o un módulo, no una clase: el principio vale igual.
- **Puente.** Los cinco principios no son de Python: se aplican igual con `class` e `interface` de TypeScript. La diferencia práctica: en TypeScript la I y la D se escriben con `interface`; en Python, con `Protocol`.

### `inyeccion-de-dependencias`

- **Pasos.** (1) Sin inyección: `ServicioDeFacturas` crea su repositorio dentro; para probarlo hace falta el repositorio real. (2) Con inyección: lo recibe en el constructor; el servicio no cambia y se ejecuta con los dos repositorios. (3) El doble de prueba: en un test se pasa `RepoEnMemoria` y se comprueba lo que guardó. (4) Tampoco hace falta una clase: una función que recibe lo que necesita como parámetro ya es inyección. (5) Un framework puede hacerlo por ti: FastAPI con `Depends`, en una frase y con enlace a `[[inyeccion-con-depends]]`; sin bloque. (6) En el proyecto.
- **Riesgoso y correcto.** Un valor por defecto que crea la dependencia en la firma (`def __init__(self, repo=RepoEnArchivo())`, que se crea una sola vez y se comparte; enlace a `[[default-mutable]]`) frente a `repo` obligatorio, o `None` y crearlo dentro.
- **Materia de entrevista que sigue.** Es entregarle a una clase los objetos que necesita en lugar de que los cree ella. Reduce el acoplamiento, permite cambiar implementaciones sin tocar la clase y facilita las pruebas, porque se pueden pasar dobles de prueba. Inyección por constructor. En Python puro se hace a mano: se pasa el objeto al constructor. En FastAPI el equivalente es `Depends`. Su relación con la inversión de dependencias: la D es el principio; esto, la técnica, con enlace a `[[inversion-de-dependencias]]`.
- **Proyecto.** `app/clientes/service.py`: `guardar_cliente(session, datos)` recibe la sesión como parámetro, no la crea. Quien se la da es FastAPI, que la saca de `get_session`; en las pruebas, `tests/conftest.py` le da otra. Un bloque con la firma y las líneas que usan la sesión. Está en `orm-y-sesiones`; el cambio de sesión, en `pytest-y-testclient`.
- **Puente.** En TypeScript es pasar la dependencia por el constructor: `constructor(private repo: RepoFacturas)`. Algunos frameworks traen un contenedor que crea y entrega las instancias; en Python puro no hay contenedor, y FastAPI tiene `Depends`.

### `acoplamiento-y-cohesion`

- **Pasos.** (1) Cohesión: qué tan relacionado está lo que hay dentro de una clase; `Utilidades` con seis temas frente a `Carrito`, donde todo gira alrededor del carrito. (2) Acoplamiento: cuánto sabe una clase de las demás; una clase que lee los atributos internos de otra, y qué se rompe al cambiarlos. (3) Bajarlo: depender de un método público o de un contrato, no de los datos internos. (4) Qué herramienta mejora qué, como lista con enlaces: responsabilidad única sube la cohesión; contratos, inversión de dependencias, composición, inyección y encapsulamiento bajan el acoplamiento. (5) En el proyecto.
- **Riesgoso y correcto.** Una función de negocio que importa el framework web y lanza un error HTTP (queda atada a él) frente a la que lanza un error propio.
- **Materia de entrevista que sigue.** Acoplamiento es cuánto depende un módulo de otros: si cambiar A obliga a cambiar B, C y D, están muy acoplados; se busca bajo. Cohesión es qué tan enfocado está en una sola tarea; se busca alta. Bajo acoplamiento para poder cambiar una parte sin romper las demás; alta cohesión para que cada clase sea fácil de entender y de probar. La meta de casi todo lo anterior cabe en esa frase. La lista de herramientas del paso 4.
- **Proyecto.** `app/pedidos/service.py`: `comprobar_stock` lanza `StockInsuficiente` y no importa nada de FastAPI; quien sabe de HTTP es el manejador de `app/main.py`. Un bloque con los `import` y la función, y una frase sobre las carpetas: `pedidos/`, `clientes/`, `productos/` y `pagos/` reúnen cada una lo de su asunto. Está en `errores-y-httpexception` y `estructura-del-proyecto`. `bad` y `good` son la variante de este mismo código: la función con `HTTPException` dentro frente a la publicada.
- **Puente.** Es lo mismo en TypeScript: un módulo que importa medio proyecto está acoplado; un archivo `utils.ts` que crece sin tema tiene baja cohesión.

### `inmutabilidad-por-diseno`

- **Pasos.** (1) Un objeto mutable compartido cambia para todos los que lo tienen: dos nombres para una misma `Direccion` hecha con una clase normal; una frase recuerda la idea y enlaza `[[mutabilidad]]`, sin volver a explicar alias ni copias. (2) Congelarla: `@dataclass(frozen=True)`, y el error real al asignar. (3) Para "cambiarla" se crea otra: `dataclasses.replace`. (4) Lo que se gana: se puede compartir sin miedo, comparar por valor y usar como clave de un diccionario. (5) El límite: congelar no congela lo de dentro; una lista dentro sigue siendo mutable. (6) En el proyecto.
- **Riesgoso y correcto.** Una función que recibe un objeto mutable y lo modifica sin avisar (quien la llama ve su dato cambiado) frente a devolver uno nuevo.
- **Materia de entrevista que sigue.** Un objeto inmutable no cambia tras crearse: para "cambiarlo" se crea otro. Es seguro para compartir, más fácil de razonar y no genera efectos secundarios. Con los mutables hay que cuidar las referencias compartidas. `@dataclass(frozen=True)`. Los demás puntos del tema 12 del original no se explican aquí, se enlazan: qué tipos de Python son mutables o inmutables, `b = a` frente a `b = a.copy()` (`[[mutabilidad]]`, `[[copia-superficial-y-profunda]]`) y el argumento por defecto mutable (`[[default-mutable]]`), que es "el caso típico en Python" de la respuesta de entrevista y se nombra con su enlace.
- **Proyecto.** `app/pedidos/models.py`: `LineaPedido.precio_unitario`. El precio se copia del producto al crear el pedido, para que un cambio posterior del precio no altere un pedido ya hecho: una decisión de diseño de dato que no debe cambiar. La frase dice con honestidad que la tabla no lo impide; es la tienda la que no lo modifica. Está en `orm-y-sesiones`. Si al escribirlo Opus ve que no ilustra la idea sin forzarla, el tema va sin paso de proyecto y se anota `[por ratificar]`.
- **Puente.** `readonly` y `as const` en TypeScript; copiar con `{...obj, campo: nuevo}` es el `replace`. Igual que allí, `readonly` no congela lo que hay dentro de un arreglo.

### `strategy-y-factory`

- **Entender** (`design.md`, decisión 15). `definition` dice, tras la frase de qué es un patrón, una frase por patrón, seguidas y dentro de la extensión normal: Strategy, qué problema resuelve (varias formas de hacer lo mismo, y elegir cuál mientras el programa corre) y cómo (cada forma es una pieza intercambiable que se le entrega a quien la usa); Factory, lo mismo (quien usa un objeto no debería decidir qué clase concreta crear; esa decisión vive en un solo lugar). Sin lista.
- **Pasos.** (1) El problema: varias formas de calcular el envío dentro de un `if`. (2) Strategy: cada forma es una clase con `costo`, y el `Carrito` recibe la que toca y le delega; se ejecuta con las tres. (3) En Python una estrategia puede ser una función: se pasa la función en lugar del objeto; enlace a `[[closure]]`. (4) Factory: una función `crear_exportador(formato)` decide qué clase crear; quien la usa no nombra ninguna clase concreta. (5) Un formato que no existe: el error real. (6) En el proyecto.
- **Riesgoso y correcto.** El código que usa un exportador y decide con `if` qué clase crear en cada sitio donde lo necesita, frente a pedirlo a la fábrica.
- **Materia de entrevista que sigue.** Un patrón es una solución con nombre para un problema que se repite; en entrevista se cuenta el problema antes que el patrón. Strategy: hay varias formas de hacer lo mismo y se quiere elegir cuál mientras el programa corre; cada algoritmo es un objeto intercambiable, la estrategia se inyecta y la clase delega; agregar una forma nueva no toca a quien la usa. Factory: el código que usa un objeto no debería saber qué clase concreta crear ni cómo armarla; la decisión vive en un solo lugar.
- **Proyecto.** `app/pedidos/service.py`: `crear_descuento(10)` es una fábrica que devuelve una función, y `calcular_total` usa `diez_por_ciento` sin saber cómo se calcula el descuento. Un bloque con las dos. Está en `closures-y-lambdas` y `proyecto-total-del-pedido`. La frase dice que la tienda tiene una sola regla de descuento (regla 1): no hay varias estrategias entre las que elegir, pero la pieza ya está separada.
- **Puente.** Una estrategia es un objeto que cumple una `interface`, o directamente una función que se pasa como argumento; una fábrica, una función que devuelve una de varias clases que cumplen la misma `interface`.

### `observer-y-singleton`

- **Entender** (`design.md`, decisión 15). `definition` dice una frase por patrón, seguidas y dentro de la extensión normal: Observer, qué problema resuelve (cuando algo ocurre, varios interesados deben enterarse) y cómo (quien avisa no los conoce: ellos se apuntan); Singleton, lo mismo (algo de lo que debe existir una sola instancia en toda la aplicación, como la configuración), y que se usa poco. Sin lista.
- **Pasos.** (1) Observer, el problema: al ocurrir algo, quien lo hace llama uno por uno a todos los interesados y tiene que conocerlos. (2) Un `Evento` con `suscribir` y `publicar`: quien publica no sabe quién escucha; se ejecuta con dos funciones suscritas. (3) Añadir un interesado no toca a quien publica; y publicar sin nadie suscrito no falla. (4) Singleton: una sola instancia, con `__new__`; `a is b`. (5) Por qué usarlo poco: es estado global; y en Python un módulo ya da una sola instancia. (6) Si la tienda lo hiciera: avisar a varios interesados cuando un pedido se paga ` {fuera}`. (7) En el proyecto.
- **Riesgoso y correcto.** Una función que usa por dentro la instancia única (la dependencia queda escondida y en una prueba no se puede cambiar) frente a recibirla como parámetro; enlace a `[[inyeccion-de-dependencias]]`.
- **Materia de entrevista que sigue.** Observer: cuando algo ocurre, varios interesados deben enterarse, y quien lo emite no debería conocerlos. Singleton: debe existir una sola instancia de algo en toda la aplicación, como la configuración o un grupo de conexiones. Lo que quiere oír un entrevistador con experiencia: Singleton es estado global disfrazado, dificulta las pruebas y esconde dependencias; se usa poco; en Python un módulo ya se comporta como singleton; se prefiere una instancia única que se entrega desde fuera. Contar uno que se haya usado de verdad, con el problema antes que el patrón.
- **El paso "Si la tienda lo hiciera".** Un `Evento` `pedido_pagado` con dos funciones suscritas. La frase dice qué hace la tienda: `crear_pago` encola directamente `enviar_confirmacion` con `tareas.add_task(...)`, porque solo hay un interesado.
- **Proyecto.** `app/core/config.py`: `settings = Settings()` se escribe en el módulo y los demás archivos importan ese objeto; el módulo se ejecuta una sola vez, así que todos reciben el mismo. Está en `estructura-del-proyecto`. Opus confirma en la documentación de Python que un módulo se ejecuta solo la primera vez que se importa, y lo demuestra, si cabe, con el ejemplo de varios archivos que admite `python-blocks.py`. Un bloque que crea `Settings()` no se ejecuta sin un bloque `# .env` antes (`decisiones.md`, 2.6): Opus mira cómo lo resuelve `estructura-del-proyecto` y hace lo mismo, o muestra la línea sin ejecutarla.
- **Puente.** `addEventListener` es Observer: el botón no sabe qué hace cada función que escucha. Un objeto exportado desde un módulo de TypeScript es, como en Python, una instancia única para todo el que lo importa.

## 5. Entradas de proyecto

Todo el código es el publicado de la tienda (`openspec/proyecto-tienda.md`), sin cambios. Cada parte enlaza el tema de POO donde se estudia la idea y, si procede, el tema de Python donde se publicó ese código. Máximo seis partes de 25 líneas.

### `proyecto-las-clases-de-la-tienda`

- **Qué muestra.** Las clases que la tienda ya tiene y para qué usa cada una: no hay clases "de negocio", y aun así hay objetos por todas partes.
- **`covers`.** `clases-y-objetos`, `atributos-y-metodos-de-clase`, `encapsulamiento-y-abstraccion`, `herencia`, `polimorfismo`.
- **Partes.** (1) `app/productos/models.py`: `Producto`, una clase que además es una tabla; crear un objeto con sus datos (`clases-y-objetos`). (2) `app/clientes/schemas.py`: `ClienteBase` y sus dos hijas (`herencia`). (3) `app/pedidos/service.py`: `StockInsuficiente`, una clase propia con su `__init__`, que hereda de `Exception` (`clases-y-objetos`, `herencia`). (4) `app/core/config.py`: `Settings`, con `model_config` como atributo de la clase y los campos como datos de cada objeto (`atributos-y-metodos-de-clase`). (5) `app/pagos/router.py`: las líneas de `crear_pago` que llaman a `cobrar` y crean el `Pago`: el endpoint usa una pieza sin ver su interior (`encapsulamiento-y-abstraccion`), y `session.add` acepta un `Pago` igual que aceptó un `Cliente` (`polimorfismo`).
- **Notas.** `context` dice desde el principio que las reglas de la tienda son funciones. Si la parte 5 no sostiene el enlace a `polimorfismo` sin forzarlo, Opus lo lleva a la parte 3 (un `except Exception` atraparía también `StockInsuficiente`) y lo anota.

### `proyecto-la-regla-del-stock`

- **Qué muestra.** Una regla de negocio completa, de la petición a la respuesta, y qué pieza sabe qué.
- **`covers`.** `solid`, `inyeccion-de-dependencias`, `acoplamiento-y-cohesion`, `composicion-vs-herencia`.
- **Partes.** (1) `app/pedidos/schemas.py`: `PedidoCrear` tiene una lista de `LineaCrear` (`composicion-vs-herencia`). (2) `app/pedidos/router.py`: `crear_pedido` recibe la sesión y el cliente, y llama a `comprobar_stock` por cada línea (`inyeccion-de-dependencias`). (3) `app/pedidos/service.py`: `StockInsuficiente` y `comprobar_stock`, sin nada de HTTP (`acoplamiento-y-cohesion`). (4) `app/main.py`: el manejador que convierte el error en el 409 (`solid`: cada pieza, una razón para cambiar). (5) Qué habría que tocar para añadir otra regla: una clase de error y un manejador nuevos, sin cambiar los que ya hay (`solid`: abierto/cerrado). El bloque es `EmailYaRegistrado` y `guardar_cliente`, de `orm-y-sesiones`, y la nota dice en prosa lo que hace su manejador: el manejador con `{"detail": …}` no está publicado en `content/` (solo en formato Problem Details, en `proyecto-api-completa`), así que no se muestra (`design.md`, decisión 18).
- **Notas.** El manejador que se muestra es el que responde `{"detail": …}`, el de `errores-y-httpexception`; una frase dice que desde `proyecto-api-completa` el cuerpo sale en formato Problem Details, con su enlace. El código de `crear_pedido` es el de `proyecto-crear-pedido` con las líneas de `comprobar_stock` de `estructura-del-proyecto`.

## 6. Ejercicios

Se escriben después del tema y contra su texto (guía, sección "Los ejercicios"). Cada tema lleva los grupos de su fila. "Del original" quiere decir: el mismo caso y la misma respuesta, con el enunciado ajustado a los nombres que el tema presenta. Los "nuevos" los escribe Opus; su respuesta sale de ejecutar el código o de una frase del tema.

| Tema | Ejercicios |
|---|---|
| `clases-y-objetos` | Nuevos: un "¿Qué imprime este código?" (dos objetos, se cambia uno) y una pregunta rápida sobre `self` o `__init__` |
| `atributos-y-metodos-de-clase` | Nuevos: un "¿Qué imprime?" (asignar el atributo de clase desde un objeto) y una clasificación de tres casos en método de instancia, de clase o estático |
| `encapsulamiento-y-abstraccion` | Del test final, pregunta 11 (el guion bajo de `self._saldo`, con el nombre que use el tema). Nuevo: una clasificación de cuatro casos en encapsulamiento o abstracción |
| `herencia` | Nuevos: un "¿Qué imprime?" con `super()` y una pregunta sobre qué atrapa un `except` con la clase padre |
| `polimorfismo` | Del test final, preguntas 1 (sobrescritura) y 2 (dos métodos con el mismo nombre) |
| `cuatro-pilares` | Del cuestionario "¿Qué pilar es?": sus siete casos, como clasificación en cuatro categorías. El séptimo nombra `HttpClient`: se replantea con un cliente HTTP de Python que la pista Python ya presenta |
| `clases-abstractas-y-protocolos` | Del cuestionario "¿Cuál usarías?": sus cinco casos, como clasificación en dos categorías. Del test final, pregunta 7 (`ABC` frente a `Protocol`) |
| `composicion-vs-herencia` | Del cuestionario "¿Es un o tiene un?": sus seis casos, como clasificación, con estas parejas en lugar de las del original (que usa `Pedido`, clase de la tienda, y clases que la pista no presenta): un carro y su motor (tiene un); `EnvioExpress` y `Envio` (es un); un carrito y su dirección de envío (tiene un); `ServicioDeFacturas` y su repositorio (tiene un); una pila construida sobre una lista (tiene un); empleado y persona, donde una persona puede ser empleado y cliente a la vez (tiene un). Del test final, pregunta 8: el tema dice en una frase qué es el acoplamiento, que la opción correcta nombra |
| `solid` | Del test final, preguntas 3 (la letra D) y 4 (Liskov). Nuevo: una clasificación de cinco casos, uno por letra |
| `inyeccion-de-dependencias` | Del test final, pregunta 12. Nuevo: un veredicto sobre una clase que crea su dependencia dentro |
| `acoplamiento-y-cohesion` | Del test final, pregunta 10. Nuevo: una clasificación de cuatro casos en problema de acoplamiento o de cohesión |
| `inmutabilidad-por-diseno` | Nuevos: un "¿Qué imprime?" (asignar a un campo congelado) y una pregunta sobre la lista dentro de un objeto congelado |
| `strategy-y-factory` | Del test final, pregunta 5 (Strategy), sin la opción "Singleton", que es del tema siguiente: Opus la cambia por otra que el tema presente. Nuevo: una clasificación de cuatro casos en Strategy o Factory |
| `observer-y-singleton` | Del test final, pregunta 9, replanteada con `addEventListener` en lugar del `Subject` de RxJS (`design.md`, decisión 7) y sin las opciones "Factory" y "Strategy", que son del tema anterior: Opus las cambia por otras que el tema presente. Nuevo: una pregunta sobre por qué se usa poco el Singleton |

- **La pregunta 6 del test final** (`def agregar(item, lista=[])`) no entra en la pista: su materia vive en `funciones-y-parametros`.
- **Opciones y categorías.** En una clasificación, el texto de cada caso no nombra nada que el tema no presente (pregunta 14 de la lista de comprobación).
- **Opciones incorrectas** (`design.md`, decisión 17). Una opción incorrecta que nombra una idea con tema propio en la pista y que el tema del ejercicio no presenta se cambia por otra que el tema sí presenta, con la misma respuesta correcta en la misma posición. El vocabulario de `clases-y-objetos` (clase, objeto, método, atributo, constructor) se da por sabido en toda la pista. Ningún caso ni opción usa el nombre de una clase de la tienda para algo que la tienda no tiene.
- **Marca.** Ajustar un enunciado, un caso o una opción a esta sección, con la misma pregunta y la misma respuesta, se anota en `decisiones.md` sin `[por ratificar]`.
- Las entradas de proyecto no llevan ejercicios.

## 7. Piloto y reparto por sesiones

| Sesión de Opus | Piezas |
|---|---|
| 1. Marca, entorno y piloto | El color de la marca; los grupos en `tracks.yaml`; `clases-y-objetos` y `solid`, en los dos idiomas; parada del piloto |
| 1B. Corrección del piloto | La lista de cinco puntos en `definition` de `solid`, en los dos idiomas; lectura corta del usuario (`design.md`, decisión 15) |
| 2. Clases y pilares | `atributos-y-metodos-de-clase`, `encapsulamiento-y-abstraccion`, `herencia`, `polimorfismo`, `cuatro-pilares` y `proyecto-las-clases-de-la-tienda` |
| 3. Diseño de clases | `clases-abstractas-y-protocolos`, `composicion-vs-herencia`, `inyeccion-de-dependencias`, `acoplamiento-y-cohesion`, `inmutabilidad-por-diseno` y `proyecto-la-regla-del-stock` |
| 4. Patrones, enlaces y cierre | `strategy-y-factory`, `observer-y-singleton`, los enlaces desde la pista Python, los enlaces pendientes, la comprobación de la pista entera y la versión |

Los enlaces a temas que aún no existen se dejan pendientes y se listan en `decisiones.md`; cada sesión añade los que ya puede, y la última comprueba que la lista quedó vacía.
