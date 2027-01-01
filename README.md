# PAC Money Explorer

Interactive political-finance research workspace for exploring reported PAC-to-candidate contributions from official FEC bulk data.

This repository currently contains **Milestone 1**: a static Vite application shell deployed to GitHub Pages.

**Live site:** [https://rselby2024.github.io/pac-money-explorer/](https://rselby2024.github.io/pac-money-explorer/)

## Current status

Milestone 1 provides:

- A vanilla HTML/CSS/JavaScript application shell
- A token-based dark interface with self-hosted Inter and JetBrains Mono
- Bento dashboard cards, sticky top bar, collapsible navigation, and a Ctrl/Cmd-K command palette stub
- Placeholder sections for Dashboard, Network, Map, Transactions, and Methodology
- An illustrative 2D canvas hero labeled “Illustration, not data”
- Animated tab transitions, skeleton loaders, and `prefers-reduced-motion` support
- GitHub Pages deployment through GitHub Actions

FEC data processing and visualizations are not included yet. Placeholder views intentionally show no contribution totals. The hero graphic is decorative and uses no real names or figures.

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
