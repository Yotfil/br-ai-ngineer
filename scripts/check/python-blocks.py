"""Comprueba los bloques de código de un tema: líneas por bloque y, en Python, la salida real frente a la escrita.

Uso: python3 scripts/check/python-blocks.py content/python/decoradores/es.md [más archivos]

- Límite de líneas por bloque, contando todas (también las vacías y las de salida): 15; en `walkthrough`, 25.
- En `code:example` los bloques se ejecutan acumulados: cada paso ve lo definido en los anteriores.
  Un bloque que termina en error se acumula como en una sesión interactiva: lo asignado antes del error sigue.
  Los bloques de las demás secciones se ejecutan solos.
- Un bloque que importa de `app.`, FastAPI, Alembic u otro paquete externo no se ejecuta: solo se revisa su sintaxis.
  Tampoco uno que no escribe salida y falla solo por un nombre de otro paso o del proyecto (NameError).
  En `code:example`, después de un paso de FastAPI que no se ejecutó, tampoco uno que falla por NameError aunque
  lleve salida escrita: es la respuesta HTTP de un endpoint (`# GET /v1/...`), que no se puede comparar.
- Pydantic, pydantic-settings, httpx, AnyIO (que llega con httpx y que FastAPI usa para su threadpool), SQLModel,
  SQLAlchemy, PyJWT y pwdlib son la excepción: viven en el entorno de uv de `scripts/check/entorno/`, y un bloque que
  los importa se ejecuta si el intérprete los tiene. Para eso, el script se lanza dentro de ese entorno:
      uv run --project scripts/check/entorno python scripts/check/python-blocks.py <archivos>
  Con un `python3` sin ellos, ese bloque no se ejecuta (se revisa su sintaxis), ni tampoco, en `code:example`, los
  que le siguen, porque usarían lo que ese bloque define.
- La salida escrita son las líneas que empiezan en la columna 0 por "# ", salvo la ruta del archivo (`# app/...`).
  De un error se compara solo la última línea del traceback. Una aclaración final "   (...)" se ignora.
  Una dirección de memoria (`0x104cea800`) se compara como `0x...`, que es como se escribe: cambia en cada ejecución.
- Ejecuta con el mismo intérprete que lanza este script, en modo aislado (-I), dentro de una carpeta temporal
  nueva para cada archivo: un bloque que escribe un archivo (`open("notas.txt", "w")`) no toca el repositorio.
- Ejemplos de varios archivos: un bloque de Python cuya primera línea es `# <ruta>.py`, fuera de las carpetas
  de la tienda (`# precios.py`, `# catalogo/precios.py`), es un archivo de ejemplo. No se ejecuta: se revisa su
  sintaxis y se guarda con esa ruta en la carpeta temporal (uno posterior con la misma ruta lo reemplaza).
- En un bloque `bash`, cada línea que no empieza por `#` es un comando, y las líneas `# ...` que le siguen, su
  salida. Se ejecutan, en la carpeta temporal y sin shell, solo `python3`/`python` (con `-c` o con un archivo que
  exista allí) y `mkdir`, `touch` y `mv` con rutas relativas. Los demás comandos (`uv`, `pip`...) no se ejecutan.
- Un bloque cuya primera línea es la ruta de un archivo de la tienda y cuya segunda está sangrada sigue una función
  que empezó en el bloque anterior (una entrada de proyecto que parte una función larga). No se ejecuta: se revisa
  su sintaxis como el cuerpo de una función.
- Base de datos: el contenido habla de PostgreSQL, pero no hay uno contra el que ejecutar. Al ejecutar un bloque,
  cada dirección `postgresql+psycopg://...` escrita entre comillas se cambia por `sqlite://` (SQLite en memoria).
- Un bloque que no es de Python y cuya primera línea es `# .env` se guarda como `.env` en la carpeta temporal, para
  que un bloque posterior que lee la configuración (`Settings` de pydantic-settings) encuentre sus valores.
"""
import ast
import importlib.util
import os
import re
import shlex
import shutil
import subprocess
import sys
import tempfile
import textwrap

