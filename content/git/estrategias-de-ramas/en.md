---
title: "Branching strategies: Git Flow, GitHub Flow and trunk-based"
short: Branching strategies
summary: "A branching strategy decides which branches exist, how long they live and how code reaches production. Choose it by how the team deploys."
concepts:
  git-flow:
    name: Git Flow
    aliases:
      - develop
      - release
      - hotfix
  github-flow:
    name: GitHub Flow
    aliases: []
  trunk-based:
    name: trunk-based development
    aliases:
      - desarrollo basado en el tronco
  feature-flag:
    name: feature flag
    aliases:
      - feature toggle
      - bandera de funcionalidad
exercises:
  - type: choice
    prompt: Quick question
    items:
      - q: Trunk-based development needs, above all…
        options:
          - A `release/…` branch for each version
          - Very reliable automated checks and feature flags
          - A `develop` branch
          - Branches that live for several weeks
        answer: 1
        why: "Everyone integrates into `main` at least once a day, so whatever isn't finished goes switched off behind a feature flag, and the automated checks have to catch what breaks. The `develop` and `release/…` branches, and the ones that live for weeks, belong to Git Flow."
  - type: classify
    prompt: Which strategy suits each team?
    categories:
      - GitHub Flow
      - Git Flow
      - Trunk-based
    items:
      - text: A team of six people that deploys a web application every day.
        category: GitHub Flow
        why: "It deploys often and there is only one version in production: `main` always ready, branches of a few days and one pull request per change."
      - text: A mobile application that releases a version every month and fixes bugs in the last two.
        category: Git Flow
        why: "It has dated releases and several supported versions at the same time: that is what `release/…` and `hotfix/…` are for."
      - text: A team that integrates into `main` several times a day, with very reliable automated tests and feature flags for whatever isn't finished.
        category: Trunk-based
        why: "Integrating at least once a day, with the incomplete work switched off and automated checks that can be trusted, is trunk-based development."
      - text: A program that customers install on their own servers, of which three versions have to be maintained.
        category: Git Flow
        why: "Several versions installed at the same time need version branches and fixes that reach each one."
---

## definition

A branching strategy decides which branches exist, how long they live and how code reaches production. Three are widely used:

- **Git Flow** has two permanent branches, `main` and `develop`, and branches for each feature, each version (`release/…`) and each urgent fix (`hotfix/…`). You integrate when it's time to release a version.
- **GitHub Flow** has a single permanent branch, `main`, always ready to deploy, and short branches that come in through a pull request. You integrate every time a change is ready.
- **Trunk-based development** integrates everything into `main`, the trunk, at least once a day, with branches that live for hours and whatever isn't finished switched off behind a feature flag.

## analogy

