---
title: "Conflicts: why they happen, how to read them and how to reduce them"
short: Conflicts
summary: "A conflict happens when two branches change the same area since their merge base. Git stops, marks the file and lets you combine both."
concepts:
  marcadores-de-conflicto:
    name: conflict markers
    aliases:
      - marcadores de conflicto
      - zdiff3
      - diff3
  ours-y-theirs:
    name: ours and theirs
    aliases:
      - ours y theirs
      - --ours
      - --theirs
  conflicto-semantico:
    name: semantic conflict
    aliases:
      - conflicto semántico
  rerere:
    name: rerere
    aliases:
      - reuse recorded resolution
exercises:
  - type: choice
    prompt: Quick question
    items:
      - q: During a `git rebase main`, which version does `--ours` give?
        options:
          - Your commit's, the one being applied again
          - The one from `main`, the branch you're applying your commits on top of
          - The merge base's
          - The one you had uncommitted on disk
        answer: 1
        why: "In a rebase, Git goes to the tip of `main` and applies your commits on top: HEAD is `main`, so `--ours` gives its version, and your commit is `--theirs`. In a merge it's the other way round."
  - type: classify
    prompt: Does Git stop with a conflict or integrate without warning?
    categories:
      - Git stops
      - Git integrates without warning
    items:
      - text: In `main`, Diego changes the line that adds up; in `descuento`, you change that same line.
        category: Git stops
        why: "Both sides changed the same area since the merge base: Git doesn't know which one you want and marks the conflict."
      - text: In `main`, Diego creates a new file; in `descuento`, you change `service.py`.
        category: Git integrates without warning
        why: "Each side changed a different file, so there's nothing to decide: Git takes both changes."
      - text: In one branch, someone renames `crear_descuento`; in the other, another file adds a call with the old name.
        category: Git integrates without warning
        why: "Each branch touched different lines, so Git integrates with no conflict, and the program fails when it runs: it's a semantic conflict."
      - text: In one branch a file is deleted; in the other, that same file is changed.
        category: Git stops
        why: "One side wants to delete it and the other modified it: Git can't do both and stops for you to decide."
---

## definition

There's a **conflict** when the two branches you integrate changed the same area of a file since their merge base, or when one deleted a file that the other modified. In that case Git stops halfway through the merge or the rebase: it doesn't guess what you meant, so it writes the versions of both sides into the file and lets you decide. If each branch changed a different area, or a different file, Git integrates without warning: it joins both changes without asking.

## analogy

Two editors fixed the same sentence of a book, each in their own way (the two sides). The chief editor needs to see the original sentence and the two fixes (the merge base and the two sides) to write the final version. Seeing only the two fixes, without the original, is guessing what each one meant.

## problem

Resolving a conflict well means rebuilding what each side wanted, not picking one: if you take one whole without reading, you silently delete the other's work. And not every clash is a conflict: if one branch renames a function and the other calls it with the old name, Git integrates without warning and the program fails later.

## code:example

### Step 1. Why it happens

In the drawings of this topic, A, B and E are the first commits of `main`: the initial structure, `calcular_total` and the `registrar` decorator. Then, Diego made F in `main`: he changed the line that adds up so it doesn't create the list, as in [[generadores]]. You, in `descuento`, made C and D, and D changed that same area to compare the sum with the discount minimum.

```text grafo
      C---D       descuento
     /
A---B---E---F     main ← HEAD
```

You're on `main` and you integrate `descuento`. Before that, `git config` changes a Git option in this repository: with `merge.conflictStyle zdiff3`, the file in conflict also shows the merge base's version, as you'll see in step 2.

```bash
git config merge.conflictStyle zdiff3   # also show the merge base
git merge descuento
```

```text
Auto-merging app/pedidos/service.py
CONFLICT (content): Merge conflict in app/pedidos/service.py
Automatic merge failed; fix conflicts and then commit the result.
```

Git combined what it could and stopped at `app/pedidos/service.py`: D and F changed the same lines since B, the merge base. It doesn't create the merge commit until you resolve it.

