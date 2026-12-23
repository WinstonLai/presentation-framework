# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

A static, dependency-free reference site for presentation frameworks (vanilla HTML/CSS/ES5-style JS, no build step, no package.json). Live at https://winstonlai.github.io/presentation-framework/.

## Commands

```bash
python3 -m http.server 8000      # serve locally → http://localhost:8000
node scripts/validate.js         # the only test suite: data integrity + wizard ranking checks
```

`validate.js` loads the browser scripts into a Node `vm` context (with stubbed `window`), so it exercises the real `data.js`, `examples.js`, `diagrams.js`, `slides.js`, `prompt.js`, `skill.js` and `wizard.js`. CI runs it before every deploy; a failure blocks publishing.

## Architecture

**Globals, not modules.** Scripts in `index.html` are plain `<script>` tags loaded in a fixed order, each an IIFE that attaches one namespace to `window`. Later files depend on earlier ones, so keep the order: `data.js` (`PF`) → `examples.js` (fills in `fw.example`) → `diagrams.js` (`PFDiagrams`) → `slides.js` (`PFSlides`) → `prompt.js` (`PFPrompt`) → `skill.js` (`PFSkill`) → `catalog.js` (`PFUI` shared helpers + `PFHome`) → `detail.js` → `compare.js` → `wizard.js` → `app.js` (router, boots everything). Data is a script rather than JSON fetched at runtime so the site works from `file://`; don't introduce `fetch` for it.

**`data.js` is the single source of truth.** Everything (catalog, detail pages, heatmap, radar, decision-tree links, wizard, prompts) is rendered from `PF.FRAMEWORKS`, `PF.CRITERIA`, `PF.WIZARD`, `PF.PROMPT_LABELS`. Non-obvious coupling:
- `scores` uses the `s(...)` helper, so values are **positional** in the order of `CRITERIA`. Adding or reordering a criterion means updating every framework's `s(...)` call and any wizard option weights (`w`) that reference criterion ids.
- Example decks live in `examples.js`, keyed by framework id. Each slide's `s` field is the index into that framework's `structure` (-1 = not tied to a stage, needs a `label`); it drives the stage label and colour in the deck player.
- The AI prompt is not stored per framework; `prompt.js` `template()` assembles it from `tagline`, `summary`, `structure`, `rules` and `pitfalls`. Placeholders are `{{topic}} {{audience}} {{goal}} {{duration}} {{slideCount}} {{keyMessage}} {{context}}`.
- The decision tree in `compare.js` (`TREE`) references framework ids directly; renaming an id breaks it.

**Example slides** (`slides.js`): `v: { type, ... }` on a slide picks a renderer in `V` (charts, tables, app/phone mockups, SVG scenes); `visual` is the same thing in words and is what the skill export and screen readers get, so keep the two in step. Marks take a tone (`hi`, `lo`, `good`, `bad`). Everything inside `.slide-frame` is sized in em from a container-query font size, so slides scale as a unit; at frame widths ≤600px they drop the 16:9 ratio and stack. The frame clips overflow and `validate.js` can't see layout, so check new slides in a browser. Example numbers are meant to add up across a deck.

**Agent skill export** (`skill.js`): builds `<id>-presentation/SKILL.md` plus `references/example-outline.md` from the same framework data and zips them with a hand-rolled, uncompressed zip writer. It reuses `PFPrompt.stageList`, `SLIDE_FORMAT` and `CHECKS`. The skill follows the [Agent Skills spec](https://agentskills.io/specification) (folder name must equal `name`; description kept ≤200 chars for claude.ai). The import instructions shown in the builder live in `prompt.js`.

**Wizard scoring** (`wizard.js` `score()`): each answer adds criterion weights; a framework's match is its weighted score normalized, plus a bonus when the goal is in `goals` (bigger if it's `goals[0]`) or the audience is in `audiences`. `validate.js` has persona cases asserting an expected framework lands in the top 3 — changing scores, weights or goals can break them, and they should be updated deliberately rather than loosened.

**Routing** (`app.js`): hash routes `#/`, `#/framework/<id>`, `#/compare`, `#/wizard`, `#/builder` toggle `.view` sections. Hashes not starting with `#/` are treated as in-page anchors: a global click handler intercepts them and scrolls instead of routing — use plain `href="#id"` for in-page links and `#/…` for navigation. Compare and wizard render once and keep state; the detail view re-renders per route.

**Diagrams** (`diagrams.js`): one generator per `diagram.type`, all drawing into a 400×240 viewBox and returning SVG strings. Animation contract: elements with class `dg-el` and `style="--i:n"` fade in staggered; paths with `dg-draw` + `pathLength="1"` stroke-draw. Animations start only when the containing `.dg-host`/`.anim-host` gets `in-view` (IntersectionObserver in `PFUI.observe`, called after every render). Marker ids are rewritten to be unique per render because shared ids break arrowheads when the first SVG sits in a hidden view. `mini: true` omits text for catalog thumbnails.

**Styling**: all colors are CSS custom properties. Dark mode is defined twice — under `@media (prefers-color-scheme: dark)` guarded by `:root:not([data-theme="light"])`, and under `:root[data-theme="dark"]` — so a new token must be added to both. Stage colors `--s1…--s6` are chosen so white text passes contrast in both themes. Grid children get `min-width: 0` (bottom of `styles.css`) to prevent horizontal overflow at phone widths; new grid layouts need the same.

## Deploy & workflow

`.github/workflows/pages.yml` runs `validate.js`, copies `index.html` + `assets/` into `_site`, and deploys to GitHub Pages on push to `main` (the `github-pages` environment only accepts `main`, so the workflow can't be exercised from a branch). Changes go through a feature branch and PR; PRs in this repo have been merged with merge commits.
