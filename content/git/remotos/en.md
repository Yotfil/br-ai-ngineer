---
title: "Remotes: fetch, pull, push and force"
short: Remotes
summary: "A remote is another named repository. fetch brings what's new without touching your branches, pull also integrates it, push uploads yours."
concepts:
  remoto:
    name: remote
    aliases:
      - remoto
      - git remote
      - upstream
      - fork
  fetch:
    name: git fetch
    aliases: []
  pull:
    name: git pull
    aliases:
      - pull --rebase
  rama-de-seguimiento:
    name: remote-tracking branch
    aliases:
      - rama de seguimiento remoto
      - origin/main
      - tracking
      - ahead
      - behind
  force-with-lease:
    name: push --force-with-lease
    aliases:
      - force push
      - push --force
      - --force-if-includes
exercises:
  - type: choice
    prompt: Quick question
    items:
      - q: You want to see what your teammates pushed to `main` without touching your branch. What do you do?
        options:
          - "`git pull`"
          - "`git fetch` and then `git log --oneline main..origin/main`"
          - "`git pull --rebase`"
          - "`git push`"
        answer: 1
        why: "`git fetch` brings what's new and only moves `origin/main`, and the range `main..origin/main` lists what arrived and you don't have. `git pull`, with or without `--rebase`, also integrates it into your branch, and `git push` uploads yours."
      - q: You rebased a branch that was already on the remote, and `git push` is rejected. What do you do?
        options:
          - "`git push --force`"
          - "`git push --force-with-lease`"
          - "`git pull` and then `git push`"
          - Delete the branch on the remote and push it again
        answer: 1
        why: "`--force-with-lease` pushes the rewritten branch only if the remote is still where you last saw it; if someone pushed something, it refuses. `--force` would overwrite it without warning, and a `git pull` would mix the old history with the new one."
      - q: "`origin/main` is…"
        options:
          - The remote's `main` branch, in real time
          - A local copy of where `main` was on the remote at your last fetch
          - Another name for your `main` branch
          - The original repository's branch, when you work with a fork
        answer: 1
        why: "It's a remote-tracking branch: Git moves it when it talks to the remote (`git fetch`, `git pull`, `git push`), so it can be out of date. To ask the remote how it is right now, `git ls-remote`."
---

## definition

A **remote** is another repository, with a name, that yours exchanges commits with; the main one is called `origin` by convention. `git fetch` brings what's new from it and updates the **remote-tracking branches**, like `origin/main`, which are your copy of where its branches were, without touching yours. `git pull` is a `git fetch` plus integrating what arrived into your branch, and `git push` uploads your commits.

## analogy

