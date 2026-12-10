# How we work on Språkvind

The goal: as little process as possible, while nothing ever gets lost and
anyone can see what changed and why.

## The three places

| Place | What it is | Who changes it |
|---|---|---|
| **The live page** (Claude artifact) | What people actually play | Published from a Claude chat |
| **`main` on GitHub** | An exact copy of the live page's files, plus tests and tools | Updated right after every publish |
| **Branches / pull requests** | Changes that are *not live yet* or come from someone else | Anyone |

**The one rule: `main` always matches what is live.** If it's on `main`, it's
published; if it's published, it's on `main`.

## Day to day (Stefanie + her Claude chat)

1. Ask for a change in the chat.
2. Claude edits, tests (`node tools/check.js`, `python3 tests/smoke.py`) and
   publishes the page.
3. Claude commits straight to `main`, with a plain-English message and the
   artifact version, e.g. `Pet items priced 45–260 (artifact 1796674735-7469)`.

No pull requests for this. The page was already tested and published, and a
PR nobody reviews is just an extra click.

## When to use a branch + pull request

Use a PR **only** when one of these is true:

- **Someone else is contributing** (e.g. a family member or their own Claude).
  They open a PR; Stefanie (or her Claude) looks at it, publishes it, then merges.
  This way nothing goes live that the owner hasn't seen.
- **A big experiment that isn't live yet** (a new game, a redesign). Work on a
  branch called `try/<name>`; merge it when it's published. If it's dropped,
  just close the PR: nothing to undo.

Rule of thumb: *if it's already live, it goes to `main`; if it isn't, it goes
on a branch.*

## What every change must keep true

- `node tools/check.js` prints `ok` for every language.
- `python3 tests/smoke.py` passes (every game, every language, card ids unchanged).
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

The artifact keeps its own version history, and every commit on `main` holds a
full copy of the game's files. To roll back, check out an earlier commit and ask
Claude to publish its files (`index.html`, `js/`, `css/`, `languages/`).

## The public web copy (Netlify)

`sprakvind.netlify.app` is a second home for the game, built by Netlify from
`main`. **Stefanie deploys it herself, by hand, from Netlify** (each production
deploy costs credits). Claude never deploys it: every commit to `main` carries
`[skip netlify]`, and when a change is worth putting on the web copy Claude says
it is ready to deploy. Because `main` always mirrors the Claude artifact, a
deploy of `main` gives the web copy the live version. Progress there is saved in the visitor's browser only, and Google
Analytics runs only there (see ARCHITECTURE.md → Analytics).

Netlify's free plan builds a private repo only from commits by its one linked
contributor, and it does not count Claude's commits as the owner's. That is why
the repo is public: public repos build from any contributor. If it is made
private again, auto-deploys stop ("Unrecognized Git contributor") and the web
copy needs another route (a GitHub Actions deploy or a manual zip upload).
