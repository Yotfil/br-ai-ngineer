---
title: ".gitignore, tracked files and secrets pushed by mistake"
short: ".gitignore & secrets"
summary: ".gitignore only stops new files from being tracked. A secret that reached a published commit is assumed compromised: change the key first."
concepts:
  gitignore:
    name: .gitignore
    aliases:
      - git rm --cached
      - check-ignore
      - tracked file
      - archivo rastreado
  secreto-filtrado:
    name: leaked secret
    aliases:
      - secreto filtrado
      - rotate the key
      - git filter-repo
exercises:
  - type: choice
    prompt: Quick question
    items:
      - q: You added `.env` to `.gitignore`, but `git status` still shows it as modified. What do you do?
        options:
          - "`git rm --cached .env` and a commit"
          - "`git check-ignore -v .env`"
          - Save `.gitignore` again
          - "`git rm .env` and a commit"
        answer: 0
        why: "`.gitignore` doesn't affect files Git already tracks. `git rm --cached` takes `.env` out of the staging area and leaves the file on disk; with the commit, Git stops tracking it. `check-ignore` only tells you which rule ignores a file, saving `.gitignore` again changes nothing, and `git rm` without `--cached` also deletes your file."
      - q: "`.gitignore` has no effect on…"
        options:
          - New files
          - The `.venv/` folder
          - Files Git already tracks
          - Files whose name starts with a dot
        answer: 2
        why: "It only stops Git from starting to track files it doesn't track yet. To stop tracking one that is already in the repository you need `git rm --cached`. `.venv/` is one of its rules in the store, and a name that starts with a dot, like `.env`, is ignored just like any other."
      - q: A secret reached a commit that is already on the remote. What do you do first?
        options:
          - Clean the history with `git filter-repo`
          - Delete the file and make a commit
          - Change the key at the provider
          - Make the repository private
        answer: 2
        why: "You have to assume the key has been seen: the only thing that makes it worthless is changing it. Deleting it in a new commit leaves it in the history, cleaning the history doesn't reach the copies that already exist, and a private repository is seen by everyone who has access."
---

## definition

**`.gitignore`** is a file with rules that tell Git which new files it shouldn't look at: the ones that match don't show up in `git status` or get added by `git add .`. It only works for files Git doesn't track yet; one that is already in the repository (a *tracked* file) stays tracked even if a rule names it, and to stop tracking it you need `git rm --cached`. A **leaked secret** is a key or a password that reached a published commit: it's assumed to have been seen, and the first thing to do is change it in the service it gives access to.

## analogy

`.gitignore` is a sign on the warehouse door that says "we don't accept more boxes of this kind" (new files that match a rule): it doesn't take out the boxes that are already inside (the files Git already tracks). And if you put your house key in a box that you already sent as a copy to twenty people (a commit pushed to the remote and to every clone), the urgent thing is to change the lock (the key), not to go looking for the copies.

## problem

The store keeps the database password and the key that signs the tokens in `.env` ([[settings]]), and it doesn't push it to the repository. If the file reaches a commit that gets pushed, deleting it in a new commit isn't enough: it's still in the history, in every clone and in what the server keeps. That's why a secret that reached a published commit is assumed compromised: first the key is changed, and only afterwards do you think about the history.

## code:example

### Step 1. .gitignore tells Git which new files not to look at

You have the store's `.env` in `tienda-api/`, with its example values. Git doesn't show it:

```bash
git status -s
```

`git status -s` prints nothing, even though `.env` is a new file for Git. `git check-ignore -v` says which rule ignores it:

```bash
git check-ignore -v .env
```

```text
.gitignore:2:.env	.env
```

It's the rule on line 2 of `.gitignore`, `.env`, which has been there since the store's first commit. Line 1 is `.venv/`, the Python environment folder.

### Step 2. It doesn't affect what is already tracked

Suppose `.env` reached a commit anyway: you added it with `git add -f`, which forces adding an ignored file, you committed it and pushed it. In this topic's drawings, A, B and E are the commits on `main`, and C and D, the discount ones, are on `descuento`. G is the commit that added `.env`:

```text grafo
      C---D       descuento
     /
A---B---E---G     main ← HEAD
              origin/main
```

Afterwards you changed the database password in your `.env`:

```bash
git status -s
```

```text
 M .env
```

Now `.env` shows up as modified, even though `.gitignore` names it: Git already tracks it, and the rule doesn't change that.

### Step 3. Stop tracking it without deleting it

`git rm --cached` takes it out of the staging area and leaves the file on disk:

```bash
git rm --cached .env
```

```text
rm '.env'
```

```bash
git status -s
```

```text
D  .env
```

`D` in the left column: the next commit removes it from the repository. The file is still on your disk:

