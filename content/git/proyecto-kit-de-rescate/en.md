---
title: "Project: rescue kit"
summary: "Six Git accidents in the store's repository and how to get out of each one without losing work."
---

## context

Six accidents that happen on any team, and how to get out of each one without losing work, in the store's repository, `tienda-api/`. Each part starts with the accident already done: the comment of its first block says which branch you are on and what has just happened, and the note says what not to do and in which topic it is studied. The parts don't follow one another: each one starts again from the store's repository. The seventh accident, pushing a secret, has its own step in [[gitignore-y-secretos]], because the first thing to do is not done with Git.

## walkthrough

### Part 1. I committed on the wrong branch

```bash
# in tienda-api/, on main, with a commit meant for a branch
git log --oneline -2
```

```text
6745683 (HEAD -> main) feat(pedidos): registrar cada cálculo del total
f2e6e9b feat(core): decorador registrar
```

You committed the decorator on `calcular_total` to `main`, but it was meant for a branch of its own, and you haven't pushed it yet. You take it to its branch and send `main` back to E:

```bash
git branch feat/registrar   # a new branch at that commit
git reset --keep HEAD~1     # main goes back one commit
git switch feat/registrar
```

```text
Switched to branch 'feat/registrar'
```

```bash
git log --oneline -1 main
```

```text
f2e6e9b (main) feat(core): decorador registrar
```

The commit is now on `feat/registrar`, and `main` is back at E. `--keep` doesn't move the branch if that would overwrite uncommitted changes, unlike `--hard` ([[deshacer-cambios]]). If you had already pushed `main`, don't use `reset`: undo the commit on `main` with `git revert` and take it to your branch with `git cherry-pick` ([[cherry-pick-y-stash]]).

### Part 2. I lost commits after a reset --hard

```bash
# in tienda-api/, on descuento, after git reset --hard HEAD~2
git reflog -3
```

```text
328b2d1 (HEAD -> descuento) HEAD@{0}: reset: moving to HEAD~2
f671a8a HEAD@{1}: checkout: moving from main to descuento
f2e6e9b (main) HEAD@{2}: commit: feat(core): decorador registrar
```

```bash
git branch rescate 'HEAD@{1}'
git log --oneline -2 rescate
```

```text
f671a8a (rescate) feat(pedidos): descuento desde 100000
c43326f feat(pedidos): crear_descuento
```

The reflog keeps where HEAD has been: `HEAD@{1}` is where you were before the `reset`, at D ([[reflog]]). The `rescate` branch reaches C and D again, and from there you can put `descuento` back with `git reset --hard rescate`. What was never committed or added to the staging area can't be recovered this way: the reflog only knows commits.

### Part 3. The rebase was left halfway

```bash
# in tienda-api/, on descuento, with a stopped git rebase main
git status
```

```text
interactive rebase in progress; onto f386dee
Last commands done (2 commands done):
   pick c43326f # feat(pedidos): crear_descuento
   pick f671a8a # feat(pedidos): descuento desde 100000
No commands remaining.
You are currently rebasing branch 'descuento' on 'f386dee'.
  (fix conflicts and then run "git rebase --continue")
  (use "git rebase --skip" to skip this patch)
  (use "git rebase --abort" to check out the original branch)
[...]
```

`git status` tells you what is happening: a rebase of `descuento` onto `main` that has stopped, and what you can do (the output goes on with the file in conflict). Even though it says `interactive`, it is the usual `git rebase main`. To go back to how you were before starting:

```bash
git rebase --abort
git log --oneline -1
```

```text
f671a8a (HEAD -> descuento) feat(pedidos): descuento desde 100000
```

`descuento` is back at D, as before the rebase ([[rebase]]). The other way out is to finish it: resolve the conflict, `git add` and `git rebase --continue` ([[conflictos]]). What you shouldn't do in the middle of a rebase is commit other things or switch branches: they confuse the state.

### Part 4. I made a merge I shouldn't have

```bash
# in tienda-api/, on main, right after git merge descuento
git log --oneline -1
```

```text
b5a81d8 (HEAD -> main) Merge branch 'descuento'
```

If the merge hasn't been pushed yet, `ORIG_HEAD` keeps where `main` was before it ([[merge]]):

```bash
git reset --hard ORIG_HEAD
```

```text
HEAD is now at f2e6e9b feat(core): decorador registrar
```

If it has already been pushed, history is not rewritten: `git revert -m 1` creates a commit that undoes the merge, and `-m 1` says the good side is the first parent, `main` ([[deshacer-cambios]]). Here, the same merge already pushed to the remote:

```bash
# in tienda-api/, on main, with the merge already pushed
git revert -m 1 --no-edit HEAD
```

```text
[main 1922832] Revert "Merge branch 'descuento'"
 Date: Sat Oct 10 10:02:00 2026 +0000
 1 file changed, 1 insertion(+), 12 deletions(-)
```

After that, `git push`. If someday you want to integrate `descuento` again, revert this revert first: otherwise, Git thinks those commits are already integrated and doesn't bring them in again.

### Part 5. I deleted a branch that wasn't merged

```bash
# in tienda-api/, on main
git branch -D descuento
```

```text
Deleted branch descuento (was f671a8a).
```

With `-D`, Git deletes the branch even if it isn't integrated. But the commits are still there, and the output says where the branch was: `f671a8a`.

```bash
git branch descuento f671a8a
git log --oneline -1 descuento
```

```text
f671a8a (descuento) feat(pedidos): descuento desde 100000
```

The branch points at D again ([[ramas-y-head]]). If you didn't copy the hash, you find it in the reflog ([[reflog]]). It works as long as the reflog has not forgotten it: by default, 30 days for a commit that no branch reaches anymore.

### Part 6. A force push deleted a teammate's commits

```bash
# in tienda-api/, on descuento: you ran git push --force
# and Diego's commit H is no longer on the remote
cd ../diego   # the rescue is from Diego's copy
git fetch origin
```

```text
remote: Enumerating objects: 9, done.
remote: Counting objects: 100% (9/9), done.
remote: Compressing objects: 100% (5/5), done.
remote: Total 5 (delta 1), reused 0 (delta 0), pack-reused 0 (from 0)
Unpacking objects: 100% (5/5), 594 bytes | 594.00 KiB/s, done.
From ../tienda-api
 + 9c81b70...3867b83 descuento  -> origin/descuento  (forced update)
```

`forced update`: the remote has another `descuento`, the one from your force push, without H. Diego's `descuento` still has it, and he pushes it again:

```bash
git push --force-with-lease origin descuento
```

```text
Enumerating objects: 14, done.
Counting objects: 100% (14/14), done.
Delta compression using up to 14 threads
Compressing objects: 100% (10/10), done.
Writing objects: 100% (10/10), 1.04 KiB | 1.04 MiB/s, done.
Total 10 (delta 2), reused 0 (delta 0), pack-reused 0 (from 0)
To ../tienda-api.git
 + 3867b83...9c81b70 descuento -> descuento (forced update)
```

The remote has H again ([[remotos]]); you redo your message change, the `--amend`, on top after bringing the branch in. The server doesn't have your reflog: the rescue depends on someone keeping the commits in their copy. So that it doesn't happen again, the shared branch is protected against force pushes, and if you have to force, `--force-with-lease`.