NO_EJECUTABLE = re.compile(
    r"^\s*(from|import)\s+(app\b|fastapi|starlette|alembic|passlib)",
    re.M,
)
LIBS_ENTORNO = ("pydantic", "pydantic_settings", "httpx", "anyio", "sqlmodel", "sqlalchemy", "jwt", "pwdlib")   # las de scripts/check/entorno/
DEL_ENTORNO = re.compile(r"^\s*(from|import)\s+(" + "|".join(LIBS_ENTORNO) + r")\b", re.M)
ENTORNO = all(importlib.util.find_spec(m) for m in LIBS_ENTORNO)   # ¿las tiene este intérprete?
RUTA = re.compile(r"# (app|tests|scripts|migrations)/")
ARCHIVO = re.compile(r"# ((?:[\w-]+/)*[\w-]+\.py)\b")
HEX = re.compile(r"0x[0-9a-fA-F]+")   # una dirección de memoria: cambia en cada ejecución
POSTGRES = re.compile(r"""(["'])postgresql\+psycopg://[^"']*\1""")   # se ejecuta contra SQLite en memoria
LIMITE = {"walkthrough": 25}
WORKDIR = {"path": None}   # carpeta temporal del archivo que se está comprobando


def safe_path(p: str) -> str:
    """Ruta relativa dentro de la carpeta temporal; rechaza rutas absolutas y '..'."""
    if os.path.isabs(p) or ".." in p.split("/"):
        raise ValueError(f"ruta no admitida: {p}")
    return os.path.join(WORKDIR["path"], p)


def save_example(path: str, block: str) -> None:
    full = safe_path(path)
    os.makedirs(os.path.dirname(full), exist_ok=True)
    with open(full, "w", encoding="utf-8") as f:
        f.write(block)


def run_command(args: list[str]) -> list[str] | None:
    """Ejecuta un comando admitido y devuelve su salida, o None si no se ejecuta."""
    cmd, rest = args[0], args[1:]
    if cmd in ("python3", "python"):
        if not rest or not (rest[0] == "-c" or os.path.isfile(safe_path(rest[0]))):
            return None
        r = subprocess.run(
            [sys.executable, "-E", "-s", *rest], capture_output=True, text=True, timeout=20, cwd=WORKDIR["path"]
        )
        out = r.stdout.rstrip("\n").split("\n") if r.stdout.strip() else []
        if r.returncode != 0 and r.stderr.strip():
            out.append(r.stderr.strip().split("\n")[-1])
        return out
    if cmd == "mkdir":
        for p in rest:
            os.makedirs(safe_path(p), exist_ok=True)
        return []
    if cmd == "touch":
        for p in rest:
            open(safe_path(p), "a").close()
        return []
    if cmd == "mv" and len(rest) == 2:
        shutil.move(safe_path(rest[0]), safe_path(rest[1]))
        return []
    return None


def check_commands(block: str) -> tuple[int, int, list[str]]:
    """Ejecuta los comandos admitidos de un bloque bash. Devuelve (ejecutados, distintos, detalle)."""
    groups: list[tuple[str, list[str]]] = []
    for line in block.rstrip("\n").split("\n"):
        if line.startswith("#"):
            if groups and line.startswith("# "):
                groups[-1][1].append(line[2:])
            continue
        if line.strip():
            groups.append((line, []))
    done, bad, detail = 0, 0, []
    for line, exp in groups:
        args = shlex.split(line, comments=True)
        out = run_command(args) if args else None
        if out is None:
            continue
        done += 1
        if clean(out) != clean(exp):
            bad += 1
            detail.append(f"    {line.strip()}\n    real    = {out}\n    escrita = {exp}")
    return done, bad, detail


def run(code: str) -> list[str]:
    return run_status(code)[0]


def run_status(code: str) -> tuple[list[str], bool]:
    code = POSTGRES.sub('"sqlite://"', code)
    r = subprocess.run(
        [sys.executable, "-I", "-c", code], capture_output=True, text=True, timeout=20, cwd=WORKDIR["path"]
    )
    out = r.stdout.rstrip("\n").split("\n") if r.stdout.strip() else []
    if r.returncode != 0 and r.stderr.strip():
        out.append(r.stderr.strip().split("\n")[-1])
    return out, r.returncode != 0


def as_session(block: str) -> str:
    """Un bloque que termina en error, como lo deja una sesión interactiva: lo asignado antes del error sigue."""
    return "try:\n" + textwrap.indent(block, "    ") + "\nexcept Exception:\n    pass\n"


def expected(lines: list[str]) -> list[str]:
    return [line[2:] for line in lines if line.startswith("# ") and not RUTA.match(line)]


def clean(xs: list[str]) -> list[str]:
    return [HEX.sub("0x...", x.split("   (")[0].rstrip()) for x in xs]


def body_of(path: str) -> str:
    text = open(path, encoding="utf-8").read()
    m = re.match(r"---\n.*?\n---\n", text, re.S)
    return text[m.end():] if m else text


def check(path: str) -> int:
    WORKDIR["path"] = tempfile.mkdtemp(prefix="python-blocks-")
    try:
        return check_sections(path)
    finally:
        shutil.rmtree(WORKDIR["path"], ignore_errors=True)


