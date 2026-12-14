---
title: "The three areas: working directory, staging and history"
short: The three areas
summary: "A change goes through three places: your files, the staging area and the repository. git add and git commit move it from one to the next."
concepts:
  working-directory:
    name: working directory
    aliases:
      - directorio de trabajo
      - working tree
  staging:
    name: staging area
    aliases:
      - staging
      - Git index
      - área de preparación
      - git add
  commit:
    name: commit
    aliases:
      - confirmación
      - git commit
      - atomic commit
      - commit atómico
exercises:
  - type: choice
    prompt: Quick question
    items:
      - q: You added `app/pedidos/service.py` to the staging area by mistake and want to keep your changes on disk. Which command do you use?
        options:
          - "`git restore app/pedidos/service.py`"
          - "`git restore --staged app/pedidos/service.py`"
          - "`git diff --staged app/pedidos/service.py`"
          - "`git add -p app/pedidos/service.py`"
        answer: 1
        why: "`--staged` takes the file out of the staging area and doesn't touch the disk. Without `--staged`, `git restore` takes nothing out of the staging area: it copies the staged version onto the disk, and whatever you edited after the `add` is lost. `git diff --staged` only shows the change, and `git add -p` would add more."
      - q: What does `git diff --staged` compare?
        options:
          - The working directory with the staging area
          - The staging area with the last commit
          - The working directory with the last commit
          - The `main` branch with the `descuento` branch
        answer: 1
        why: "It shows what would go into the commit if you made it now: what you already added with `git add`. Without `--staged`, `git diff` compares the disk with the staging area, that is, what you edited and haven't added yet."
---

## definition

Git stores a project's history in **commits**: saved versions of all its files, each with its author, its date and a message that says what changed. Before it reaches a commit, a change goes through three places: the **working directory** (your files on disk, the ones you edit), the **staging area** (also called the *index*: the proposed version of the next commit) and the **repository** (the hidden `.git` folder, with the commits already made). `git add` copies a file from the working directory to the staging area, and `git commit` turns the staging area into a new commit.

## analogy

It's like moving house: your room (the working directory) is where you make a mess, and the open box by the door (the staging area) is where you carefully choose what goes on the next trip. When you close it, label it and it leaves on the truck (`git commit`), that trip is written down in the moving log (a commit in the repository). You can have half the room in a mess and still send off one well-packed box.

## problem

The staging area lets you make **atomic** commits: one commit per logical change, which can be reviewed and undone without touching the others. If you always add everything with `git add .` (the dot is the current folder: everything that changed in it goes in), a single commit mixes a fix, an improvement and the `print` you left in for debugging, and later you can't undo one without undoing the others.

## code:example

### Step 1. Git sees your files in three places

The examples in this track happen in a reduced copy of the store's repository, `tienda-api`: the one typing is you, as Carla, and your teammate is Diego. You've just edited two files: in `app/pedidos/service.py` you put the `registrar` decorator on `calcular_total` ([[decoradores]]), and in `.gitignore`, the list of what Git must not look at, you added `__pycache__/`, the folder where Python keeps each module already compiled so it loads faster. `.gitignore` is explained in a later topic of the track ([[gitignore]]).

```bash
git status -s     # -s: one line per file
```

```text
 M .gitignore
 M app/pedidos/service.py
```

Each line has two columns of letters: the left one is about the staging area and the right one, about the working directory. The `M` (for *modified*) is on the right: both files changed on disk, and none of those changes is in the staging area yet.

### Step 2. git add copies a file to the staging area

`git add` copies a file from the working directory to the staging area: it's saying "this goes in the next commit".

```bash
git add app/pedidos/service.py
git status -s
```

```text
 M .gitignore
M  app/pedidos/service.py
```

The `M` of `service.py` moved to the left column: the staging area now has that version. The one for `.gitignore` is still on the right, because you didn't add it.

### Step 3. What each git diff compares

`git diff` shows what changed, and with `--stat` it sums it up in one line per file, with how many lines it adds (`+`) or removes (`-`). With no other options it compares the working directory with the staging area: what you edited and haven't added yet.

```bash
git diff --stat
```

```text
 .gitignore | 1 +
 1 file changed, 1 insertion(+)
```

With `--staged`, it compares the staging area with the last commit: what would go in if you committed now.

```bash
git diff --staged --stat
```

```text
 app/pedidos/service.py | 2 ++
 1 file changed, 2 insertions(+)
```

### Step 4. git commit turns the staging area into a commit

In this track's drawings each letter is a commit, from the oldest, on the left, to the newest. A, B and E are the ones on `main`: the initial structure, `calcular_total` and the `registrar` decorator, which Diego wrote. C and D, the ones that add the discount for large orders, are on another branch, `descuento`: a separate line of work. `← HEAD` marks the branch you're on; branches and HEAD are explained in a later topic of the track ([[ramas-y-head]]).