Git Flow is a freight train with a timetable: the wagons wait at intermediate stations (`develop`, `release/…`) and leave on the scheduled date (a version). GitHub Flow is a taxi: each trip leaves when the passenger is ready (each change, when it's approved). Trunk-based is a conveyor belt that never stops, with an automatic quality check at every stretch (the checks on each integration).

## problem

Each strategy solves a different problem, and copying one without looking at how the team works is expensive: branches that live for weeks and drift further and further from `main`, release ceremonies that nobody needs, or integrating daily without tests that warn you of what breaks. The question is not which one is the good one, but how often you deploy, how many versions have to be maintained at the same time and how much you can trust the automated checks.

## code:example

### Step 1. What a strategy decides

A strategy answers three things: which branches exist, how long each one lives and how code reaches production. On the store's remote there is only one branch, and `git branch -a`, which lists your branches and your remote-tracking branches ([[remotos]]), shows it:

```bash
git branch -a
```

```text
  descuento
* main
  remotes/origin/main
```

`descuento` is only in your repository, and on `origin` only `main` exists. It's the shape of GitHub Flow, which is how the store works.

### Step 2. GitHub Flow, how the store works

`main` is always ready to deploy, and each change goes in a short branch that comes in through a pull request. From start to finish, you begin by catching up, with `--ff-only` so that `git pull` only advances your `main` and creates nothing:

```bash
git pull --ff-only
```

```text
Already up to date.
```

You create the branch for the change, with the type before the name, as the team does ([[ramas-y-head]]):

```bash
git switch -c feat/registro
```

```text
Switched to a new branch 'feat/registro'
```

You put the `registrar` decorator on `calcular_total`, as in [[tres-areas]], and make the commit, G:

```bash
git add app/pedidos/service.py
git commit -m "feat(pedidos): registrar cada cálculo del total"
```

```text
[feat/registro ac6a011] feat(pedidos): registrar cada cálculo del total
 1 file changed, 2 insertions(+)
```

And you push the branch, early, so the team can see it (the number of threads and the speed in the output change on every push, as in [[remotos]]):

```bash
git push -u origin feat/registro
```

```text
Enumerating objects: 9, done.
Counting objects: 100% (9/9), done.
Delta compression using up to 14 threads
Compressing objects: 100% (5/5), done.
Writing objects: 100% (5/5), 506 bytes | 506.00 KiB/s, done.
Total 5 (delta 2), reused 0 (delta 0), pack-reused 0 (from 0)
To ../tienda-api.git
 * [new branch]      feat/registro -> feat/registro
branch 'feat/registro' set up to track 'origin/feat/registro'.
```

```text grafo
      C---D   descuento
     /
A---B---E     main, origin/main
         \
          G   feat/registro ← HEAD
              origin/feat/registro
```

What comes next happens on GitHub: you open a pull request ([[pull-requests]]), the automated checks and another person review it, and once approved it is integrated into `main` with a squash, which gets deployed. Then you delete the branch: it lived for hours or a few days.

### Step 3. On another team: Git Flow {fuera}

The store doesn't work this way: it has a single permanent branch, `main`, and short branches. On a team with Git Flow, a feature goes into `develop`; when it's time to release, a version branch is opened from `develop`, stabilized and integrated into `main`, with its tag (which is explained in a later topic of the track, [[tags-y-versiones]]), and back into `develop`. An urgent fix comes out of `main` in a `hotfix/…` branch and goes back into both. This is the path of each change, branch by branch:

```text
feature/registro --> develop
develop          --> release/1.2
release/1.2      --> main      v1.2.0
release/1.2      --> develop
main             --> hotfix/1.2.1
hotfix/1.2.1     --> main      v1.2.1
hotfix/1.2.1     --> develop
```

It works when there are dated releases and several supported versions at the same time: a mobile application, a program that the customer installs. Its author, Vincent Driessen, added a note to his article in 2020: for a team that delivers continuously, as in web applications, he recommends a much simpler flow, like GitHub Flow.

### Step 4. On another team: trunk-based development {fuera}

The store doesn't work this way either, although its shape is similar: short branches that come into `main`. In trunk-based development, each person integrates their work into `main` at least once a day. The branches, if there are any, live for hours, and they still go through review and the automated checks before coming in. What isn't finished yet is integrated all the same, but switched off behind a **feature flag**: a condition in the code that turns a feature on or off without deploying again. That separates deploying the code from releasing the feature. It demands very reliable automated checks, because `main` receives changes all day. According to DORA's analyses, the teams with the best delivery results have three or fewer active branches and integrate them into the trunk at least once a day.

### Step 5. How to choose

Three questions almost always decide:

- **How often do you deploy?** Several times a week or daily: GitHub Flow or trunk-based. Every few weeks, on a date: Git Flow can work.
- **How many versions have to be maintained at the same time?** Only one, the one in production: GitHub Flow or trunk-based. Several, installed or released: Git Flow, or at least version branches.
- **How much can you trust the automated checks?** A lot, with feature flags for the incomplete work: trunk-based. If not, short branches with review, as in GitHub Flow.

## bad

```text
main
develop
release/1.2
hotfix/1.2.1
feature/registro
```

A web application that deploys daily, with the Git Flow branches copied because "it's the professional thing": features that live for weeks in their branch, versions that nobody needs and every change integrated twice, into `main` and into `develop`.

## good

```text
main
feat/registro
```

The same application with GitHub Flow: `main` always ready and one short branch per change, which comes in through a pull request and is deleted once integrated. The strategy comes from how often you deploy and how many versions have to be maintained, not from habit.

## interview

It depends on how the software is delivered. Git Flow, with `develop`, version branches and urgent-fix branches, works when there are dated releases and several supported versions, like a mobile application. GitHub Flow, with an always-deployable `main` and short branches per pull request, fits a web application that deploys often. Trunk-based takes it further: everyone integrates into the trunk at least daily, and the incomplete work goes behind feature flags; it demands very reliable automated checks. For a web team I would propose GitHub Flow with branches of a few days and squash, and move towards trunk-based as the checks mature.

## myths

- **"Git Flow is the professional standard."** It's an option for software with versions. Its own author has recommended something simpler since 2020 for teams that deliver continuously (step 3).
- **"Trunk-based means integrating without review."** There can be branches and pull requests, with review and automated checks; what changes is that they live for hours, not weeks (step 4).
- **"Feature flags are only for experiments."** They also serve to integrate unfinished code, switched off, and to separate deploying from releasing (step 4).

## team

- Decide it with the three questions of step 5, in writing, so the team knows why it works this way.
- Review the policy every so often: the team, the deployment frequency and the automated checks change.
- For a small web team, GitHub Flow with branches of a few days: it's what the store does.
