---
title: Dependency injection
summary: A class does not create what it needs; it receives it from outside. So you swap a piece without touching it and test it with a double.
concepts:
  doble-de-prueba:
    name: test double
    aliases:
      - doble de prueba
      - fake
      - objeto falso
exercises:
  - type: verdict
    prompt: '`ServicioDeFacturas` creates a `RepoEnArchivo()` inside its `__init__`. Is each statement correct or does it have an error?'
    items:
      - statement: To test `facturar` without writing to `facturas.txt`, it is enough to pass it a `RepoEnMemoria` when creating it.
        ok: false
        why: 'Its `__init__` does not receive any repository: the service always creates its own, and with it writes to the file. To be able to pass it another one, it has to receive it as a parameter.'
      - statement: Changing the file for another way of saving the invoices forces you to edit `ServicioDeFacturas`.
        ok: true
        why: 'Correct: the name of the tool is written inside the service. If it received it, it would be enough to pass it another one when creating it.'
      - statement: The service is more coupled to `RepoEnArchivo` than if it received the repository.
        ok: true
        why: 'Correct: it depends on that concrete class, and changing it forces you to change the service. Receiving it, it only needs whatever it is given to have `guardar`.'
      - statement: With `repo=RepoEnArchivo()` as the default value in `__init__`, each service creates its own repository.
        ok: false
        why: 'The default value is created only once, when Python reads the definition, and all the services created without a repository share that same object.'
  - type: choice
    prompt: Quick question
    items:
      - q: What is the biggest practical benefit of dependency injection?
        options:
          - The code runs faster
          - Being able to replace dependencies, for example in tests, without touching the class
          - It saves writing imports
        answer: 1
        why: 'The class stops being tied to a concrete tool: whoever creates it decides what to pass it, the real repository in production or a double in a test, and the class does not change a single line.'
---

## definition

**Dependency injection** is handing a class, from outside, the objects it needs to work, instead of the class creating them. A service that saves invoices, for example, receives when it is created the repository where to save them: in production, one that writes to a file; in a test, one that saves to a list.

It is the technique used to apply the [[inversion-de-dependencias]], the D of [[solid]]: the principle says that the rules depend on a contract, and injection is the way to pass them the object that fulfills it.

## analogy

A chef (the class) does not grow the tomatoes or make the knives (the dependencies): the restaurant (whoever creates the class) hands them over, and the chef cooks. If tomorrow the tomato supplier changes (another implementation), the recipe (the class code) stays the same. And in a cooking contest they can give the chef prop tomatoes for the photo (a test double), without changing how the chef cooks.

## problem

A class that creates what it needs inside is tied to it: if `ServicioDeFacturas` creates its own file repository, every test writes to the real file, and saving the invoices another way forces you to edit the service. The same happens with a database, an email or a payment gateway created inside: testing the class requires having them running.

## code:example

### Step 1. Without injection: the service creates its repository inside

A **repository** is the class in charge of saving the data, as in the step on the S of [[solid]]. This one saves the total of each invoice in a file:

```python
class RepoEnArchivo:                          # saves each total in a file
    def guardar(self, total):
        with open("facturas.txt", "a") as archivo:
            archivo.write(f"{total}\n")
        print("saved in facturas.txt:", total)

class ServicioDeFacturas:
    def __init__(self):
        self.repo = RepoEnArchivo()           # creates it inside: always the file

    def facturar(self, montos):
        self.repo.guardar(sum(montos))

ServicioDeFacturas().facturar([38000, 25000])
# saved in facturas.txt: 63000
```

The service works, but there is no way to ask it to save somewhere else: every time it is created, it creates its `RepoEnArchivo`. To test `facturar` you need the real file, and every test leaves one more line in it.

### Step 2. With injection: the service receives the repository in its constructor

Now `ServicioDeFacturas` receives the repository as a parameter of `__init__` and stores it: this is called **constructor injection**. Any object with a `guardar` method works for it, like this one, which saves to a list:

```python
class RepoEnMemoria:                          # saves to a list: touches no files
    def __init__(self):
        self.totales = []

    def guardar(self, total):
        self.totales.append(total)

class ServicioDeFacturas:
    def __init__(self, repo):
        self.repo = repo                      # receives it: does not know which one

    def facturar(self, montos):
        self.repo.guardar(sum(montos))
```

The same service, without changing a line, with each of the two:

```python
ServicioDeFacturas(RepoEnArchivo()).facturar([38000, 25000])   # in production
# saved in facturas.txt: 63000
en_memoria = RepoEnMemoria()
ServicioDeFacturas(en_memoria).facturar([38000, 25000])       # another piece
print(en_memoria.totales)
# [63000]
```

Whoever creates the service decides which repository to give it. The service is no longer tied to a concrete tool: it depends less on other classes, which is lowering the [[acoplamiento]], the dependency between classes that is explained, with its example, in a later topic of the track.

### Step 3. The test double: in a test you pass one that touches nothing

A **test double** is an object that takes the place of the real one in a test: it has the same methods, but it does not write to files or talk to a database. `RepoEnMemoria` is one: it works for real, but in a way that is not good for production, because it saves to a list that is lost when the program ends. A double like this is called a **fake**.