```text grafo
      C---D   descuento
     /
A---B---E     main ← HEAD
```

```bash
git commit -m "feat(pedidos): registrar cada cálculo del total"
```

```text
[main 394cf07] feat(pedidos): registrar cada cálculo del total
 1 file changed, 2 insertions(+)
```

The new commit, G, carries what was in the staging area, and `main` moved forward to it. The message follows the store team's format, [[conventional-commits]]: the type of change (`feat`, a new feature) and, in parentheses, the part of the store it touches. It's explained in a later topic of the track.

```text grafo
      C---D       descuento
     /
A---B---E---G     main ← HEAD
```

```bash
git status -s
```

```text
 M .gitignore
```

`.gitignore` is still pending: what didn't go through the staging area doesn't go into the commit.

### Step 5. git add copies the file as it is at that moment

Now you add `.gitignore`, as you did with `service.py`:

```bash
git add .gitignore
git status -s
```

```text
M  .gitignore
```

Then you open `.gitignore` again and add a comment above the new line:

```bash
git status -s
```

```text
MM .gitignore
```

Two `M`s: the left one says the staging area has a version different from the last commit, and the right one, that the disk has another one, different from the staged one. A commit now would carry the version from the `add`, without the comment; for it to carry the comment, you have to run `git add` again.

### Step 6. If it happens to you: I added a file I shouldn't have

`git restore --staged` takes a file out of the staging area and leaves the disk as it is.

```bash
git restore --staged .gitignore
git status -s
```

```text
 M .gitignore
```

The `M` went back to the right, and the comment is still on disk. Careful not to forget `--staged`: plain `git restore .gitignore` takes nothing out of the staging area; instead it copies the staged version onto the disk, and whatever you edited after the `add` is lost.

### Advanced. git add -p picks pieces of a file

With `-p` (for *patch*), `git add` shows you, one by one, the pieces that changed in a file, and asks whether to add each one to the staging area. That way, two unrelated changes in the same file can go in two commits.

```bash sin-ejecutar
git add -p app/pedidos/service.py   # y: adds it; n: leaves it out
```

## bad

```bash
git add .                  # everything that changed, without looking at it
git commit -m "cambios"
```

```text
[main c07ecff] cambios
 2 files changed, 3 insertions(+)
```

Both files go in without you looking at them: the decorator and the `.gitignore` line end up in the same commit, and its message doesn't say what changed. Later you can't undo one without the other.

## good

```bash
git status -s              # first, what changed
```

```text
 M .gitignore
 M app/pedidos/service.py
```

```bash
git add app/pedidos/service.py
git diff --staged --stat   # what is going into the commit
```

```text
 app/pedidos/service.py | 2 ++
 1 file changed, 2 insertions(+)
```

```bash
git commit -m "feat(pedidos): registrar cada cálculo del total"
```

```text
[main 4c5e75e] feat(pedidos): registrar cada cálculo del total
 1 file changed, 2 insertions(+)
```

You check what changed, add only the decorator, review what is going in and write a message that states that single change. `.gitignore` is left for its own commit.

## interview

Git has three areas. The working directory is the files I edit; the staging area, or index, is the proposed version of the next commit; and the repository stores the commits. `git add` copies to the staging area the content the file has at that moment, and `git commit` turns the staging area into a commit and moves the branch forward. The staging area exists so I decide exactly what goes into each commit, even piece by piece with `git add -p`. That way I make atomic commits: one logical change per commit, easy to review and to undo.

## myths

- **"`git add` is for making Git start following a file, and doing it once is enough."** Each `git add` copies the content the file has at that moment. If you edit it afterwards, the staging area keeps the previous version and the commit carries that one (the `MM` in step 5): you have to repeat the `add` after every edit.
- **"The staging area is a list of the modified files."** It's a full snapshot of what the next commit will have: all the files from the last commit, with the changes you added on top. `git ls-files`, which lists what's in the staging area, shows the repository's six files even if you only added one.
- **"`git commit` saves what's in my folder."** It saves what's in the staging area. What you changed on disk and didn't add doesn't go in: in step 4, `.gitignore` was still pending after the commit.

## team

- One commit per logical change, reviewed with `git diff --staged` before making it: that way each commit can be reviewed and undone on its own.
- Teach `git add -p` to whoever joins the team: it lets you split the changes in one file into several commits.
- A hook that prevents committing files with keys or passwords, even if someone runs `git add .`. A hook is a program Git runs on its own at a specific moment, such as before each commit; it's explained in a later topic of the track ([[hook]]).
