---
title: "Rewriting history: commit --amend and interactive rebase"
short: Rewriting history
summary: "commit --amend replaces the last commit, and interactive rebase lets you edit, combine or remove several. Both create new commits."
concepts:
  amend:
    name: commit --amend
    aliases:
      - enmendar
  rebase-interactivo:
    name: interactive rebase
    aliases:
      - rebase interactivo
      - rebase -i
      - reword
      - drop
  fixup:
    name: fixup
    aliases:
      - --fixup
      - --autosquash
      - squash
exercises:
  - type: choice
    prompt: Quick question
    items:
      - q: Your last commit, which you haven't pushed yet, has a mistake in its message. What do you do?
        options:
          - "`git revert HEAD`"
          - "`git commit --amend`"
          - "`git commit --fixup=HEAD`"
          - "`git reset --hard HEAD~1`"
        answer: 1
        why: "`--amend` replaces the last commit with a new one with the corrected message, and since nobody else has it, rewriting it bothers no one. `git revert` would add a commit that undoes the change, `--fixup` fixes the content and leaves the message as it is, and `reset --hard` would remove the commit and its change."
      - q: You want to combine four `wip` commits from your branch into one before asking for a review. What do you do?
        options:
          - "`git commit --amend` four times"
          - "`git rebase -i`, with `fixup` on three of them"
          - "`git commit --fixup` for each one"
          - "`git reset --hard HEAD~4`"
        answer: 1
        why: "In the interactive rebase list, `fixup` combines each commit with the one above it, and the four end up as one. `--amend` only replaces the last one, `--fixup` creates new commits instead of combining the ones that exist, and `reset --hard` would remove all four with their changes."
      - q: Which of these commands does not rewrite history?
        options:
          - "`git commit --amend`"
          - "`git rebase -i`"
          - "`git revert`"
          - "`git reset --hard HEAD~1`"
        answer: 2
        why: "`git revert` only adds a new commit that undoes another one, and what was there stays the same. `--amend` and interactive rebase create new commits in place of the ones they touch, and `reset --hard` removes commits from the branch."
---

## definition

Rewriting history is changing commits you already made, and Git does it in only one way: it creates new commits in their place.

- **`git commit --amend`** replaces the last commit with another one, with the message or the content corrected.
- **Interactive rebase** (`git rebase -i`) opens a list with several commits from your branch, and in it you decide what to do with each one: keep it, change its message, combine it with another or remove it.

## analogy

It's proofreading the draft before handing it in: combining two paragraphs (two commits into one), fixing a heading (the message) or removing one that was unnecessary (a commit). What you already printed and handed out (what your team already has) isn't fixed this way: you publish an errata note, which in Git is a new commit.

## problem

A branch with commits like "wip" or "now it works" is hard to review, because it doesn't say what each step does, and it's almost useless later to the tools that search for the commit where a bug appeared, which are explained in a later topic of the track ([[bisect-blame-y-log]]). Cleaning it up before asking for a review leaves a history that tells what was done and why. The price is that all this rewrites: every commit you touch changes its hash, and so do all the ones that come after it ([[hash-de-git]]). That's why it's done on your branch and before others have it; what is already on a shared branch is fixed with a new commit, like `git revert` ([[deshacer-cambios]]).

## code:example

### Step 1. commit --amend: another message for the last commit

In this topic's drawings, A, B and E are the commits on `main`: the initial structure, `calcular_total` and the `registrar` decorator. C and D, the ones that add the discount for large orders, are on `descuento`, which is the branch you're on.

```text grafo
      C---D   descuento ← HEAD
     /
A---B---E     main
```

You want D's message to say what the discount is for, and not only from what amount. `--amend` with `-m` replaces the last commit with one with the new message:

```bash
git commit --amend -m "feat(pedidos): descuento para pedidos grandes"
```

```text
[descuento 836f6a9] feat(pedidos): descuento para pedidos grandes
 Date: Sun Oct 4 10:00:00 2026 +0000
 1 file changed, 7 insertions(+), 1 deletion(-)
```

The output gives the hash of the new commit, which is not `f671a8a`, D's: it's another commit, D', with the same change and another message. The `Date` line is D's date, which `--amend` keeps. D was left without a branch:

```text grafo
      C---D'  descuento ← HEAD
     /
A---B---E     main
```

### Step 2. Adding to the last commit something you forgot

