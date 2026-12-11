---
title: Los cuatro pilares de la POO
short: Los cuatro pilares
summary: Encapsulamiento, abstracción, herencia y polimorfismo, juntos en un solo ejemplo, con el problema que resuelve cada uno.
concepts:
  pilares-de-la-poo:
    name: pilares de la POO
    aliases:
      - pillars of OOP
      - cuatro pilares
      - four pillars
exercises:
  - type: classify
    prompt: ¿Qué pilar es?
    categories:
      - Encapsulamiento
      - Abstracción
      - Herencia
      - Polimorfismo
    items:
      - text: El saldo de una cuenta es de uso interno, y solo cambia con un método que deposita y otro que retira.
        category: Encapsulamiento
        why: 'Proteges el estado detrás de métodos que validan: nadie deja la cuenta en un saldo imposible.'
      - text: Llamas a una función que envía un correo sin saber cómo se conecta al servidor de correo ni cómo reintenta.
        category: Abstracción
        why: 'Ves el qué, enviar el correo, y se te esconde el cómo.'
      - text: Una clase de usuario administrador toma todo lo de la clase de usuario y le agrega permisos.
        category: Herencia
        why: 'Una clase toma lo de otra y le añade lo suyo, con una relación «es un»: un administrador es un usuario.'
      - text: Recorres una lista de figuras y le pides el área a cada una; cada figura la calcula a su manera.
        category: Polimorfismo
        why: 'La misma llamada para todas, y cada objeto responde con su versión según su clase.'
      - text: Un setter rechaza una edad negativa antes de guardarla.
        category: Encapsulamiento
        why: 'El objeto defiende sus propias reglas: el dato solo cambia por un método que las hace cumplir.'
      - text: Cambias el pago con tarjeta por el pago con puntos, y el checkout sigue funcionando sin tocarlo.
        category: Polimorfismo
        why: 'El checkout llama al mismo método en los dos objetos, y cada uno cobra a su manera.'
      - text: '`httpx` te da un método, `get`, para pedir una página, y se encarga él de la conexión.'
        category: Abstracción
        why: 'Una forma sencilla de usar algo complejo: llamas a `get` y no necesitas saber cómo se abre y se cierra la conexión.'
---

## definition

La programación orientada a objetos se apoya en cuatro ideas, que se llaman sus cuatro **pilares**. Cada una resuelve un problema distinto:

- **Encapsulamiento**: protege los datos de un objeto dejando que solo cambien por sus métodos; sin él, cualquiera deja el objeto en un estado imposible, como un envío con un peso negativo.
- **Abstracción**: muestra qué hace un objeto y esconde cómo lo hace; sin ella, quien usa la clase tiene que conocer sus detalles internos, como la fórmula con la que se calcula el costo de un envío.
- **Herencia**: deja que una clase tome lo que tiene otra y cambie solo lo distinto; sin ella, se copia y se pega el mismo código en clases parecidas, como un envío exprés que repite todo el envío normal.
- **Polimorfismo**: deja tratar objetos de clases distintas de la misma forma, porque cada uno responde a la misma llamada a su manera; sin él, aparecen cadenas de `if` que preguntan de qué tipo es cada objeto.

Este tema no vuelve a explicar cada pilar: los reúne en un solo ejemplo, y cada uno tiene su propio tema.

## analogy

En la ventanilla de una empresa de envíos no escribes tú el peso del paquete en el sistema: lo pesa el empleado (encapsulamiento). Te dice cuánto cuesta sin explicarte la tarifa (abstracción). El servicio exprés es el mismo servicio con una entrega más rápida (herencia), y el empleado hace siempre lo mismo, calcular el costo, sea el envío normal o exprés (polimorfismo).

## problem

Un programa sin estas cuatro ideas acumula sus cuatro problemas a la vez: datos que cualquier línea puede cambiar, fórmulas repetidas en cada sitio que las usa, clases copiadas y pegadas, y `if` que preguntan el tipo por todo el código. Cada pilar evita uno de ellos, y en una clase bien diseñada suelen aparecer juntos.

## code:example

### Paso 1. Encapsulamiento: el peso nace válido y nadie lo cambia desde fuera

```python
class Envio:
    def __init__(self, destino, peso_kg):
        if peso_kg <= 0:                        # el peso nace válido
            raise ValueError("el peso tiene que ser mayor que cero")
        self.destino = destino
        self._peso_kg = peso_kg                 # guion bajo: de uso interno

    @property
    def peso_kg(self):                          # se lee, pero no se asigna
        return self._peso_kg

    def costo(self):
        return 8000 + 2000 * self._peso_kg      # la fórmula queda dentro
```

