---
title: "Monorepos, submodules and large repositories"
short: Large repositories
summary: "Several projects in one repository or one per project, submodules, Git LFS for heavy files and clones that fetch less."
concepts:
  monorepo:
    name: monorepo
    aliases:
      - multirepo
  submodulo:
    name: submodule
    aliases:
      - submódulo
      - git submodule
  git-lfs:
    name: Git LFS
    aliases:
      - large file storage
  clon-superficial:
    name: shallow clone
    aliases:
      - clon superficial
      - --depth
      - partial clone
      - sparse-checkout
exercises:
  - type: classify
    prompt: Monorepo, submodule, Git LFS or shallow clone?
    categories:
      - Monorepo
      - Submodule
      - Git LFS
      - Shallow clone
    items:
      - text: A change in a shared library and in the two services that use it has to be reviewed and integrated at the same time.
        category: Monorepo
        why: "With the three projects in the same repository, the change is a single commit and a single pull request that touches them all at once."
      - text: Your repository needs a fixed version of the code of another repository, in a folder of its own.
        category: Submodule
        why: "A submodule is exactly that: a folder that points to a specific commit of another repository."
      - text: The repository has videos and designs of hundreds of megabytes that change often.
        category: Git LFS
        why: "Git LFS stores those files separately and leaves only a text pointer in the repository, so cloning doesn't download all their versions."
      - text: The automated checks only need the latest commit to run the tests.
        category: Shallow clone
        why: "`git clone --depth 1` brings only the latest commit: that's enough to run the tests and it downloads much less."
---

## definition

Four ideas for when a repository grows or gets split up:

- **Monorepo:** several projects in a single repository, as opposed to **multirepo**, one repository per project.
- **Submodule:** a folder in your repository that points to a specific commit of another repository.
- **Git LFS** (*Large File Storage*): a Git extension that swaps heavy files for a text pointer and stores their content separately, on the server.
- **Shallow clone:** a clone that brings only the latest commits, not the whole history.

## analogy

A monorepo is a single library with sections (the projects); a multirepo, one library per neighborhood. A submodule is a card on the shelf that says "see volume 3, March edition, in the other library" (a specific commit of another repository). Git LFS is keeping the giant maps (the heavy files) in a warehouse and leaving on the shelf a card with their location (the pointer). And a shallow clone is taking home only the latest volume of a collection, not all of them.

## problem

When several projects share code, you have to decide whether they live together or apart, and each option has its cost. And when a repository is very heavy, because of its history or because of large files, cloning it becomes slow: by default, Git downloads everything, every version of every file. The store doesn't have these problems: it's one small repository. But on a team with several services, or in the automated checks, which clone the repository on every change, they show up soon.

## code:example

### Step 1. A normal clone brings the whole history; a shallow one, only the latest

`git clone --depth 1` asks for only the latest commit. You try it with the store's remote, which is in the folder next door. First with its path, as in the other topics:

```bash
cd ..
git clone --depth 1 tienda-api.git copia
```

```text
Cloning into 'copia'...
warning: --depth is ignored in local clones; use file:// instead.
done.
```

The warning says `--depth` doesn't apply to a clone from a folder on your machine: Git copies everything. For it to apply, the remote is named as an address, with `file://` and the full path (`$PWD` is the folder you're in):

```bash
git clone --depth 1 "file://$PWD/tienda-api.git" superficial
```

```text
Cloning into 'superficial'...
remote: Enumerating objects: 9, done.
remote: Counting objects: 100% (9/9), done.
remote: Compressing objects: 100% (7/7), done.
remote: Total 9 (delta 0), reused 0 (delta 0), pack-reused 0 (from 0)
Receiving objects: 100% (9/9), done.
```

```bash
cd superficial
git log --oneline
```

```text
f2e6e9b (grafted, HEAD -> main, origin/main, origin/HEAD) feat(core): decorador registrar
```

A single commit, E, marked as `grafted`: for Git, the history starts there. You notice it in everything that looks backwards. `git blame` attributes to E the lines that were written in B:

```bash
git blame -L 1,3 --date=short app/pedidos/service.py
```

```text
^f2e6e9b (Diego 2026-10-05 1) from app.pedidos.models import LineaPedido
^f2e6e9b (Diego 2026-10-05 2)
^f2e6e9b (Diego 2026-10-05 3) def calcular_total(lineas: list[LineaPedido]) -> int:
```

