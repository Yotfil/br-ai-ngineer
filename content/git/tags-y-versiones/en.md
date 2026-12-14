---
title: "Tags and semantic versioning"
short: Tags & versions
summary: "A tag is a fixed name for a commit: it marks a version and doesn't move. Semantic versioning says which number goes up with each change."
concepts:
  tag:
    name: tag
    aliases:
      - etiqueta
      - annotated tag
      - tag anotado
      - lightweight tag
      - tag ligero
  semver:
    name: semantic versioning
    aliases:
      - versionado semántico
      - SemVer
      - MAJOR.MINOR.PATCH
exercises:
  - type: choice
    prompt: Quick question
    items:
      - q: What sets an annotated tag apart from a lightweight one?
        options:
          - It's an object of its own, with author, date and message
          - It moves forward with every new commit
          - It only exists on the remote
          - It's created with `git branch`
        answer: 0
        why: "The lightweight one is just a name that points to a commit; the annotated one is a Git object, of type `tag`, with who created it, when and a message. Neither of them moves forward, which is what a branch does, and both are created with `git tag` in your repository."
      - q: The store is at `v1.1.0`, and you fix a bug in the calculation of the total without changing anything else. Which version do you publish?
        options:
          - "`v1.1.1`"
          - "`v1.2.0`"
          - "`v2.0.0`"
          - "`v1.1.0` again, moving the tag to the fix's commit"
        answer: 0
        why: "A compatible fix bumps the patch, the third number. `v1.2.0` would be for a new feature and `v2.0.0` for a breaking change. And a published tag doesn't move: whoever already has it would be left with another commit under the same name."
---

## definition

A **tag** is a fixed name for a commit: unlike a branch, it doesn't move forward when you make new commits. There are two kinds. The **lightweight** one is just the name pointing to the commit. The **annotated** one is an object of its own in Git, with who created it, when and a message, and it's the one used for versions. **Semantic versioning** (SemVer) numbers versions `MAJOR.MINOR.PATCH`: the first number goes up with a breaking change, the second with a new compatible feature and the third with a fix.

## analogy

A tag is a plaque screwed onto a page of the notebook: it marks "version 1.1 came out here" (a commit) and it doesn't move even as the notebook keeps growing (even as the branch moves forward). The annotated one is the plaque with an inscription: who put it there, when and why.

## problem

To deploy, to go back to an earlier version or to know what each version includes, you need a name that always points to the same commit: a branch won't do, because it moves forward. That's why every version gets its tag. And since others rely on that name not changing, a published tag doesn't move: whoever already has it would be left with another commit under the same name.

## code:example

### Step 1. A tag is a fixed name for a commit

In this topic's drawings, A, B and E are the commits on `main`: the initial structure, `calcular_total` and the `registrar` decorator. C and D, the ones that add the discount for large orders, are on `descuento`.

```text grafo
      C---D   descuento
     /
A---B---E     main ← HEAD
              origin/main
```

`git tag` with a name creates a lightweight tag on the commit you're on:

```bash
git tag v1.0.0
git log --oneline -1
```

```text
f2e6e9b (HEAD -> main, tag: v1.0.0, origin/main) feat(core): decorador registrar
```

`tag: v1.0.0` appears next to E, beside the branches. It's the same number the store declares in `FastAPI(version="1.0.0")`.

```text grafo
      C---D   descuento
     /
A---B---E     main ← HEAD
              origin/main, v1.0.0
```

When `main` moves forward, `v1.0.0` will stay on E.

### Step 2. Lightweight or annotated

You integrated `descuento` into `main` with squash, as the store does ([[merge-rebase-squash]]): S is the commit with the whole discount for large orders, and `main` moved forward. `v1.0.0` stayed on E:

```text grafo
      C---D   descuento
     /
A---B---E     origin/main, v1.0.0
         \
          S   main ← HEAD
```

For the new version you create an annotated tag: `-a` makes it annotated and `-m` gives it its message.

```bash
git tag -a v1.1.0 -m "Versión 1.1.0: descuento para pedidos grandes"
```

```text grafo
      C---D   descuento
     /
A---B---E     origin/main, v1.0.0
         \
          S   main ← HEAD
              v1.1.0
```

`git cat-file -t` says what type of object each name leads to ([[objetos-de-git]]):

```bash
git cat-file -t v1.0.0
```

```text
commit
```

```bash
git cat-file -t v1.1.0
```

```text
tag
```

The lightweight one leads straight to the commit; the annotated one is a `tag` object, which stores who created it, when, the message and the commit it points to.

### Step 3. Tags don't travel with git push

You push `main` with a normal push (the number of threads and the speed change on every push, as in [[remotos]]):

```bash
git push
```

