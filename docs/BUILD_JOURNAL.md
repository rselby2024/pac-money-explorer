# Build Journal

## Milestone 1 — Project skeleton and deployment

**Date:** 2027-01-01  
**Status:** Application shell created for GitHub Pages.

### Objective

Stand up a minimal PAC Money Explorer shell and a verified static deployment path. Do not start FEC processing or visualizations.

### What landed

- Vite + vanilla JavaScript application shell
- Placeholder tabs: Dashboard, Network, Map, Transactions, Methodology
- Token-based dark UI: near-black field, cyan accent, Inter + JetBrains Mono, bento cards
- Sticky top bar, collapsible left nav, and a Ctrl/Cmd-K command palette stub
- Illustrative 2D canvas hero: abstract committee nodes, candidate nodes, glowing pulses on curved links, subtle grid and ticker motion
- Caption on the hero: “Illustration, not data”
- Smooth tab transitions, hover/focus micro-interactions, and skeleton loaders for pending data
- `prefers-reduced-motion` support for the hero, tab changes, and shimmer
- `base: '/pac-money-explorer/'` in `vite.config.js`
- GitHub Actions workflow that builds and deploys `dist/`
- README and this journal

Placeholder copy uses “Data coming in Milestone 2” and does not show fabricated contribution figures. The Milestone 1 hero is decorative only.

### Checks

- Local `npm run build`
- Local preview under the `/pac-money-explorer/` base path, including JS, CSS, and self-hosted fonts
- Tab switching, collapsible nav, and command palette stub
- GitHub Actions deploy: production build succeeded; `actions/configure-pages` failed because Pages was not enabled
- Live URL `https://rselby2024.github.io/pac-money-explorer/` returned GitHub Pages “Site not found”
- Follow-up: enable Pages from the workflow with `configure-pages` `enablement: true`, and add a favicon so browsers do not request a missing icon

### Later-milestone notes

These notes are recorded now so later work stays inside the approved scope:

1. **Target cycle:** 2026, using the FEC bulk committee-to-candidate contributions file (`pas2`). Verify the official schema before writing a parser. Do not guess field positions.
2. **Browser performance:** Aggregate `pas2` down to roughly the top 300–500 PACs before shipping relationship data to the browser.
3. **Privacy / FEC restriction:** Do not include individual contributor data. FEC sale-or-use restrictions apply.
4. **Map geography:** Map by candidate state, and document that choice in the methodology. A candidate’s state is not necessarily the transaction location, and a PAC mailing address is not a contribution location.
5. **3D:** Optional and last. Keep 2D as the default. The application must remain usable if 3D/WebGL is unavailable.
6. **Animated 2D data graphics:** Later milestones should add animated D3 chart transitions and counters, a Sigma.js network with flowing edge pulses and animated layout settle, and state-map fill transitions. All of those motions must be driven by real FEC data only. Keep `prefers-reduced-motion` support. Do not reuse the Milestone 1 illustration as if it were data.

### Next step

Milestone 2: verify FEC source schemas, prepare static JSON, and load validated data into the shell.