The `^` in front of the hash marks the commit where what was downloaded begins: Git doesn't know what came before, so it puts Diego there, who didn't write those lines. The normal clone, `copia`, does have the three commits of `main`:

```bash
cd ../copia
git log --oneline
```

```text
f2e6e9b (HEAD -> main, origin/main, origin/HEAD) feat(core): decorador registrar
328b2d1 feat(pedidos): calcular el total
bce4b0e chore: estructura inicial de la tienda
```

### Step 2. In another repository: monorepo or multirepo {fuera}

The store is a single project in a single repository. A company with several services can have them all in one, a monorepo:

```text
plataforma/
├── servicios/
│   ├── pagos/
│   └── envios/
└── librerias/
    └── comun/
```

A change in `librerias/comun` and in the two services that use it is a single commit and a single pull request, and it's reviewed at once. In exchange, the repository grows and needs tools that build and test only what each change affects. With one repository per project, a multirepo, each team goes at its own pace, but `comun` is published with a version number and each service decides when to update: you have to coordinate versions. A monorepo is not the same as a monolith: the services in the drawing are deployed separately; they only share a repository.

### Step 3. In another repository: a submodule is a pointer to a commit of another repository {fuera}

If `comun` lives in its own repository, another repository can include it as a submodule: a folder that points to a specific commit of `comun`. The address is an example:

```bash sin-ejecutar
# adds comun in librerias/comun, pinned at its current commit
git submodule add https://example.com/equipo/comun.git librerias/comun
# whoever clones needs --recurse-submodules to bring it
git clone --recurse-submodules https://example.com/equipo/plataforma.git
# if you already cloned without it
git submodule update --init --recursive
```

The main repository stores which commit `comun` is at, not its content. If `comun` moves forward, the main one stays at the commit it had until someone moves it (`git submodule update --remote`) and commits the change. That's often confusing: it's easy to forget `--recurse-submodules` or to work with an old version without realizing it. That's why, when you can, a versioned package is preferred.

### Step 4. In another repository: Git LFS for heavy files {fuera}

Git stores every version of every file ([[objetos-de-git]]), and a clone downloads them all: with heavy videos or designs that change often, the repository grows without stopping. Git LFS is an extension that is installed separately. It swaps those files for a text pointer, stores their content on the server and only downloads the version of each file that you check out into your working directory:

```bash sin-ejecutar
git lfs install                # once per machine
git lfs track "*.psd"          # writes the rule in .gitattributes
git add .gitattributes         # the rule is versioned like any file
```

It's best to do it from the start: a heavy file that is already in the history stays in it even if it's moved to LFS later.

### Step 5. In another repository: fetching less {fuera}

Besides the shallow clone, there are two more ways to download less of a large repository. The **partial clone** (`git clone --filter=blob:none`) brings the whole history, but not the content of the files of each version, which Git downloads when it needs it. And **`sparse-checkout`** leaves only some folders in your working directory, for example `git sparse-checkout set servicios/pagos`.

```bash sin-ejecutar
git clone --filter=blob:none https://example.com/equipo/plataforma.git
git sparse-checkout set servicios/pagos   # only this folder on disk
```

## interview

A monorepo puts several projects in one repository: it makes changes that touch several at once easier, and sharing code too, if there are tools that build and test only what's affected. A multirepo gives independence, but forces you to coordinate versions. A monorepo is not a monolith: the services can be deployed separately. A submodule pins a commit of another repository and has to be updated by hand, so it often causes problems and I prefer versioned packages. For large repositories, Git LFS for the heavy files, which it swaps for pointers, and in the automated checks, shallow or partial clones.

## myths

- **"A monorepo is the same as a monolith."** A monorepo can have many services that are deployed separately, like `pagos` and `envios` in step 2: they only share a repository.
- **"A submodule updates itself."** The main repository stores a fixed commit of the other one: if the other one moves forward, the main one stays at its own until someone moves it and commits it.
- **"A shallow clone works just as well for everything."** It doesn't bring the history, so anything that looks backwards falls short: in step 1, `git log` sees only one commit and `git blame` attributes to Diego lines that someone else wrote. `git bisect` doesn't have older commits to test either.

## team

- Submodules, only if there's no alternative; if you can, a versioned package.
- Heavy files in Git LFS from the start, before they reach the history.
- In the automated checks, shallow clones: it clones on every change and doesn't need the history.
- Several applications that share libraries usually do better in a monorepo, with a tool that builds and tests only what's affected.