```text
Enumerating objects: 9, done.
Counting objects: 100% (9/9), done.
Delta compression using up to 14 threads
Compressing objects: 100% (5/5), done.
Writing objects: 100% (5/5), 698 bytes | 698.00 KiB/s, done.
Total 5 (delta 1), reused 0 (delta 0), pack-reused 0 (from 0)
To ../tienda-api.git
   f2e6e9b..781081f  main -> main
```

The remote's `main` now has S, but the tags didn't go up: `git ls-remote --tags origin`, which asks the remote which tags it has, prints nothing.

```bash
git ls-remote --tags origin
```

A tag is pushed by its name:

```bash
git push origin v1.1.0
```

```text
Enumerating objects: 1, done.
Counting objects: 100% (1/1), done.
Writing objects: 100% (1/1), 186 bytes | 186.00 KiB/s, done.
Total 1 (delta 0), reused 0 (delta 0), pack-reused 0 (from 0)
To ../tienda-api.git
 * [new tag]         v1.1.0 -> v1.1.0
```

```bash
git ls-remote --tags origin
```

```text
a7bdfd9d9014076e79feb78891800778660f375c	refs/tags/v1.1.0
781081f3973214eb1025b730cfd0b455ba5614ad	refs/tags/v1.1.0^{}
```

The remote now has `v1.1.0`. The first line is the `tag` object; the second, ending in `^{}`, is the commit it points to, S. `v1.0.0` didn't go up: only you have it. With `git push --follow-tags`, Git also pushes the annotated tags that point to commits you're pushing. And to delete a tag, `git tag -d` in your repository and `git push origin --delete` with its name on the remote.

```text grafo
      C---D   descuento
     /
A---B---E     v1.0.0
         \
          S   main ← HEAD
              origin/main, v1.1.0
```

### Step 4. Semantic versioning

A version has three numbers, `MAJOR.MINOR.PATCH`, and what changed says which one goes up. From `v1.1.0`:

- You fix a bug without changing anything else: the patch, the third number, goes up. `v1.1.1`.
- You add a feature without breaking what already worked: the second goes up, and the patch goes back to zero. `v1.2.0`.
- You change something so that what came before stops working the same way, for example an API response with a different shape: the first goes up, and the other two go back to zero. `v2.0.0`.

It's what the Conventional Commits types say ([[conventional-commits]]): `fix` bumps the patch, `feat` the second number and a `!` the first. And semantic versioning asks for the same thing as Git: a published version doesn't change, and any modification comes out as a new version.

### Step 5. git describe: how many commits from the last tag

After publishing `v1.1.0`, you made another commit on `main`, G: you put the `registrar` decorator on `calcular_total`, as in [[tres-areas]].

```text grafo
      C---D       descuento
     /
A---B---E         v1.0.0
         \
          S       origin/main, v1.1.0
           \
            G     main ← HEAD
```

`git describe --tags` says where you are relative to the last tag:

```bash
git describe --tags
```

```text
v1.1.0-1-ga470d00
```

It has three parts: the last tag HEAD reaches, `v1.1.0`; how many commits are on top of it, one; and `g` followed by the abbreviated hash of the commit you're on, G. Without `--tags`, `git describe` only counts annotated tags.

## bad

```bash sin-ejecutar
git tag -f v1.1.0                 # moves v1.1.0 to another commit
git push --force origin v1.1.0    # and forces the remote to accept it
```

You move a tag that is already published and force the push, because Git refuses to change a tag on the remote without `--force`. Whoever already had `v1.1.0` keeps the old one: Git doesn't change a tag in a copy that already has it, so there are two "version 1.1.0" with different code.

## good

```bash sin-ejecutar
git tag -a v1.1.1 -m "Versión 1.1.1: corrige el cálculo del total"   # a new version
git push origin v1.1.1
```

A bug in a published version is fixed with a new version. `v1.1.0` is still what everyone downloaded, and `v1.1.1` says there is a fix.

## interview

A tag is a fixed name for a commit. The lightweight one is just the name; the annotated one is an object with author, date and message, and it's the one I use for versions. `git push` doesn't push tags: I push them by name, or with `--follow-tags`. With semantic versioning, the first number goes up with a breaking change, the second with a compatible feature and the third with a fix. And a published tag doesn't move: if a version has a bug, I release another one.

## myths

- **"`git push` pushes the tags."** No: in step 3, after the push, the remote had none. They're pushed by name or with `--follow-tags`.
- **"A tag is a branch that doesn't move."** The lightweight one is like that, but the annotated one is also an object of its own, of type `tag`, with author, date and message (step 2).
- **"I can fix a published tag by moving it."** Whoever already downloaded it keeps the old one, because Git doesn't change a tag it already has: there would be two versions with the same name. A new version is published.

## team

- Versions are marked with annotated tags, better from the automated checks than by hand, so that they don't depend on who publishes.
- With the messages in Conventional Commits, there are tools, like semantic-release, that read the history, calculate the next version and write the changelog.