`git fetch` is picking up the letters from the mailbox and leaving them unopened on the table (the new commits arrive, and your branches don't change). `git pull` is picking them up and filing them in your folder in one go (it integrates them into your branch). `origin/main` is a photo of the mailbox the last time you went: it's not the live mailbox.

## problem

Working in a team means exchanging commits with a shared repository, and almost all the scares come from confusing what you have with what's there. `origin/main` can be out of date; `git pull` integrates without asking you; and a force push replaces the remote's branch with yours, even if someone pushed something you didn't see. Knowing what each command does, and fetching and looking before integrating or forcing, avoids losing someone else's work.

## code:example

### Step 1. A remote is another named repository

In this topic's drawings, A, B and E are the commits on `main`: the initial structure, `calcular_total` and the `registrar` decorator. C and D, the ones that add the discount for large orders, are on `descuento`, which only exists in your repository.

```text grafo
      C---D   descuento
     /
A---B---E     main ← HEAD
              origin/main
```

Your repository has a remote, `origin`, and `git remote -v` says where it is:

```bash
git remote -v
```

```text
origin	../tienda-api.git (fetch)
origin	../tienda-api.git (push)
```

Here the remote is a folder on your machine, `../tienda-api.git`, next to yours; in a team it would be a GitHub address, and the commands are the same. The two lines say that you fetch from there and push to there. Diego works on another copy of the same remote: what he does between one step and the next is told to you in a sentence, as at work, where you don't see his machine, only what he pushes.

`origin/main` is a **remote-tracking branch**: your copy of where `main` was on the remote the last time you talked to it. `git branch -vv` says which one each of your branches tracks:

```bash
git branch -vv
```

```text
  descuento f671a8a feat(pedidos): descuento desde 100000
* main      f2e6e9b [origin/main] feat(core): decorador registrar
```

`main` tracks `origin/main`, in brackets: it's its *upstream* branch, the remote one it's compared with and that `git pull` fetches from. `descuento` doesn't track any, because you never pushed it. "Upstream" is also, by convention, the name given to the original repository when you work on your own copy of it on GitHub, a *fork*; the store doesn't work with forks.

### Step 2. git push, and why it's sometimes rejected

You made a commit on `main`, G: you put the `registrar` decorator on `calcular_total`, as in [[tres-areas]]. You haven't pushed it yet:

```text grafo
      C---D   descuento
     /
A---B---E     origin/main
         \
          G   main ← HEAD
```

Meanwhile, Diego pushed from his copy a commit, F, that changes `calcular_total` so it sums without creating the list. You don't have it, and when you push G:

```bash
git push
```

```text
To ../tienda-api.git
 ! [rejected]        main -> main (fetch first)
error: failed to push some refs to '../tienda-api.git'
hint: Updates were rejected because the remote contains work that you do not
hint: have locally. This is usually caused by another repository pushing to
hint: the same ref. If you want to integrate the remote changes, use
hint: 'git pull' before pushing again.
hint: See the 'Note about fast-forwards' in 'git push --help' for details.
```

Git refuses (`rejected`): the remote has a commit that you don't have (`fetch first`), and accepting G would leave F out of `main`. The suggestions (`hint:`) say what to do: fetch what's on the remote and integrate it before pushing again.

### Step 3. git fetch brings what's new without touching your branches

```bash
git fetch
```

```text
remote: Enumerating objects: 9, done.
remote: Counting objects: 100% (9/9), done.
remote: Compressing objects: 100% (5/5), done.
remote: Total 5 (delta 2), reused 0 (delta 0), pack-reused 0 (from 0)
Unpacking objects: 100% (5/5), 454 bytes | 227.00 KiB/s, done.
From ../tienda-api
   f2e6e9b..f386dee  main       -> origin/main
```

The first lines count the objects that arrived (the speed of `Unpacking objects` changes on each run); the last one, that `origin/main` advanced from E to F. Your `main` didn't move:

```text grafo
      C---D     descuento
     /
A---B---E---F   origin/main
         \
          G     main ← HEAD
```

`git status -sb` compares your branch with the one it tracks:

```bash
git status -sb
```

```text
## main...origin/main [ahead 1, behind 1]
```

`ahead 1`: you have a commit that the remote doesn't have, G. `behind 1`: the remote has one that you don't, F. To see which ones arrived, `git log --oneline main..origin/main` lists the commits of `origin/main` that aren't in `main` ([[merge]]):

```bash
git log --oneline main..origin/main
```

```text
f386dee (origin/main, origin/HEAD) refactor(pedidos): sumar sin crear la lista
```

`origin/HEAD` says which is the remote's main branch, and this `git fetch` created it, because your repository didn't have it yet.

### Step 4. git pull: fetch and integrate

`git pull` does a `git fetch` and then integrates into your branch what arrived. With the two branches diverged, it doesn't choose for you how:

```bash
git pull
```

```text
hint: You have divergent branches and need to specify how to reconcile them.
hint: You can do so by running one of the following commands sometime before
hint: your next pull:
hint:
hint:   git config pull.rebase false  # merge
hint:   git config pull.rebase true   # rebase
hint:   git config pull.ff only       # fast-forward only
hint:
hint: You can replace "git config" with "git config --global" to set a default
hint: preference for all repositories. You can also pass --rebase, --no-rebase,
hint: or --ff-only on the command line to override the configured default per
hint: invocation.
fatal: Need to specify how to reconcile divergent branches.
```

The suggestions give the three ways, with their configuration: `pull.rebase false` integrates with a merge, `pull.rebase true` with a rebase, and `pull.ff only` accepts only a fast-forward and refuses in this case. A merge here would create a merge commit that only says you brought what was on the remote, and that's why the rebase is usually chosen, which puts your commit on top of what arrived ([[rebase]]). You ask for it with `git pull --rebase`:

```bash
git pull --rebase
```

```text
Successfully rebased and updated refs/heads/main.
```

```text grafo
      C---D         descuento
     /
A---B---E---F       origin/main
             \
              G'    main ← HEAD
```

G' is the copy of G on top of F, with another hash. Now `main` contains everything on the remote, and the push goes through:

```bash
git push
```

```text
Enumerating objects: 9, done.
Counting objects: 100% (9/9), done.
Delta compression using up to 14 threads
Compressing objects: 100% (5/5), done.
Writing objects: 100% (5/5), 511 bytes | 511.00 KiB/s, done.
Total 5 (delta 2), reused 0 (delta 0), pack-reused 0 (from 0)
To ../tienda-api.git
   f386dee..ad24b07  main -> main
```

The first lines are the work of packing and sending the objects: the number of threads in `Delta compression` and the speed of `Writing objects` depend on your machine and change on each push. The last one says the remote's `main` went from F to G'.

```text grafo
      C---D           descuento
     /
A---B---E---F---G'    main ← HEAD
                      origin/main
```

To push a branch for the first time, `-u` also links it with the remote's one, so that afterwards `git push` and `git pull` know where to go:

```bash
git push -u origin descuento
```

```text
Enumerating objects: 14, done.
Counting objects: 100% (14/14), done.
Delta compression using up to 14 threads
Compressing objects: 100% (10/10), done.
Writing objects: 100% (10/10), 1.15 KiB | 1.15 MiB/s, done.
Total 10 (delta 1), reused 0 (delta 0), pack-reused 0 (from 0)
To ../tienda-api.git
 * [new branch]      descuento -> descuento
branch 'descuento' set up to track 'origin/descuento'.
```

### Step 5. Forcing with a safety net: --force-with-lease

You switch to `descuento`, which already tracks `origin/descuento`:

```bash
git switch descuento
```

```text
Switched to branch 'descuento'
Your branch is up to date with 'origin/descuento'.
```

And you change D's message with `--amend`, as in [[reescribir-historia]]:

```bash
git commit --amend -m "feat(pedidos): descuento para pedidos grandes"
```

```text
[descuento d814684] feat(pedidos): descuento para pedidos grandes
 Date: Sun Oct 4 10:00:00 2026 +0000
 1 file changed, 7 insertions(+), 1 deletion(-)
```

D was already on the remote, and D' doesn't come after it: it's another commit in its place. That's why a normal push is rejected:

```bash
git push
```

```text
To ../tienda-api.git
 ! [rejected]        descuento -> descuento (non-fast-forward)
error: failed to push some refs to '../tienda-api.git'
hint: Updates were rejected because the tip of your current branch is behind
hint: its remote counterpart. If you want to integrate the remote changes,
hint: use 'git pull' before pushing again.
hint: See the 'Note about fast-forwards' in 'git push --help' for details.
```

`non-fast-forward` means your branch doesn't contain what's on the remote. `git push --force` would push it anyway and replace the remote's, with whatever it had. `git push --force-with-lease` only forces if the remote's branch is still where you last saw it, that is, at `origin/descuento`. Meanwhile, Diego fetched `descuento` and pushed on top of it a commit, H, that sums without creating the list:

```bash
git push --force-with-lease
```

```text
To ../tienda-api.git
 ! [rejected]        descuento -> descuento (stale info)
error: failed to push some refs to '../tienda-api.git'
```

`stale info`: what you know about the remote is old, because `descuento` is no longer there where you left it. Git refuses, and H is still on the remote. With `--force`, H would have disappeared without warning. What you have to do is fetch it with `git fetch`, look at what arrived and integrate it before pushing again.

### Step 6. If it happens to you: a force push erased a teammate's commits

The remote doesn't keep the commits that a force push leaves out, and the reflog belongs to each copy ([[reflog]]): the rescue depends on someone who still has them in theirs. If Diego had lost H because of a `--force` of yours, in his copy H is still on his `descuento` branch. From there he pushes it again:

```bash sin-ejecutar
# in Diego's copy, which still has H on its descuento branch
git fetch origin
git push --force-with-lease origin descuento
```

The `git fetch` puts his `origin/descuento` where your force push left it, and the push with `--force-with-lease` puts his `descuento`, with H, back on the remote, if nobody pushed anything else in the meantime. Your D' isn't lost, because it's still in your copy: it's integrated later at leisure, without forcing.

## bad

```bash
git push --force
```

```text
Enumerating objects: 14, done.
Counting objects: 100% (14/14), done.
Delta compression using up to 14 threads
Compressing objects: 100% (10/10), done.
Writing objects: 100% (10/10), 1.16 KiB | 1.16 MiB/s, done.
Total 10 (delta 1), reused 0 (delta 0), pack-reused 0 (from 0)
To ../tienda-api.git
 + 9c81b70...3867b83 descuento -> descuento (forced update)
```

You replace the remote's branch with yours (`forced update`): H, the commit that Diego pushed on top of D, disappears from the remote without anyone being told. If nobody else has it, it's lost.

## good

```bash
git push --force-with-lease --force-if-includes
```

```text
To ../tienda-api.git
 ! [rejected]        descuento -> descuento (stale info)
error: failed to push some refs to '../tienda-api.git'
```

Git refuses, because the remote is no longer where you saw it, and H is still there. `--force-if-includes` adds another check: that what's in `origin/descuento` is integrated into your branch. It protects you if something did a `git fetch` on its own, like some editors, and left `origin/descuento` up to date without you looking at it.

## interview

`git fetch` downloads what's new from the remote and updates the tracking branches, like `origin/main`, without touching my work; `git pull` does that and also integrates into my branch, with merge or with rebase depending on the configuration. I prefer to fetch and look at what arrived before integrating. `origin/main` is not the live remote, but my copy from the last fetch; to ask the server I use `git ls-remote`. `origin` is by convention the main remote, and `upstream`, in a fork workflow, the original repository; "upstream" is also the remote branch that my branch tracks. If I have to force a push after rewriting, I use `--force-with-lease`, which refuses if someone pushed something I didn't see, and never a bare `--force`, which overwrites it.

## myths

- **"`origin/main` is the live remote."** It's your copy of where `main` was the last time you talked to the remote. In step 2 it was still at E even though Diego had already pushed F: it only advanced with the `git fetch` of step 3.
- **"`git pull` is always safe."** It integrates into your branch what arrived: with merge it creates a merge commit, with rebase it copies your local commits, and there can be conflicts. With diverged branches and no configuration, Git doesn't even choose (step 4). First `git fetch`, and look at what arrives.
- **"`git branch -a` shows the branches that are on the server now."** It shows your branches and your remote-tracking branches, which are those of the last fetch. What is on the server now is told by `git ls-remote`.

## team

- Protected `main`: no force push and no direct push. Protected branches are explained in a later topic of the track ([[rama-protegida]]).
- Never a bare `--force`. A team alias for the safe form: `git config --global alias.pushf "push --force-with-lease --force-if-includes"`, and `git pushf` in its place.
- `fetch.prune true`, so that `git fetch` deletes the tracking branches of branches that no longer exist on the remote, and `push.autoSetupRemote true`, so that the first push of a new branch links it with the remote's one without typing `-u`.