```python
def test_facturar_guarda_el_total():
    repo = RepoEnMemoria()                    # the test double
    ServicioDeFacturas(repo).facturar([38000, 25000])
    assert repo.totales == [63000]            # checks what it saved, opening no files

test_facturar_guarda_el_total()               # pytest would call it for you
print("the test passed")
# the test passed
```

`assert` checks that the condition holds, and if it does not, the test fails ([[pytest-y-testclient]]). The test leaves nothing in `facturas.txt` and checks exactly what the service tried to save.

### Step 4. You do not need a class: a function that receives what it needs

Injection is not only for classes. A function that receives as a parameter what it needs, instead of creating it inside, uses it too:

```python
def facturar(repo, montos):                   # receives the repository as a parameter
    repo.guardar(sum(montos))

en_memoria = RepoEnMemoria()
facturar(en_memoria, [120000])
print(en_memoria.totales)
# [120000]
```

In plain Python it is done this way, by hand: whoever calls passes the object. This is how the store is built, with functions (step 6).

### Step 5. A framework can hand over the dependencies for you: `Depends` in FastAPI

In a FastAPI endpoint it is not you who calls the function, but FastAPI, so it is not you who passes it the dependencies either: you declare with `Depends` what the endpoint needs, and FastAPI creates it and hands it over on each request. It is the same idea with the delivery automated, and it is explained with its example in the Python track ([[inyeccion-con-depends]]).

### Step 6. In the project: `guardar_cliente` receives the session, it does not create it

```python
# app/clientes/service.py
def guardar_cliente(session: Session, datos: ClienteCrear) -> Cliente:
    if buscar_por_email(session, datos.email) is not None:
        raise EmailYaRegistrado()           # app/main.py turns it into a 409
    cliente = Cliente(nombre=datos.nombre, email=datos.email,
                      password_hash=crear_hash(datos.password))   # never the password
    session.add(cliente)                    # 1. notes it down in the session
    session.commit()                        # 2. saves it: the database gives it an id
    session.refresh(cliente)                # 3. reads it again, now with its id
    return cliente
```

`guardar_cliente` saves a new customer with the **session**, the object that talks to the database ([[orm-y-sesiones]]), and it does not create it: it receives it as the first parameter, like `facturar` received its repository. It is called by `crear_cliente`, the endpoint of `POST /v1/clientes`, which in turn receives the session from FastAPI: FastAPI gets it from `get_session` on each request. In the tests, `tests/conftest.py` replaces `get_session` with a function that gives a session with an in-memory database ([[pytest-y-testclient]]), and `guardar_cliente` does not change a single line.

## bad

```python
class RepoEnArchivo:
    def guardar(self, total):
        with open("facturas.txt", "a") as archivo:
            archivo.write(f"{total}\n")

class ServicioDeFacturas:
    def __init__(self, repo=RepoEnArchivo()):    # created only once
        self.repo = repo

servicio_ana = ServicioDeFacturas()
servicio_luis = ServicioDeFacturas()
print(servicio_ana.repo is servicio_luis.repo)   # the same repository?
# True
```

The default value is created only once, when Python reads the definition of `__init__`, and all the services created without a repository share that same object ([[default-mutable]]). It also hides the dependency: a test that forgets to pass its double writes to the real file, with no error to warn about it.

## good

```python
class RepoEnArchivo:
    def guardar(self, total):
        with open("facturas.txt", "a") as archivo:
            archivo.write(f"{total}\n")

class ServicioDeFacturas:
    def __init__(self, repo):                    # required: whoever creates it chooses
        self.repo = repo

servicio_ana = ServicioDeFacturas(RepoEnArchivo())
servicio_luis = ServicioDeFacturas(RepoEnArchivo())
print(servicio_ana.repo is servicio_luis.repo)
# False
```

`repo` is required: each service receives the repository it is given, and nobody can create one without saying which. If a default value is needed, use `None` and create the repository inside `__init__`, on each call.

## bridge:typescript

In TypeScript it is the same: `constructor(private repo: RepoFacturas)` receives the repository through the constructor and, with `private` in front, also stores it in a field of the object, in a single line. The difference: some frameworks come with a **container**, a piece that creates the instances and hands them to each class that asks for them in its constructor. In plain Python there is no container: you pass the object by hand, and in FastAPI you ask for it with `Depends`.

## interview

Dependency injection is handing a class the objects it needs instead of the class creating them. It reduces coupling, because the class stops being tied to a concrete tool; it lets you change implementations without touching it, and it makes testing easier, because I can pass it test doubles, such as a repository that saves in memory. The most common form is constructor injection: the object arrives as a parameter of `__init__`. In plain Python I do it by hand, passing the object, and in FastAPI the equivalent is `Depends`. And it is not the same as dependency inversion: that is the principle, depending on contracts, and injection is the technique to apply it.

## myths

- **"Dependency injection needs a framework or a container."** In plain Python it is enough to pass the object: `ServicioDeFacturas(RepoEnMemoria())`. FastAPI automates the delivery with `Depends`, but the idea is the same: the class receives what it needs, it does not create it.
- **"To inject dependencies you need a class."** A function that receives what it needs as a parameter also injects: `guardar_cliente` receives the session instead of opening it.
- **"With `repo=RepoEnArchivo()` in the signature, each service has its own repository."** That object is created only once, when `__init__` is defined, and it is shared by all the services created without a repository. Also, a test that forgets to pass its double uses the real one without anything warning about it.