```bash
git status -s
```

```text
UU app/pedidos/service.py
```

`UU` (for *unmerged*) says that both sides changed the file and that the conflict is still unresolved.

### Step 2. Reading the markers

Git wrote the versions of both sides inside the file, separated by **conflict markers**. `tail -n 13` shows the last 13 lines of a file, where `calcular_total` is:

```bash
tail -n 13 app/pedidos/service.py
```

```text
def calcular_total(lineas: list[LineaPedido]) -> int:
<<<<<<< HEAD
    return sum(linea.cantidad * linea.precio_unitario for linea in lineas)
||||||| 328b2d1
    subtotales = [linea.cantidad * linea.precio_unitario for linea in lineas]
    return sum(subtotales)
=======
    subtotales = [linea.cantidad * linea.precio_unitario for linea in lineas]
    subtotal = sum(subtotales)
    if subtotal >= MINIMO_PARA_DESCUENTO:
        return diez_por_ciento(subtotal)
    return subtotal
>>>>>>> descuento
```

There are three areas:

- From `<<<<<<< HEAD` to `|||||||`: the side of the branch you're on, `main`, with Diego's change, the sum without creating the list.
- From `||||||| 328b2d1` to `=======`: the merge base, B, as the function was before both changes. It's what `zdiff3` adds.
- From `=======` to `>>>>>>> descuento`: the side of the branch you're integrating, with your change, the discount.

Comparing each side with the base shows what each one did: Diego changed the two lines into one, and you stored the sum in `subtotal` to compare it with the minimum. If you'd rather not resolve it now, `git merge --abort` leaves everything as it was before the merge ([[merge]]).

### Step 3. Resolving is rebuilding what each side wanted

Neither Diego's side nor yours is enough: one loses the discount and the other creates the list again. You open the file, delete the markers and leave `calcular_total` with both things: Diego's sum without a list, stored in `subtotal`, and your discount.

```python
# app/pedidos/service.py (continued)
def calcular_total(lineas: list[LineaPedido]) -> int:
    subtotal = sum(linea.cantidad * linea.precio_unitario for linea in lineas)
    if subtotal >= MINIMO_PARA_DESCUENTO:
        return diez_por_ciento(subtotal)
    return subtotal
```

It's the `calcular_total` that [[proyecto-total-del-pedido]] publishes, without the decorator. `git add` tells Git that the conflict in that file is resolved, and `git commit --no-edit` creates the merge commit with the message Git proposes:

```bash
git add app/pedidos/service.py
git commit --no-edit
```

```text
[main adb4c21] Merge branch 'descuento'
```

```text grafo
      C-------D     descuento
     /         \
A---B---E---F---M   main ← HEAD
```

### Step 4. Keeping a whole side, and which side is which

This step starts from a copy of the repository in which the same merge has just stopped with the same conflict. `git checkout --ours` leaves the whole file as in the branch you're on, and `--theirs`, as in the one you're integrating. Together they're called *ours* and *theirs*.

```bash
git checkout --ours app/pedidos/service.py   # the whole file, as in main
```

```text
Updated 1 path from the index
```

The file ends up as in `main`, with Diego's sum and without your discount, with no warning at all. Keeping a whole side is only right when you know the other one doesn't need to go in; otherwise, you delete its work.

Careful: in a rebase, the sides are swapped. In another copy of the repository, you're on `descuento` and you run `git rebase main`, which stops at D because of the same conflict ([[rebase]]):

```bash
git rebase main
```

```text
Auto-merging app/pedidos/service.py
CONFLICT (content): Merge conflict in app/pedidos/service.py
error: could not apply f671a8a... feat(pedidos): descuento desde 100000
hint: Resolve all conflicts manually, mark them as resolved with
hint: "git add/rm <conflicted_files>", then run "git rebase --continue".
hint: You can instead skip this commit: run "git rebase --skip".
hint: To abort and get back to the state before "git rebase", run "git rebase --abort".
hint: Disable this message with "git config set advice.mergeConflict false"
Could not apply f671a8a... # feat(pedidos): descuento desde 100000
```

