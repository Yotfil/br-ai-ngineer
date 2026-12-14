---
title: "Hooks and continuous integration"
short: Hooks & CI
summary: "A hook is a program Git runs on your machine at a specific moment. Continuous integration repeats the checks on a server."
concepts:
  hook:
    name: hook
    aliases:
      - pre-commit
      - commit-msg
      - pre-push
      - --no-verify
      - core.hooksPath
  integracion-continua:
    name: continuous integration
    aliases:
      - integración continua
      - CI
      - pipeline
exercises:
  - type: choice
    prompt: Quick question
    items:
      - q: About Git hooks, what is true?
        options:
          - They are uploaded with the repository, because they live in `.git/hooks`
          - They can be skipped with `--no-verify`
          - They make continuous integration unnecessary
          - They run on the GitHub server
        answer: 1
        why: "They are programs on your machine, and `git commit --no-verify` skips the `pre-commit` and the `commit-msg`. `.git/hooks` is not versioned, so they don't travel with the repository. That is why the final check is continuous integration, which runs on a server."
  - type: classify
    prompt: Hook or continuous integration?
    categories:
      - Hook
      - Continuous integration
    items:
      - text: Check in seconds the format of the files that are in the staging area, before creating the commit.
        category: Hook
        why: "It is fast and only looks at what you are about to commit: it is what goes in a `pre-commit`, which warns you before the commit exists."
      - text: Check that the commit message follows Conventional Commits.
        category: Hook
        why: "It is checked when you write the message, with the `commit-msg` hook: it is fast and warns you on your machine."
      - text: Run all the store's tests, `uv run pytest`, on every pull request.
        category: Continuous integration
        why: "It is what matters and it can take a while: it goes on a server, on every pull request, where nobody can skip it."
      - text: Prevent a change from getting into `main` if its checks fail.
        category: Continuous integration
        why: "A hook is skipped with `--no-verify`. What can't be skipped is a continuous integration check that the protected branch requires before integrating."
---

## definition

A **hook** is a program that Git runs on your machine at a specific moment, for example right before creating a commit: if the program ends with an error, Git doesn't go on. **Continuous integration** (CI) is a server that, on every change that reaches the shared repository, builds the project and runs its checks, and that can be required before integrating.

## analogy

A hook is the metal detector at the door of your office (your machine): useful, but anyone who wants to can come in through the window (`--no-verify`). Continuous integration is airport security (the server): nobody gets on the plane (nobody integrates into `main`) without going through it.

## problem

Hooks warn you right away: a formatting error or a `.env` in the staging area shows up before the commit is created, not in the review. But they belong to each machine and can be skipped, so they guarantee nothing. And if they are slow, the team gets used to skipping them and they stop being useful. Whatever has to be met no matter what is checked again in continuous integration, which nobody can skip.

## code:example

### Step 1. A hook is a program Git runs at a specific moment

Git looks for hooks in a folder of your repository, `.git/hooks`, each one named after the moment it runs: `pre-commit`, before creating a commit; `commit-msg`, with the message already written; `pre-push`, before a push. Git creates that folder with examples:

```bash
ls .git/hooks
```

```text
applypatch-msg.sample		pre-push.sample
commit-msg.sample		pre-rebase.sample
fsmonitor-watchman.sample	pre-receive.sample
post-update.sample		prepare-commit-msg.sample
pre-applypatch.sample		push-to-checkout.sample
pre-commit.sample		sendemail-validate.sample
pre-merge-commit.sample		update.sample
```

They are examples and they don't run: the ones that end in `.sample` don't have the name of any moment. A hook has to be named exactly like its moment, with no extension, and have execute permission: to activate one of these you remove the `.sample`, as the file itself says.

### Step 2. If the store did it: a pre-commit that prevents committing the .env {fuera}

The store has no hooks: its `.env` isn't uploaded because it is in `.gitignore` ([[gitignore-y-secretos]]). But `.gitignore` doesn't stop you from adding it by force with `git add -f`, and a hook does. This `pre-commit` looks at what is in the staging area (`git diff --cached --name-only` lists its files) and, if `.env` is there, ends with an error. You write it in a `.githooks` folder, outside `.git`, so you can version it:

