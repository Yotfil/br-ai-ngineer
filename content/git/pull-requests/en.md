---
title: "Pull requests, Conventional Commits and protected branches"
short: Pull requests
summary: "A pull request proposes merging a branch, with review and automated checks. Conventional Commits gives the messages a shape."
concepts:
  pull-request:
    name: pull request
    aliases:
      - PR
      - merge request
      - code review
      - revisión de código
  conventional-commits:
    name: Conventional Commits
    aliases:
      - feat
      - fix
      - commit message
      - mensaje de commit
  rama-protegida:
    name: protected branch
    aliases:
      - rama protegida
      - branch protection
      - CODEOWNERS
exercises:
  - type: classify
    prompt: Which type does the message of each change use?
    categories:
      - feat
      - fix
      - refactor
    items:
      - text: A change that adds the discount for large orders to the store.
        category: feat
        why: "It's a new feature for whoever uses the store: `feat`, which bumps the minor version."
      - text: A change that fixes a total that was calculated wrongly.
        category: fix
        why: "It fixes a bug: `fix`, which bumps the patch."
      - text: A change that makes `calcular_total` add up without creating the list, with the same result.
        category: refactor
        why: "It changes how the code is written without changing what it does: `refactor`, which is neither a feature nor a fix."
      - text: A change that puts the `registrar` decorator on `calcular_total`, so that every calculation is recorded in the log.
        category: feat
        why: "It adds something that wasn't there before, the record of every calculation: `feat`."
  - type: choice
    prompt: Quick question
    items:
      - q: "`main` moved forward after your `descuento` branch was created. You want to see only the changes `descuento` made, as the pull request will show them. What do you use?"
        options:
          - "`git diff --stat main..descuento`"
          - "`git diff --stat main...descuento`"
          - "`git log --oneline descuento..main`"
          - "`git diff --staged`"
        answer: 1
        why: "With three dots, `git diff` compares `descuento` with the common base of the two branches: only what the branch did. With two dots it compares the two tips, and what `main` added later shows up as if the branch removed it. `descuento..main` lists the commits of `main` that the branch doesn't have, and `--staged`, what is in the staging area."
---

## definition

Three ideas work together so that changes reach `main` properly:

- **A pull request** is a proposal to merge a branch, which another person reviews and automated checks verify before the merge. It isn't part of Git, but of the platform: GitHub calls it that, and GitLab calls it a merge request.
- **Conventional Commits** is a way of writing commit messages, `type(scope): description`, that makes the history easy to read and makes it possible to calculate the next version.
- **A protected branch** is a branch, like `main`, with rules set by the platform: for example, that it can only be merged into through a pull request, with an approval and with the automated checks green.

## analogy

A pull request is the review of an article before publishing it: the automated checks are the spell checker, and the reviewer is the colleague who knows the subject. Nobody reviews an eighty-page article in depth; a four-page one, yes (a small pull request). The rules of the protected branch are the magazine's: nothing is published without that review.

## problem

Without rules, `main` gets direct pushes, pull requests of thousands of lines approved in a minute and messages like "changes". A small pull request, with one purpose and reviewed calmly, lets fewer errors through and spreads what each person knows; messages with the same format tell what changed without opening the code; and a protected branch turns those agreements into rules that nobody can skip by accident.

## code:example

### Step 1. A pull request belongs to the platform, not to Git

You are on `descuento`, which you already pushed to the remote ([[remotos]]): it has C and D, the two commits of the discount for large orders, on top of B. In the store, every change gets into `main` like this: you open a pull request for your branch, the automated checks run the verifications, another person reviews and, when they approve it, it is merged with squash ([[merge-rebase-squash]]). Git has no pull requests: you open them on the GitHub page or with its terminal tool, `gh`, which isn't run here because it needs an account:

```bash sin-ejecutar
gh pr create --fill   # opens the pull request for your branch, with the title and description from your commits
```

`--fill` takes the title and the description from the commits of the branch.

### Step 2. What goes into the pull request

The commits that go in are the ones on your branch that `main` doesn't have, and `git log` lists them with the two-dot range ([[merge]]):

```bash
git log --oneline main..descuento
```

```text
f671a8a (HEAD -> descuento, origin/descuento) feat(pedidos): descuento desde 100000
c43326f feat(pedidos): crear_descuento
```

The changes in the files, on the other hand, are looked at with three dots. `git diff --stat main...descuento` compares `descuento` with the common base of the two branches, B ([[merge-base]]), so it shows only what the branch did:

```bash
git diff --stat main...descuento
```

