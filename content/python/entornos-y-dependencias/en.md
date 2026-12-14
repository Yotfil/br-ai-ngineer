---
title: Virtual environments and dependencies with uv
short: Environments and uv
summary: A virtual environment isolates each project's Python and libraries. uv creates it, installs dependencies and pins versions in uv.lock.
concepts:
  entorno-virtual:
    name: virtual environment
    aliases:
      - entorno virtual
      - venv
      - virtualenv
  uv:
    name: uv
    aliases: []
exercises:
  - type: choice
    prompt: Quick question
    items:
      - q: Which file plays the role of `package-lock.json` with uv?
        options:
          - pyproject.toml
          - requirements.txt
          - uv.lock
          - .python-version
        answer: 2
        why: "Both store the exact version of every library that gets installed, including the ones your dependencies need, so another machine installs the same thing. `pyproject.toml` is closer to `package.json`: it says what the project needs, not which exact version ended up installed."
---

## definition

A **virtual environment** is a folder, usually `.venv`, with its own Python and its own libraries, just for one project. That way two projects can use different versions of the same library without stepping on each other. **uv** is a tool that creates that environment, installs the dependencies (the libraries the project needs) and records them in two files: `pyproject.toml` and `uv.lock`.

## analogy

Each project gets its own toolbox (the virtual environment), instead of one shared box for the whole workshop (the system Python). The list on the box (`pyproject.toml`) says which tools you need, and the inventory (`uv.lock`) gives the exact brand and model of each one, so another workshop can put together an identical box. uv is the person in charge who puts the box together from the inventory.

## problem

Without a virtual environment, everything is installed in the same Python: if one project needs one version of a library and another needs a different one, one of the two breaks. And without a file that pins the versions, whoever installs the project a month later may get newer versions, and what worked on your machine may fail on theirs.

## code:example

### Step 1. Create a virtual environment and activate it

`python3 -m venv .venv` creates the environment in the `.venv` folder. Activating it changes, only in that terminal, which Python is used: from then on, `python` and `pip` are the ones in `.venv`.

```bash
python3 -m venv .venv          # creates .venv, with its own Python
source .venv/bin/activate      # on macOS and Linux; on Windows: .venv\Scripts\activate
```

### Step 2. Install with pip and record the versions

With the environment active, `pip install` installs inside `.venv` without you telling it to. So that someone else gets the same libraries, they are recorded in a `requirements.txt` file: `pip freeze` writes the installed ones, one per line, with their exact version (`name==version`), and `pip install -r` installs them.

```bash
pip install fastapi                  # inside .venv, not in the system Python
pip freeze > requirements.txt        # saves the list of what is installed in the file
pip install -r requirements.txt      # on another machine, with its environment: installs that list
```

### Step 3. uv creates the project

uv does the same with fewer steps. `uv init` creates the project folder with a `pyproject.toml`, the file that declares its name, the Python version it needs and its dependencies, and a `.python-version`, with the Python version the project uses by default. It also creates other files that this topic does not use: a `README.md`, a [[gitignore]], a Git repository in `.git` and a `src/` folder with the project's package.

```bash
uv init tienda-api       # creates the folder, with pyproject.toml and .python-version
cd tienda-api
```

### Step 4. `uv add` installs a dependency and records it

`uv add` adds the dependency to `pyproject.toml` and also updates `uv.lock` and the `.venv` environment. `uv.lock` stores the exact version of every library installed in the environment, including the ones FastAPI needs. It is not edited by hand: uv writes it.

```bash
uv add fastapi           # pyproject.toml, uv.lock and .venv are all brought up to date at once
```

### Step 5. Another machine: `uv sync` and `uv run`

Whoever clones the project doesn't install anything by hand: `uv sync` creates `.venv` and installs the versions from `uv.lock` in it. And `uv run` runs a command inside the environment without activating it; first it brings `uv.lock` and `.venv` up to date with `pyproject.toml`.

```bash
uv sync                                       # .venv with the versions from uv.lock
uv run python scripts/importar_catalogo.py    # with the Python from .venv, without activating anything
```

The second command runs the store script you saw in [[modulos-y-paquetes]]. This topic has no "In the project" step: it is about tools, not about the store's code.

## bad

```bash
pip install fastapi      # with no environment active, and not recorded in any file
```

It works on your machine, but the project doesn't say it needs FastAPI or which version. Whoever clones it and runs it will see `ModuleNotFoundError: No module named 'fastapi'`.

## good

```bash
uv add fastapi           # installed in .venv and recorded in pyproject.toml and uv.lock
```

The dependency is written down: whoever clones the project runs `uv sync` and gets the same versions as you.

## bridge:typescript

`pyproject.toml` is Python's `package.json`; `uv.lock` plays the role of `package-lock.json`, which pins the exact dependency tree; and `.venv` is similar to `node_modules`. The difference that confuses most: Node finds `node_modules` on its own, starting from the file's folder and going up through the folders above. Python doesn't look for `.venv`: it uses it if you activate the environment or if you run with `uv run`. Also, `.venv` stores its own Python too, not just the libraries.

## interview

A virtual environment is a folder, usually `.venv`, with its own Python and its own libraries, so that one project's dependencies don't clash with another's or with the system. Today I use uv: `uv add` installs a dependency and records it in `pyproject.toml`, and `uv.lock` pins the exact version of everything installed, like npm's `package-lock.json`. `uv.lock` goes into the repository and `.venv` doesn't: whoever clones the project runs `uv sync` and gets the same versions. And with `uv run` I run commands inside the environment without activating it.

## myths

- **"If I install a library with `pip install`, the project already knows it needs it."** `pip install` installs it, but it doesn't write it in any file of the project. Until you generate `requirements.txt` with `pip freeze`, or add it with `uv add`, whoever clones the project doesn't know it's needed.
- **"`.venv` is committed to the repository, so the others don't have to install anything."** Python's documentation says a virtual environment is not committed to Git or copied to another folder or machine: it is created again. What gets committed is `pyproject.toml` and `uv.lock`, and each person creates their own `.venv` with `uv sync`.
- **"With uv you also have to activate the environment before every command."** `uv run` runs the command inside the project's environment without activating it, and first checks that it is up to date with `uv.lock`. You only need to activate it if you want to run commands without `uv run`.