```bash
mkdir .githooks
cat > .githooks/pre-commit <<'EOF'
#!/bin/sh
if git diff --cached --name-only | grep -qxF .env; then
  echo "pre-commit: .env está en el staging; sácalo con git rm --cached .env"
  exit 1
fi
EOF
chmod +x .githooks/pre-commit
```

`chmod +x` gives it execute permission: without it, Git doesn't run it.

### Step 3. If the store did it: sharing it with the team {fuera}

`.git/hooks` is not versioned: what is there doesn't reach anyone with a push. That is why the hook goes in `.githooks`, which is committed like any folder. In the drawings of this topic, A, B and E are the commits of `main`, and C and D, the ones for the discount, on `descuento`. G is the hook's commit:

```bash
git add .githooks
git commit -m "chore: hook que impide confirmar el .env"
```

```text
[main 3acefe4] chore: hook que impide confirmar el .env
 1 file changed, 5 insertions(+)
 create mode 100755 .githooks/pre-commit
```

```text grafo
      C---D       descuento
     /
A---B---E---G     main ← HEAD
```

Each person tells Git, once in their copy, to look for the hooks there. The configuration is not versioned: it belongs to each repository.

```bash
git config core.hooksPath .githooks
```

Now you try to commit the `.env`, added by force:

```bash
git add -f .env
git commit -m "chore: configuración local"
```

```text
pre-commit: .env está en el staging; sácalo con git rm --cached .env
```

The message is the one from the hook's `echo`, and the commit wasn't created: `main` is still at G.

```bash
git log --oneline -1
```

```text
3acefe4 (HEAD -> main) chore: hook que impide confirmar el .env
```

### Step 4. If the store did it: skipping it {fuera}

`--no-verify` makes `git commit` not run the `pre-commit` or the `commit-msg`:

```bash
git commit --no-verify -m "chore: configuración local"
```

```text
[main 1720338] chore: configuración local
 1 file changed, 3 insertions(+)
 create mode 100644 .env
```

Commit H was created with the `.env` inside. That is why a hook is not a guarantee: it is a help on your machine, and anyone who wants to skips it.

```text grafo
      C---D           descuento
     /
A---B---E---G---H     main ← HEAD
```

### Step 5. Continuous integration runs the checks again

Continuous integration runs on a server, on every pull request or every push to the shared repository, and it doesn't depend on what each person has on their machine. With a protected branch ([[rama-protegida]]), GitHub can require that its checks pass before a change is integrated into `main`: that one is mandatory. Each check goes where it makes sense:

- **Before the commit (`pre-commit`):** what is fast and only about what is in the staging area, like the format of the files or a `.env` that must not get in. Seconds.
- **When writing the message (`commit-msg`):** that it follows Conventional Commits ([[conventional-commits]]).
- **Before the push (`pre-push`):** the quick tests.
- **In continuous integration, on every pull request:** everything that matters, again, and mandatory. In the store, `uv run pytest` ([[pytest-y-testclient]]).

## interview

A hook is a program that Git runs on my machine at a specific moment, like `pre-commit` before creating a commit, `commit-msg` with the message or `pre-push` before a push. I use them for quick feedback: the format of what is in the staging area or the format of the message. `.git/hooks` is not versioned, so they are shared with `core.hooksPath` and a versioned folder, or with a tool. Since they are skipped with `--no-verify`, everything that matters is repeated in continuous integration, which runs on a server on every pull request and is mandatory because of the protected branch rule.

## myths

- **"With hooks I don't need continuous integration."** Hooks belong to each machine and are skipped with `--no-verify`, as in step 4. Continuous integration is the only check that nobody can skip.
- **"Hooks are uploaded with the repository."** What is in `.git/hooks` is not versioned. To share them you have to keep them in a versioned folder and have each person set `core.hooksPath`, as in step 3.
- **"If the hook passes, the change is fine."** The hook only checks what its program looks at, and only on that machine: the one in step 2 looks at whether `.env` is in the staging area, nothing else. Whether the change works is what the continuous integration tests tell you.

## team

- Fast hooks, of a few seconds, and only about what is in the staging area: if they are slow, the team gets used to `--no-verify` and they stop being useful.
- To share them there are tools that install them in each copy: in Python, pre-commit, installed with pip; in JavaScript projects, Husky; and Lefthook, for any language.
- Everything that matters is repeated in continuous integration, and the protected branch requires it to pass before integrating into `main`.
