# PAC Money Explorer

Interactive political-finance research workspace for exploring reported PAC-to-candidate contributions from official FEC bulk data.

This repository currently contains **Milestone 2**: a static Vite application with prepared 2025–2026 FEC PAC contribution data.

**Live site:** [https://rselby2024.github.io/pac-money-explorer/](https://rselby2024.github.io/pac-money-explorer/)

## Current status

Milestone 2 provides:

- Official FEC bulk-file preparation in `scripts/`
- Static JSON for the top 500 included PACs, recipient candidates, transactions, and candidate-state totals
- Dashboard metrics, ranked PAC and candidate lists, party split, and monthly activity
- PAC and candidate detail panels with FEC.gov links
- Searchable, filterable, sortable transactions with CSV export
- Command-palette search across PAC and candidate names

Network and Map remain later-milestone views. Totals describe only the included subset and are not complete national PAC totals. The hero graphic is decorative and uses no FEC figures.

Regenerate data locally:

```bash
python3 scripts/prepare_data.py
python3 scripts/validate_sources.py
```

Raw FEC zip files stay out of git.

## Local development

```bash
npm install
npm run dev
```

Production build:

```bash
npm run build
npm run preview
```

The Vite base path is `/pac-money-explorer/` so assets resolve correctly on GitHub Pages.

## Deployment

Pushes to `main` build `dist/` and deploy it with GitHub Actions (`configure-pages`, `upload-pages-artifact`, `deploy-pages`).

GitHub Pages must be enabled for this repository with **Source** set to **GitHub Actions**. The deploy workflow asks `actions/configure-pages` to enable Pages automatically. If that step fails, set **Settings → Pages → Build and deployment → Source** to **GitHub Actions**, then re-run the workflow.

## Project notes

- Architecture: static client-side app, no backend
- Later data target: 2026 cycle, FEC pas2 committee-to-candidate contributions
- Later milestones will use animated 2D data graphics driven only by real FEC data: D3 chart transitions and counters, a Sigma.js network with flowing edge pulses and animated layout settle, and state-map fill transitions
- Full brief: [`docs/PROJECT_CONTEXT.md`](docs/PROJECT_CONTEXT.md)
- Build log: [`docs/BUILD_JOURNAL.md`](docs/BUILD_JOURNAL.md)
