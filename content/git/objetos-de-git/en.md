---
title: "How Git stores data: blobs, trees, commits and hashes"
short: Blobs, trees & commits
summary: "Git stores objects named by the hash of their content: blobs, trees and commits. Each commit is a complete snapshot of the project."
concepts:
  blob:
    name: blob
    aliases: []
  tree:
    name: tree
    aliases:
      - árbol
  hash-de-git:
    name: object hash
    aliases:
      - hash de un objeto
      - SHA-1
      - SHA-256
      - content-addressed
      - direccionado por contenido
exercises:
  - type: choice
    prompt: Quick question
    items:
      - q: What does a tree object store?
        options:
          - The content of a file
          - The names of its files and subfolders, each with the hash of its blob or its tree
          - The difference from the previous commit
          - The list of branches
        answer: 1
        why: "A tree is a folder: it stores the names, and the content of each file lives in its blob. The differences between two commits aren't stored in any object: they are calculated by comparing their two snapshots."
  - type: classify
    prompt: Blob, tree or commit?
    categories:
      - Blob
      - Tree
      - Commit
    items:
      - text: The two lines of `.gitignore`, `.venv/` and `.env`, and nothing else.
        category: Blob
        why: "It is the content of a file, without its name or its folder: that is a blob."
      - text: The `app` folder, with `__init__.py` and the `core` and `pedidos` subfolders.
        category: Tree
        why: "A folder is a tree: one line per file or subfolder, each with the hash of its blob or its tree."
      - text: "The message `feat(core): decorador registrar`, with its author and the hash of its parent."
        category: Commit
        why: "The message, the author and the parent are what a commit adds on top of the project's root tree."
      - text: The name `.gitignore` next to the hash of its content.
        category: Tree
        why: "The blob doesn't store the file's name: the name is in the tree of its folder, on the line that points to the blob."
---

## definition

Git stores what you commit as **objects** inside the `.git` folder, and names each one by the **hash** of its content: a 40-character code that it calculates from its bytes and that is always the same for the same content. There are four types of object:

- **blob**: the content of a file, without its name.
- **tree**: a folder. It lists the names of its files and subfolders, each with the hash of its blob or its tree.
- **commit**: a version of the project. It points to the tree of the root folder and to the previous commit (its parent), with the author, the date and the message.
- **annotated tag**: a fixed name for a commit, with its own author and message. It's explained in a later topic of the track ([[tags-y-versiones]]).

## analogy