```python
envio = Envio("Cali", 2)
print(envio.peso_kg)
# 2
envio.peso_kg = -5                              # la propiedad no tiene setter
# AttributeError: property 'peso_kg' of 'Envio' object has no setter
```

El encapsulamiento está en tres líneas: `__init__` rechaza un peso que no sea mayor que cero, el peso se guarda con guion bajo y desde fuera se lee con una propiedad sin setter, el método que permitiría asignarle otro valor. Sin eso, cualquier línea del programa podría poner un peso de -5, y el costo saldría negativo. Se explica en [[encapsulamiento-y-abstraccion]].

### Paso 2. Abstracción: quien pide el costo no ve la fórmula

```python
print(envio.costo())                            # pide el qué, no el cómo
# 12000
```

Quien necesita el costo llama a `costo()` y recibe un número: no sabe que hay una tarifa base y un tanto por kilo. Si la tarifa cambia, cambia dentro de `costo`, y quien lo llama no se entera. Sin abstracción, cada parte del programa que necesite el costo tendría que conocer la fórmula y repetirla. Es lo que hace también `httpx`, el cliente HTTP que usa la pista Python: le pides una página con su método `get` y él se encarga de la conexión. Se explica en [[encapsulamiento-y-abstraccion]].

### Paso 3. Herencia: el envío exprés reutiliza todo y cambia solo el costo

```python
class EnvioExpress(Envio):                      # es un Envio
    def costo(self):                            # cambia solo lo que es distinto
        return 2 * super().costo()              # con la fórmula del padre

rapido = EnvioExpress("Cali", 2)
print(rapido.peso_kg, rapido.costo())
# 2 24000
```

`EnvioExpress` toma de `Envio` la comprobación del peso, la propiedad y la fórmula, sin copiarlas, y con `super()` usa el costo del padre para calcular el suyo. Sin herencia, el envío exprés copiaría la clase entera, y un cambio en la regla del peso habría que hacerlo dos veces. Se explica en [[herencia]].

### Paso 4. Polimorfismo: la misma llamada para los dos envíos

```python
for envio in [Envio("Cali", 2), EnvioExpress("Cali", 2)]:
    print(type(envio).__name__, envio.costo())  # no pregunta de qué clase es
# Envio 12000
# EnvioExpress 24000
```

El bucle llama a `costo()` sin preguntar de qué clase es cada envío, y cada uno responde con su versión; `type(envio).__name__` es el nombre de su clase. Sin polimorfismo, habría un `if` que pregunta el tipo para decidir qué fórmula usar, y otro más con cada tipo de envío nuevo. Se explica en [[polimorfismo]]. Este tema no tiene paso de proyecto: cada pilar muestra, en su propio tema, dónde lo usa la tienda.

## bridge:typescript

En TypeScript, cada pilar tiene su palabra: `private` para el encapsulamiento, que el compilador comprueba; una `interface`, o los métodos públicos de una clase, para la abstracción, porque son lo único que se usa desde fuera; `extends` para la herencia; y, para el polimorfismo, llamar a un método de una `interface` sin saber qué clase hay detrás. La diferencia que más confunde está en el primero: en Python no hay `private`, y el encapsulamiento se hace con la convención del guion bajo y con propiedades.

## interview

Encapsulamiento protege el estado, abstracción esconde la complejidad, herencia reutiliza código entre tipos relacionados y polimorfismo permite tratar objetos distintos de la misma forma. Sin encapsulamiento, cualquiera deja un objeto en un estado imposible; sin abstracción, quien usa una clase tiene que conocer sus detalles internos; sin herencia, se copia y se pega el mismo código; y sin polimorfismo aparecen cadenas de `if` que preguntan el tipo. Y lo cierro con un ejemplo de mi trabajo de al menos uno de los cuatro, como un envío cuyo peso se valida al crearlo y no se puede cambiar desde fuera.

## myths

- **"Encapsulamiento y abstracción son lo mismo, porque los dos esconden algo."** Esconden cosas distintas. En el ejemplo, el encapsulamiento esconde el peso, `_peso_kg`, para que nadie lo deje en negativo; la abstracción esconde la fórmula del costo, para que pedirlo sea sencillo.
- **"Sin herencia no hay polimorfismo."** En el ejemplo, el polimorfismo llega por herencia, porque `EnvioExpress` sobrescribe `costo`. Pero en Python basta con que dos clases tengan el mismo método, aunque no compartan un padre: es el duck typing ([[polimorfismo]]).
- **"La herencia sirve para aprovechar cualquier código que ya exista."** Solo cuando la relación es «es un», y lo es siempre: un envío exprés es un envío. Si la clase solo quiere usar lo que hace otra, guarda un objeto de esa clase dentro, que es la composición, y se explica más adelante en la pista ([[composicion-vs-herencia]]).