```bash
tail -n 13 app/pedidos/service.py
```

```text
def calcular_total(lineas: list[LineaPedido]) -> int:
<<<<<<< HEAD
    return sum(linea.cantidad * linea.precio_unitario for linea in lineas)
||||||| parent of f671a8a (feat(pedidos): descuento desde 100000)
    subtotales = [linea.cantidad * linea.precio_unitario for linea in lineas]
    return sum(subtotales)
=======
    subtotales = [linea.cantidad * linea.precio_unitario for linea in lineas]
    subtotal = sum(subtotales)
    if subtotal >= MINIMO_PARA_DESCUENTO:
        return diez_por_ciento(subtotal)
    return subtotal
>>>>>>> f671a8a (feat(pedidos): descuento desde 100000)
```

Now the `HEAD` area is `main`'s, and your commit, D, is the other side: in a rebase, Git goes to the tip of `main` and applies your commits on top. That's why, during a rebase, `--ours` gives `main`'s version and `--theirs`, your commit's.

### Step 5. The conflicts Git doesn't see

Git only compares lines. If Diego renamed `crear_descuento` in one branch and you added, in another file, in another branch, a call with the old name, each branch would have touched different lines: Git would integrate with no conflict at all, and the program would fail when it runs, because it calls a function that no longer exists. It's a **semantic conflict**: the code contradicts itself even though the lines don't clash. Only tests, run on the result of the merge, catch it ([[pytest]]).

## bad

This example starts from the stopped merge of step 1.

```bash
git checkout --theirs .   # descuento's side, in every file, without reading
```

```text
Updated 1 path from the index
```

```bash
git add .
git commit --no-edit
```

```text
[main 8d7ae37] Merge branch 'descuento'
```

You take `descuento`'s side in bulk without reading: Git closes the merge without complaining, and Diego's sum without a list silently disappears from `calcular_total`.

## good

This example starts from the stopped merge of step 1, and you already combined both sides by hand, as in step 3.

```bash sin-ejecutar
uv run pytest   # the tests, on the combined code
```

```bash
git add app/pedidos/service.py
git commit --no-edit
```

```text
[main fee18c4] Merge branch 'descuento'
```

You read the three areas with the base in view, combined what each side wanted and ran the tests before closing the merge: a file without markers doesn't guarantee a program that works.

## interview

A conflict appears when the two branches changed the same area since the merge base, or one deleted a file that the other modified: Git doesn't know what the correct intent is and asks me to decide. With `zdiff3`, between `<<<<<<< HEAD` and `|||||||` is the side of the branch I'm on, then the base and, after `=======`, what comes from the other branch. I combine what each side wanted, remove the markers, run the tests and do `git add` and the commit. In a rebase, ours and theirs are swapped. And watch out for semantic conflicts: they integrate without warning and only the tests catch them.

## myths

- **"A conflict means someone did something wrong."** It's normal when two people work on the same area, like Diego and you in step 1. What isn't normal is branches that live for weeks without being integrated.
- **"If there was no conflict, the merge is fine."** There can be a semantic conflict (step 5): Git integrates without warning and the program fails. That's why the tests run on the result of the merge.
- **"`--ours` is always my code."** It's the branch you're on. In a rebase you're on the tip of `main`, so `--ours` is `main`, and your commit is `--theirs` (step 4).

## team

- Reduce conflicts: small changes that are integrated often, bring `main` into your branch every day, formatting changes across all the code in a separate, agreed commit, and avoid files that everybody edits.
- Put `zdiff3` and `rerere` in the team's setup guide. `rerere` (for *reuse recorded resolution*) remembers how you resolved a conflict and applies it again by itself if it repeats; it's turned on with the `rerere.enabled` option.
- Whoever asks to integrate their branch resolves the conflicts in it, before integrating: they're the one who knows what their change wanted.
- On GitHub, a `CODEOWNERS` file says who takes care of each area of the code, and GitHub asks them to review the changes that touch it: that way a conflict in a delicate area is reviewed by someone who knows it.