It's like an album of complete photos of the project in which each cut-out is stored only once: if someone looks identical in two photos, both use the same cut-out (a blob that didn't change is reused). Each photo carries a fingerprint calculated from everything it contains, including the fingerprint of the previous photo (the hash of a commit includes its parent's): if you change one detail in an old photo, the fingerprints of that photo and of all the ones after it change.

## problem

This model explains almost everything else about Git. Since the content of a commit includes the hash of its parent, changing an old commit gives a new hash to that commit and to all the ones that follow it: that is rewriting history, and it's explained in a later topic of the track ([[reescribir-historia]]). And since the name of each object comes from its content, if a byte gets corrupted the hash no longer matches and Git detects it.

## code:example

### Step 1. A commit is an object with its own name

This topic only looks inside the `.git` folder: it changes nothing. You're on `main`, at E, the commit of the `registrar` decorator that Diego made; the previous one is B, the one that created `calcular_total`.

```text grafo
      C---D   descuento
     /
A---B---E     main ← HEAD
```

`git cat-file` shows an object: with `-t`, what type it is, and with `-p`, what is inside it. `HEAD` is the commit you're on; it's explained in the next topic ([[ramas-y-head]]).

```bash
git cat-file -t HEAD   # what type of object it is
```

```text
commit
```

```bash
git cat-file -p HEAD   # what is inside it
```

```text
tree bde3b19c0da2a3badeeb5b95b409d0af3090dd12
parent 328b2d19c68bcad553b7ee55c9b7f5d84682e7fe
author Diego <diego@example.com> 1791194400 +0000
committer Diego <diego@example.com> 1791194400 +0000

feat(core): decorador registrar
```

A commit is a short text. `tree` is the hash of the project's root folder in this version, and `parent`, the hash of its parent, B. `author` is who wrote the change and `committer`, who saved it in the repository (here, both are Diego), with the date in seconds counted from 1970 and the time zone. Below comes the message, `feat(core): decorador registrar`.

### Step 2. The tree is a folder

To see the tree, you pass its hash to `git cat-file -p`. The first few characters are enough, as long as no other object starts the same way.

```bash
git cat-file -p bde3b19   # the tree of commit E
```

```text
100644 blob 055b8c02094e3efbb4d7afd655ff0a30b797abdc	.gitignore
040000 tree aaa5ec59a3277fda717e1216db21e310994bf695	app
```

One line for each thing in the root folder: `.gitignore` is a blob, a file, and `app` is another tree, a subfolder. In front comes the mode, which says whether it is a normal file (`100644`) or a folder (`040000`), and after it, the name: the name of a file lives in the tree, not in the blob.

### Step 3. The blob is the content of a file, without a name

```bash
git cat-file -p 055b8c0   # the blob of .gitignore
```

```text
.venv/
.env
```

These are the two lines of `.gitignore`, `.venv/` and `.env`, and nothing else: neither the file's name nor its folder. That information is stored by the tree from step 2.

### Step 4. The name of each object is the hash of its content

`git hash-object` calculates the hash that the content of a file would have, without storing anything.

```bash
git hash-object .gitignore
```

```text
055b8c02094e3efbb4d7afd655ff0a30b797abdc
```

It's the same hash that the tree from step 2 has for `.gitignore`: the name of an object comes from its content, not from when or where it was stored. Git calculates it with SHA-1; a new repository can use SHA-256 if it's created with `git init --object-format=sha256`, but for now it can't exchange commits with a SHA-1 one.

That's why two files with the same content are a single object. `git ls-tree -r` lists all the files of a commit with the blob of each one (`-r` goes into subfolders, and `--abbrev` shortens the hashes):

```bash
git ls-tree -r --abbrev HEAD
```

```text
100644 blob 055b8c0	.gitignore
100644 blob e69de29	app/__init__.py
100644 blob e69de29	app/core/__init__.py
100644 blob c40a868	app/core/registro.py
100644 blob e69de29	app/pedidos/__init__.py
100644 blob 968dfcd	app/pedidos/service.py
```

The three `__init__.py` files are empty: they have the same content and the same blob, `e69de29`, and Git stores it only once.

### Step 5. What didn't change is reused

Each commit is a complete snapshot of the project, but what didn't change isn't copied: the new tree points to the same objects as the previous one. `328b2d1:app` is the `app` folder as it was in B: the hash of B and, after the colon, the path.

```bash
git cat-file -p 328b2d1:app   # the app folder in B
```

```text
100644 blob e69de29bb2d1d6434b8b29ae775ad8c2e48c5391	__init__.py
040000 tree 221443980d85dd269c2be6935cb64e135093d2fe	pedidos
```

```bash
git cat-file -p HEAD:app      # the app folder in E
```

```text
100644 blob e69de29bb2d1d6434b8b29ae775ad8c2e48c5391	__init__.py
040000 tree 0b34f5692264b464e566d45c58ac4516b31d3f03	core
040000 tree 221443980d85dd269c2be6935cb64e135093d2fe	pedidos
```

E added the `core` folder, so `app` changed and has a new tree. But `pedidos`, which E didn't touch, has the same tree in both, `2214439`: commit E reuses it, with all its files inside.

## interview

Git is a store of objects named by the hash of their content. A blob stores the content of a file; a tree, a folder, with the names that point to blobs and to other trees; and a commit points to the root tree and to its parent, with author, date and message. That's why a commit is a complete snapshot of the project: if a file didn't change, the new tree reuses the same blob and nothing is duplicated. Since the hash of a commit includes its parent's, changing an old commit changes the hash of all the following ones, and that is rewriting history. And if a byte gets corrupted, the hash no longer matches and Git detects it.

## myths

- **"Git stores the differences between one version and the next."** It stores complete snapshots: each commit points to a tree with the whole project, and the difference you see with `git diff` is calculated by comparing two snapshots. To save space, Git sometimes packs the objects into a single file, the *packfile*, where it can store an object as the difference from a similar one. It's a way of compressing: the model is still one of snapshots.
- **"A commit belongs to a branch."** The commit knows nothing about branches: in step 1 it only has its tree, its parent, the author and the message. A branch is something else, which points to the commit from outside; it's explained in the next topic ([[ramas-y-head]]).
- **"Git records when you rename a file."** It doesn't store it anywhere: the new tree has another name that points to the same blob. Git works it out afterwards, when comparing two commits, because it finds the same content, or a very similar one, under another name.

## team

- Explain this model to whoever joins the team: a commit with another hash is, for everyone else, a different commit. That's how you understand why changing commits that are already on a shared branch causes problems, with rebase ([[rebase]]) or with a forced push; both are explained in later topics of the track ([[force-with-lease]]).
- Be careful with heavy binary files, such as images or data: each version is a whole blob, and whoever copies the repository downloads all of them. That's what Git LFS is for, which stores those files outside Git; it's explained in a later topic of the track ([[git-lfs]]).
