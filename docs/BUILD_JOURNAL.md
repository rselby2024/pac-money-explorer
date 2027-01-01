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

## Milestone 2 — FEC data foundation

**Date:** 2027-01-01  
**Status:** Prepared 2025–2026 PAS2 subset loaded into the static site.

### Sources and schema checks

- Downloaded `pas226.zip`, `cm26.zip`, and `cn26.zip` plus the official header files.
- Confirmed pipe-delimited rows, LF line endings, and column names against the FEC file descriptions.
- PAS2 file date: 2026-12-27. Committee and candidate master file dates: 2026-12-31.
- Transaction codes verified against FEC documentation: `24K` direct contribution, `24E` independent expenditure supporting, `24A` independent expenditure opposing.

### Inclusion rules

- PAC filter: committee types `N`, `Q`, `V`, and `W`. `N`/`Q` are nonqualified and qualified PACs, including separate segregated funds. `V`/`W` are hybrid PACs.
- Default totals use `24K` only. `24E` and `24A` are stored as separate labeled metrics.
- Memo-coded rows are excluded from sums. Negative amounts remain in the net totals.
- The published subset is the top 500 included PACs by net direct contributions.

### Output sizes

- `summary.json`: 2.4 KB
- `pacs.json`: 630 KB
- `candidates.json`: 945 KB
- `transactions.json`: 9.6 MB raw, about 1.3 MB gzip
- `states.json`: 11 KB
- Included records: 500 PACs, 1,218 candidates, 136,010 direct transactions

### Spot checks against FEC.gov committee pages

- `C00030718` National Association of Realtors PAC: FEC page confirms qualified membership PAC, lobbyist/registrant designation, and connected organization National Association of Realtors. Prepared direct total: $4,147,450.
- `C00144766` National Beer Wholesalers Association PAC: FEC page confirms qualified trade association PAC and connected organization National Beer Wholesalers Association. Prepared direct total: $2,735,500.
- `C00797670` American Israel Public Affairs Committee PAC: FEC page confirms qualified membership PAC. Prepared direct total: $2,708,061.

These FEC pages’ “contributions to other committees” lines are larger than the PAS2 candidate totals because that summary line is not limited to candidate recipients. The FEC itemized disbursement tables did not render in a static fetch, and the public FEC API was rate-limited during this run, so the spot check confirms identity and documents the summary-line difference rather than claiming an exact match to those summary figures.

### Caveats

- Totals are not complete national PAC totals.
- FEC committee summary “contributions to other committees” includes recipients that are not candidate committees, so those summary lines are not expected to match PAS2 candidate totals.
- Candidate-state totals use the candidate’s office state, which is not necessarily the transaction location.

### Next step

Milestone 3 polish is already partly present. Next visualization work is the 2D network and state map, using the prepared JSON only.