```bash
ls .env
```

```text
.env
```

```bash
git commit -m "chore: dejar de versionar .env"
```

```text
[main 95663af] chore: dejar de versionar .env
 1 file changed, 3 deletions(-)
 delete mode 100644 .env
```

H is that commit, and from here `.gitignore` ignores your `.env` again.

```text grafo
      C---D       descuento
     /
A---B---E---G     origin/main
             \
              H   main ← HEAD
```

### Step 4. That doesn't remove it from history

`git log` with `--` and a file lists the commits that touched it:

```bash
git log --oneline -- .env
```

```text
95663af (HEAD -> main) chore: dejar de versionar .env
5cfb403 (origin/main) chore: configuración local
```

The one on top, H, is the one that removed it. G, the one that added it, is still in the history, and so is the file. `git show` with a commit, a colon and a path shows that file as it was in that commit; `HEAD~1` is G:

```bash
git show HEAD~1:.env
```

```text
DATABASE_URL=postgresql+psycopg://tienda:clave-de-ejemplo@localhost:5432/tienda
SECRET_KEY=clave-secreta-de-ejemplo-de-32-bytes
CORS_ORIGINS=["https://app.tienda.co","http://localhost:4200"]
```

The old password and the token key are still there, in your repository and on the remote, because G was pushed, and in the clone of anyone who has fetched it.

### Step 5. If it happens to you: I pushed a secret

The order matters:

1. **Change the key, now.** In the service it gives access to: the database, the tokens' provider. It's the only thing that protects you, because you have to assume someone saw it. With the key changed, the old one is useless, and according to GitHub's documentation, in general you no longer need to rewrite the history.
2. **Stop tracking the file,** as in step 3, with its rule in `.gitignore`.
3. **Clean the history only if needed,** when what leaked can't be changed, like personal data. It's done with `git filter-repo`, a separate tool that doesn't come with Git, in a fresh clone, and then the clean history is published with a forced push of all the branches. Every hash from the secret's commit onwards changes, so the team has to coordinate: each person throws away their clone and clones again, because a `git pull` and a `git push` from an old copy push it up again.
4. **Ask the platform to clean up its side.** Even so, the commit is still visible on GitHub to anyone who knows its hash, and in the pull requests that mention it: GitHub Support removes it, and only if changing the key isn't enough.

```bash sin-ejecutar
# removes .env from the whole history
git-filter-repo --sensitive-data-removal --invert-paths --path .env
# replaces all the remote's branches and tags
git push --force --mirror origin
```

## bad

```bash sin-ejecutar
git rm .env
git commit -m "chore: quitar .env"
git push
```

You delete the file and push the commit, and you consider the problem solved. The key is still in G, in plain view of anyone with access to the repository, and it still works: nobody changed it. And `git rm` without `--cached` also deleted your `.env`.

## good

```bash sin-ejecutar
# 1. change the key in the service it gives access to (outside Git)
# 2. stop tracking the file, without deleting it
git rm --cached .env
git commit -m "chore: dejar de versionar .env"
git push
```

First the key is changed: what protects you is that the old one stops working. Then you stop tracking the file and push that commit. The history is cleaned only if what leaked can't be changed, as in step 5.

## interview

`.gitignore` only stops Git from tracking new files; if the file was already in the repository, I do `git rm --cached` and a commit, and the file stays on my disk. If a secret was pushed, the first thing is to change the key, because you have to assume someone saw it: deleting it in a new commit isn't enough, it's still in the history and in every clone. With the key changed, in general you don't need to rewrite the history; if you have to, it's with `git filter-repo`, a coordinated forced push and the team cloning again. To prevent it: a versioned `.env.example`, `.env` in `.gitignore` from the first commit, a secret scanner in a hook and the platform's push protection.

## myths

- **"Adding it to `.gitignore` stops it from being pushed."** If it was already tracked, no: in step 2, `.gitignore` names `.env` and Git shows it as modified. You need `git rm --cached` and a commit.
- **"`git rm` deletes it from the history."** It only removes it from the new commit onwards: in step 4, `git show` shows the whole file as it was in G.
- **"If the repository is private, nothing happens."** Everyone with access has it, the tools connected to the repository and every clone, including the one on a lost laptop. You change the key anyway.

## team

- Prevention, before it happens: a versioned `.env.example`, with the variable names and fake values; `.env` in `.gitignore` from the first commit; a secret scanner in a hook before the commit (explained in the next topic, [[hooks-y-ci]]), such as gitleaks; and GitHub's push protection, which rejects a push that carries a secret before it reaches the repository.
- A written "leaked secret" runbook, with the steps and who to notify, so nobody improvises in a hurry.