You realize you wanted `calcular_total` to sum without creating the list, as in [[generadores]], and you already made the change on disk. With `--no-edit`, `--amend` puts into the last commit what's in the staging area and keeps its message:

```bash
git add app/pedidos/service.py
git commit --amend --no-edit
```

```text
[descuento fceddd3] feat(pedidos): descuento para pedidos grandes
 Date: Sun Oct 4 10:00:00 2026 +0000
 1 file changed, 7 insertions(+), 2 deletions(-)
```

Another new hash: the branch's commit is now another D', with the change that was missing. The drawing is the same, but the D' from step 1 was also left without a branch.

### Step 3. git rebase -i opens a list of your commits

This step starts from a copy of the initial state, with two more commits that you made in a hurry: G, `wip`, which sums without creating the list, and H, which leaves in `calcular_total` a `print(subtotal)` line for debugging.

```text grafo
      C---D---G---H   descuento ← HEAD
     /
A---B---E             main
```

`git rebase -i` takes the commit from which you want to change things. `HEAD~3` is the third before HEAD, C, so the list has the three on top: D, G and H. Git opens it in your editor:

```bash editor
git rebase -i HEAD~3
```

```text editor
pick f671a8a # feat(pedidos): descuento desde 100000
pick 9a5437f # wip
pick 561c6dd # print para depurar

# Rebase c43326f..561c6dd onto c43326f (3 commands)
#
# Commands:
# p, pick <commit> = use commit
# r, reword <commit> = use commit, but edit the commit message
# e, edit <commit> = use commit, but stop for amending
# s, squash <commit> = use commit, but meld into previous commit
[...]
```

Each line is a command and a commit's hash, from the oldest to the newest; after the `#` goes its message, just for you to read, because Git goes by the hash. `pick` means "keep this commit". Below, Git explains each command in lines that start with `#`, which don't count, and the explanation continues further down.

### Step 4. Cleaning up: reword, fixup and drop

In the list you change `pick` to what you want to do with each commit, and save:

```text editado
reword f671a8a # feat(pedidos): descuento desde 100000
fixup 9a5437f # wip
drop 561c6dd # print para depurar
```

- `reword` keeps the commit and lets you change its message.
- `fixup` combines the commit with the one on the line above and discards its message: G goes into D.
- `drop` removes the commit: H disappears, and with it the `print`.

There are three more: `edit` stops the rebase at that commit, so you can change it; `squash` combines it with the one above, like `fixup`, but lets you merge the two messages; and changing the order of the lines changes the order of the commits.

Because of the `reword`, Git opens the editor again, now with D's message. You change it to the new one and save:

```text editado
feat(pedidos): descuento para pedidos grandes
```

```text
[detached HEAD aec3d1d] feat(pedidos): descuento para pedidos grandes
 Date: Sun Oct 4 10:00:00 2026 +0000
 1 file changed, 7 insertions(+), 1 deletion(-)
Successfully rebased and updated refs/heads/descuento.
```

The first line is the commit that the `reword` leaves: D with the new message, still without G. It says `detached HEAD` because during the rebase HEAD isn't on any branch ([[detached-head]]). Then Git combines G into it, and the last line says `descuento` was updated. Where there were three commits there is one, D', with D's change and G's, and without the `print`:

```text grafo
      C---D'  descuento ← HEAD
     /
A---B---E     main
```

```bash
git log --oneline -2
```

```text
3643d7e (HEAD -> descuento) feat(pedidos): descuento para pedidos grandes
c43326f feat(pedidos): crear_descuento
```

C wasn't touched and keeps its hash. D' is a new commit, and its hash isn't the one on the first line of the output, because after the `reword` Git combined G into it.

### Step 5. During a review: commit --fixup and --autosquash

Another copy of the initial state. You already asked for the review of `descuento`, and the reviewer asks you to make `calcular_total` sum without creating the list; you already made the change. If you rewrote D now, the reviewer would have to read everything again. `git commit --fixup` leaves the fix in a new commit, I, whose message says which commit it belongs to:

```bash
git add app/pedidos/service.py
git commit --fixup=f671a8a
```

```text
[descuento 4f42298] fixup! feat(pedidos): descuento desde 100000
 1 file changed, 1 insertion(+), 2 deletions(-)
```

```text grafo
      C---D---I   descuento ← HEAD
     /
A---B---E         main
```

When they approve the change, `--autosquash` prepares the list by itself: it puts each `fixup!` commit below its own, with the `fixup` command. You only have to save it without touching anything:

```bash editor
git rebase -i --autosquash HEAD~2
```

```text editor
pick f671a8a # feat(pedidos): descuento desde 100000
fixup 4f42298 # fixup! feat(pedidos): descuento desde 100000

# Rebase c43326f..4f42298 onto c43326f (2 commands)
[...]
```

```text
Successfully rebased and updated refs/heads/descuento.
```

```text grafo
      C---D'  descuento ← HEAD
     /
A---B---E     main
```

I went into D, which keeps its message and has a new hash.

### Step 6. If it happens to you: I removed with drop something I needed

This step starts from the copy of steps 3 and 4, after a rebase in which you also put `drop` on G's line: G's change, summing without creating the list, went away with it, and the branch was left at D:

```text grafo
      C---D   descuento ← HEAD
     /
A---B---E     main
```

The reflog keeps where HEAD was before the rebase ([[reflog]]):

```bash
git reflog -4
```

```text
f671a8a (HEAD -> descuento) HEAD@{0}: rebase (finish): returning to refs/heads/descuento
f671a8a (HEAD -> descuento) HEAD@{1}: rebase (start): checkout HEAD~3
561c6dd HEAD@{2}: commit: print para depurar
9a5437f HEAD@{3}: commit: wip
```

The top line is the end of the rebase, and the `rebase (start)` one, its start. Right before it, in `HEAD@{2}`, is H: the branch as it was before the rebase. You go back there with `git reset --hard`, which takes the branch to that commit and leaves the disk like it:

```bash
git reset --hard HEAD@{2}
```

```text
HEAD is now at 561c6dd print para depurar
```

```text grafo
      C---D---G---H   descuento ← HEAD
     /
A---B---E             main
```

G and H are on the branch again, and you can repeat the rebase, now with `fixup` on G's line.

## bad

```bash
git commit --amend -m "feat(pedidos): descuento para pedidos grandes"
```

```text
[descuento 836f6a9] feat(pedidos): descuento para pedidos grandes
 Date: Sun Oct 4 10:00:00 2026 +0000
 1 file changed, 7 insertions(+), 1 deletion(-)
```

```bash sin-ejecutar
git push --force   # Diego had already fetched descuento
```

You replace a commit that Diego already fetched from `descuento` and force the shared repository to take the new one. His copy has D and yours has D': the two histories no longer match, and what Diego does on top of D clashes with yours. The shared repository and the force push are explained in a later topic of the track ([[remotos]]).

## good

```bash sin-ejecutar
git push                      # during the review: only new fixup commits, nothing forced
git push --force-with-lease   # at the end, after --autosquash, if nobody else uses the branch
```

While the review lasts, each fix is a new `fixup` commit that is pushed with a normal push: nobody loses anything and the reviewer sees only what's new. At the end, when nobody else works on the branch, you combine the fixes with `--autosquash` (step 5) and push the branch with `--force-with-lease`, which refuses if someone pushed something you don't have and is explained in a later topic of the track ([[force-with-lease]]).

## interview

For the last commit I use `git commit --amend`, which replaces it with a new one with the message or the content corrected. For several I use interactive rebase, `git rebase -i`: in its list I can change messages with `reword`, combine commits with `squash` or `fixup`, remove them with `drop`, stop at one with `edit` and change the order. All of that creates new commits: the ones I touch and the ones that come after change hash. That's why I do it on my branch and before asking for a review, never on a shared history. During a review I prefer `git commit --fixup` and, at the end, `git rebase -i --autosquash`: that way the reviewer sees only the new changes.

## myths

- **"`--amend` edits the commit."** It creates a new one with another hash and leaves the previous one without a branch: in step 1, D' is not `f671a8a`, and D stays in the repository for a while, like any orphan commit.
- **"`squash` and `fixup` are the same."** Both combine a commit with the one above, but `squash` lets you merge the two messages and `fixup` discards the message of the commit being combined.
- **"Interactive rebase only changes the commits I mark."** All the ones that come after the first one you touch also change hash, because each commit stores its parent's hash. In step 4, C keeps its own because it's before D, the first one that changed.

## team

- "Clean up your history before asking for a review", if the team integrates the commits as they are on the branch. The store integrates each [[pull-request]] with squash ([[merge-rebase-squash]]): only one commit per change reaches `main`, and the branch's ones are seen only during the review.
- During the review, only new `fixup` commits: the reviewer doesn't have to read everything again after each force push.