def check_sections(path: str) -> int:
    bad = 0
    for sec in re.split(r"^## ", body_of(path), flags=re.M)[1:]:
        name = sec.split("\n", 1)[0].strip()
        limit = LIMITE.get(name, 15)
        acc = ""
        sin_entorno = False   # un bloque anterior de la sección necesitaba una librería del entorno y no está
        framework = False     # un paso anterior de code:example importaba FastAPI (u otro paquete no ejecutable)
        for i, (lang, b) in enumerate(re.findall(r"^```(\w*)\n(.*?)^```", sec, re.S | re.M)):
            lines = b.rstrip("\n").split("\n")
            n = len(lines)
            flag = f"  <-- MÁS DE {limit}" if n > limit else ""
            bad += bool(flag)
            where = f"{path} {name} #{i}"
            if lang in ("bash", "sh"):
                done, wrong, detail = check_commands(b)
                if not done:
                    print(f"{where}: {lang}, {n} líneas, ningún comando ejecutado{flag}")
                    continue
                print(f"{where}: {lang}, {n} líneas, {done} comandos ejecutados, salida {'DISTINTA' if wrong else 'OK'}{flag}")
                for d in detail:
                    print(d)
                bad += wrong
                continue
            if lang not in ("python", "py"):
                if lines[0].strip() == "# .env":
                    save_example(".env", b)   # lo lee el Settings de un bloque posterior
                    print(f"{where}: {lang or 'sin lenguaje'}, {n} líneas, guardado como .env{flag}")
                    continue
                print(f"{where}: {lang or 'sin lenguaje'}, {n} líneas{flag}")
                continue
            example = ARCHIVO.fullmatch(lines[0].split(" (")[0].strip())
            if example and not RUTA.match(lines[0]):
                try:
                    ast.parse(b)
                    syntax = "sintaxis OK"
                except SyntaxError as e:
                    syntax = f"SINTAXIS MAL: {e}"
                    bad += 1
                save_example(example.group(1), b)
                print(f"{where}: {n} líneas, archivo de ejemplo {example.group(1)}, {syntax}{flag}")
                continue
            if RUTA.match(lines[0]) and len(lines) > 1 and lines[1][:1] in (" ", "\t"):
                # "# app/... (sigue)" seguido de código sangrado: el resto de una función de la parte
                # anterior. No se ejecuta; su sintaxis se revisa como el cuerpo de una función.
                try:
                    ast.parse("def _sigue():\n" + "\n".join(lines[1:]))
                    syntax = "sintaxis OK"
                except SyntaxError as e:
                    syntax = f"SINTAXIS MAL: {e}"
                    bad += 1
                print(f"{where}: {n} líneas, continuación de una función, {syntax}{flag}")
                continue
            necesita = bool(DEL_ENTORNO.search(b) and not ENTORNO)
            sin_entorno = (sin_entorno and name == "code:example") or necesita   # solo code:example acumula
            if NO_EJECUTABLE.search(b) or sin_entorno:
                framework = framework or (name == "code:example" and bool(NO_EJECUTABLE.search(b)))
                try:
                    ast.parse(b)
                    syntax = "sintaxis OK"
                except SyntaxError as e:
                    syntax = f"SINTAXIS MAL: {e}"
                    bad += 1
                motivo = " (falta el entorno de uv)" if sin_entorno and not NO_EJECUTABLE.search(b) else ""
                print(f"{where}: {n} líneas, no ejecutable{motivo}, {syntax}{flag}")
                continue
            if name == "code:example":
                before = run(acc) if acc else []
                out, failed = run_status(acc + b + "\n")
                out = out[len(before):]
                acc += as_session(b) if failed else b + "\n"   # un error no impide ejecutar los pasos siguientes
            else:
                out = run(b)
            exp = expected(lines)
            if (not exp or framework) and out and out[-1].startswith("NameError"):
                ast.parse(b)
                print(f"{where}: {n} líneas, no ejecutable ({out[-1]}), sintaxis OK{flag}")
                continue
            ok = clean(out) == clean(exp)
            print(f"{where}: {n} líneas, salida {'OK' if ok else 'DISTINTA'}{flag}")
            if not ok:
                print(f"    real    = {out}\n    escrita = {exp}")
                bad += 1
    return bad


if __name__ == "__main__":
    print(f"python {sys.version.split()[0]}, librerías del entorno: {'sí' if ENTORNO else 'no (falta el entorno de uv)'}")
    total = sum(check(p) for p in sys.argv[1:])
    print("TODO OK" if total == 0 else f"{total} PROBLEMAS")
    sys.exit(1 if total else 0)
