# Presentation Frameworks

A static website collecting common presentation frameworks, built to help people (and the AI agents working for them) structure slide decks for the right audience.

**Live site: https://winstonlai.github.io/presentation-framework/**

**Features**

- **Framework library**: 19 frameworks in 6 categories (executive & decisions, persuasion, storytelling, teaching, reporting, pitching). Each comes with an explanation, its origin, an animated diagram and its stages.
- **Example outlines**: a realistic slide-by-slide outline for every framework, shown in a small deck player (play, prev/next, arrow keys).
- **Evaluation**: every framework is scored from 1 to 5 on 13 criteria. The Compare view has a decision tree, a sortable heatmap and a radar chart for up to 3 frameworks.
- **Find my framework**: a 6-question picker that ranks the frameworks, gives a match % and explains why each one fits.
- **AI prompt builder**: a copy-ready prompt per framework that sets out the stages, rules, pitfalls, output format and a quality checklist. Answers from the picker fill it in automatically.
- **Agent skills**: download any framework as an [Agent Skills](https://agentskills.io) zip (`SKILL.md` plus a worked example) and import it into Claude, Claude Code, Codex, Gemini CLI, GitHub Copilot or another compatible agent.

No build step and no dependencies. It's plain HTML, CSS and JS, and it also works when opened straight from `file://`.

## Run locally

```bash
python3 -m http.server 8000
# open http://localhost:8000
```

## Validate data

```bash
node scripts/validate.js
```

This checks that every framework has all the required fields, valid scores, at least 5 example slides that render, a diagram that renders, a prompt with no leftover placeholders and a spec-compliant agent skill. It also checks that sample personas get sensible top-3 results from the picker. CI runs it before every deploy.

## Project layout

```
index.html               single-page app shell
assets/css/styles.css    design tokens (light/dark), layout, animations
assets/js/data.js        frameworks, criteria, wizard questions (framework facts)
assets/js/examples.js    worked example deck for each framework
assets/js/diagrams.js    inline-SVG diagram generators
assets/js/slides.js      example slide renderer (charts, tables, mockups, illustrations)
assets/js/catalog.js     shared UI helpers, hero, catalog + filters
assets/js/detail.js      framework detail page + deck player
assets/js/compare.js     decision tree, heatmap, radar
assets/js/wizard.js      picker + scoring
assets/js/prompt.js      prompt template + builder UI
assets/js/skill.js       agent skill export (zip)
assets/js/app.js         hash router, theme toggle
scripts/validate.js      data + scoring checks
```

Routes: `#/`, `#/framework/<id>`, `#/compare`, `#/wizard`, `#/builder`.

## Adding a framework

Append one object to `FRAMEWORKS` in `assets/js/data.js`:

| Field | Purpose |
|---|---|
| `id`, `name`, `category`, `origin`, `tagline`, `summary` | Identity and explanation (`category` is a key of `CATEGORIES`) |
| `goals[]`, `audiences[]` | Tags for filtering and a scoring bonus in the picker |
| `diagram.type` (+ optional `labels`) | One of `pyramid, steps, funnel, split3, arc3, arc, sparkline, bridge, circles, three, cycle, slide, timeline, grid` |
| `structure[]` | `{name, purpose, slides}` per stage. This drives the stage list and the prompt |
| `bestFor`, `avoidWhen`, `tips[]`, `pitfalls[]` | Guidance (pitfalls also go into the prompt) |
| `rules[]` | Instructions for the AI agent, inserted into the prompt |
| `scores` | `s(...)`: 13 values from 1 to 5, in the order of `CRITERIA` |

Then add a worked example deck under the same id in `assets/js/examples.js`: `{title, company, scenario, brief, slides[]}`. Each slide has:

| Field | Purpose |
|---|---|
| `s` | Stage index into `structure`, or -1 with a `label` |
| `title`, `points[]` | On-slide text. Points allow `**bold**` |
| `v` | The visual as data, such as `{type: "bars", items: [["2025", 18.9], ["2026", 21.7, "hi"]]}`. `slides.js` lists the types and their fields |
| `visual` | The same visual in words, for the agent skill and screen readers |
| `say` | What the presenter says |
| `layout`, `source` | Optional. Layout is `split` (default), `wide`, `photo` or `statement` |

Then run `node scripts/validate.js`.

## Deploy (GitHub Pages)

`.github/workflows/pages.yml` validates the data and publishes the site to https://winstonlai.github.io/presentation-framework/ on every push to `main`. Pages is already enabled for this repo (**Settings → Pages → Source: GitHub Actions**); a fork has to enable it once the same way.
