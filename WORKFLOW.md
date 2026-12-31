# How we work on Språkvind

The goal: as little process as possible, while nothing ever gets lost and
anyone can see what changed and why.

## The three places

| Place | What it is | Who changes it |
|---|---|---|
| **`main` on GitHub** | The source of truth: finished, tested work, ready to deploy | Claude (after the checks pass) or Stefanie |
| **The web copy** (sprakvind.netlify.app) | What people actually play | Stefanie deploys it by hand from `main` |
| **Branches / pull requests** | Work that isn't finished, or comes from someone else | Anyone |
| *The Claude artifact* | *An older copy, frozen at 1796904024-8fd3* | *Only updated if Stefanie asks* |

**The one rule: `main` is always ready to deploy.** Claude never deploys anything;
when `main` has something new, Claude says it's ready and Stefanie deploys it.

## Day to day (Stefanie + her Claude chat)

1. Ask for a change in the chat.
2. Claude edits, and tests only what is necessary. A PR with a green check is merged without testing it again.
3. Claude commits straight to `main`, with a plain-English message and
   `[skip netlify]`, e.g. `Pet items priced 45–260 [skip netlify]`, and says it's ready to deploy.

No pull requests for small changes: they were already tested, and a PR nobody
reviews is just an extra click.

## When to use a branch + pull request

Use a PR **only** when one of these is true:

- **Someone else is contributing** (e.g. a family member or their own Claude).
  They open a PR; Stefanie (or her Claude) looks at it, then merges.
  This way nothing reaches `main` that the owner hasn't seen.
- **A bigger change** (a new game, a redesign, a restructure). Work on a
  branch called `try/<name>`; when it's finished and the checks pass, merge it as a
  merge commit, so the whole change stays easy to find and to revert. If it's
  dropped, just close the PR: nothing to undo.

Rule of thumb: *if it's finished and tested, it goes to `main`; if it isn't, it
goes on a branch.*

## What every change must keep true

- When word files change: `node tools/check.js` prints `ok` for every language.
- **Never reorder or delete existing words in a language.** Saved progress is
  keyed by each word's position in its group. Add new words at the *end* of a
  group, then run `python3 tests/smoke.py --update-ids`. (Fixing a typo or
  translation in place is fine.)

## Trying it on your own computer

Run `tools/serve.sh` and open http://localhost:8000. The page loads its own
files, so double-clicking `index.html` won't work.

## Milestones

For big moments (a new language, a new game), add a tag like
`v2026-12-new-shops`, so it's easy to look back at, or restore, that version.

## If something breaks

Every commit on `main` holds a full copy of the game's files, and Netlify keeps
its earlier deploys. To roll back, redeploy an earlier deploy in Netlify, or ask
Claude to revert the change on `main` and then deploy again.

## The public web copy (Netlify)

`sprakvind.netlify.app` is a second home for the game, built by Netlify from
`main` (Netlify runs `node tools/build-dist.js`: one file per language and long-cached versioned files; see
ARCHITECTURE.md → The web copy build). **Stefanie deploys it herself, by hand, from Netlify** (each production
deploy costs credits). Claude never deploys it, and when a change is worth putting on the web copy Claude says
it is ready to deploy. Nothing deploys by itself: `netlify.toml` cancels every automatic production build
(`[context.production] ignore`, Dec 2026), so pushes and PR merges cost nothing, on both projects (Språkvind and
HP, hpsv.netlify.app). Commits still carry `[skip netlify]`, belt and braces. Progress there is saved in the visitor's browser only, and Google
Analytics runs only there (see ARCHITECTURE.md → Analytics).

### Looking at a change first, for free (the `preview` branch)

Branch deploys cost no credits, so there is a preview copy at **https://preview--sprakvind.netlify.app**, built from
the `preview` branch (turned on in Netlify, Dec 2026: Branch deploys → individual branches → `preview`, Språkvind
project only).

1. Ask Claude to "update preview". Claude merges the current `main` (or a `try/` branch) into `preview`. It is never overwritten
   and never pushed with `--force` (31 Dec 2026): preview can also hold trials that aren't on `main` yet, and they stay until the
   owner says they can go.
2. Netlify builds it by itself in a minute or two; it shows in the Deploys list as a branch deploy.
   Netlify skips a push whose last commit says `[skip netlify]` or `[skip ci]`, and ours usually do. So the
   merge commit is called "Preview build", without the tag:
   ```
   git fetch origin
   git worktree add --detach /tmp/pv origin/preview && cd /tmp/pv
   git merge --no-ff -m "Preview build" origin/main
   git push origin HEAD:refs/heads/preview
   ```
   (it lives on `preview` only, never on `main`; nothing new to merge but a build is needed: `git commit --allow-empty -m
   "Preview build"`). GitHub then shows "Deploy Preview ready!" for it.
3. If it looks right, deploy `main` to production by hand as usual. If not, fix it on `main` and update preview again.

Progress on the preview copy is kept in that browser only and separate from the real site (a different address).

Netlify's free plan builds a private repo only from commits by its one linked
contributor, and it does not count Claude's commits as the owner's. That is why
the repo is public: public repos build from any contributor. If it is made
private again, auto-deploys stop ("Unrecognized Git contributor") and the web
copy needs another route (a GitHub Actions deploy or a manual zip upload).