```text
 app/pedidos/service.py | 13 ++++++++++++-
 1 file changed, 12 insertions(+), 1 deletion(-)
```

With two dots, `git diff` compares the two tips as they are, and `main` has E, which arrived after the branch was created:

```bash
git diff --stat main..descuento
```

```text
 app/core/__init__.py   |  0
 app/core/registro.py   | 12 ------------
 app/pedidos/service.py | 13 ++++++++++++-
 3 files changed, 12 insertions(+), 13 deletions(-)
```

The files in `app/core`, which E added, show up as if the branch deleted them, even though `descuento` never touched them. That is why a pull request shows the change with three dots: it's what gets merged.

### Step 3. Conventional Commits: type(scope): description

The messages in the example history already follow Conventional Commits:

```bash
git log --oneline --all
```

```text
f2e6e9b (origin/main, main) feat(core): decorador registrar
f671a8a (HEAD -> descuento, origin/descuento) feat(pedidos): descuento desde 100000
c43326f feat(pedidos): crear_descuento
328b2d1 feat(pedidos): calcular el total
bce4b0e chore: estructura inicial de la tienda
```

Each message starts with a type, in parentheses the part of the store it touches (the scope, optional) and, after the colon, what it does. The most used types:

- `feat`: a new feature. It bumps the minor version.
- `fix`: fixes a bug. It bumps the patch.
- `refactor`, `docs`, `test`, `chore`, `perf`, `build`, `ci` and `style`: changes that are neither one nor the other, such as rewriting code without changing what it does (`refactor`) or maintenance tasks (`chore`).
- A `!` after the type or the scope (`feat(pedidos)!: …`) marks a breaking change, which bumps the major version.

Major, minor and patch versions are those of semantic versioning ([[semver]]), which is explained in the next topic. With messages like these, a tool can read the history and decide the number of the new version on its own.

### Step 4. Protected branches: what is required before merging

A protected branch is a rule of the platform, not of Git. On GitHub, for `main` you can require, among other things:

- That everything goes in through a pull request, with a number of approvals, and that an approval is dismissed if new commits arrive afterwards.
- That the automated checks are green before the merge.
- That the people responsible for each part of the code review, declared in a `CODEOWNERS` file: GitHub asks them for the review when a pull request touches their area.
- That pull requests go through a merge queue, which before merging each one checks its changes on top of the latest `main` and on top of those already in the queue, so that `main` doesn't break.
- That nobody does a force push or deletes the branch.

The store's `main` is protected like this: it admits no direct push or force push, and it only changes through a pull request.

## bad

```text
#57 feat: descuento, registro y suma sin lista
    app/core/__init__.py
    app/core/registro.py
    app/pedidos/service.py
```

A single pull request with three changes that have nothing to do with each other, approved with an "LGTM". The more things it mixes, the less thoroughly it is reviewed: errors get through, nobody learns how each part works, and if something fails later, all three have to be undone at once.

## good

```text
#57 feat(pedidos): descuento desde 100000
#58 feat(core): decorador registrar
#59 refactor(pedidos): sumar sin crear la lista
```

Three small pull requests, one per purpose, that are reviewed in minutes and can each be merged and deployed on their own. Their titles are Conventional Commits messages, and with squash each one ends up in `main` as a single commit.

## interview

A good pull request is small, has a single purpose and arrives with tests and with the automated checks green. On the team I protect `main`: it's only merged into through a pull request, with at least one approval that is dismissed if new commits arrive, with the checks required, without force push and with a single merge method. I use Conventional Commits, type, scope and description, because it makes the history readable and makes it possible to automate the changelog and the version: `fix` bumps the patch, `feat` the minor and a breaking change the major. If a feature is big, I split it into several pull requests.

## myths

- **"More approvals means more quality."** More approvals usually mean more waiting. Quality comes from small pull requests, from tests and from having the review done by someone who knows that part of the code.
- **"The pull request is for finding errors."** It also serves to share context, so that more than one person knows how each part works, and to keep a coherent design. Errors are better found by tests.
- **"The pull request is part of Git."** It belongs to the platform (step 1): Git only knows about branches and commits, and GitHub or GitLab add on top the proposal, the review and the rules of the protected branch.

## team

- A pull request template in the repository, with what changes, why and how to test it: GitHub puts it in the description of every new pull request.
- A size goal (for example, a few hundred lines at most) and a response time for the review (for example, the same day).
- Check the format of the messages with a hook, a program that Git runs when you make the commit, and again in the automated checks, so that the convention doesn't depend on memory. Hooks are explained in a later topic of the track ([[hook]]).
- Rotate who reviews: that way the knowledge of each part doesn't stay with a single person.
