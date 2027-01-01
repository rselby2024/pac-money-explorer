# PAC Money Explorer — Cursor Project Context

**Version:** 0.1  
**Project type:** Static web application / Proof of Concept  
**Development environment:** Cursor  
**Hosting:** GitHub Pages  
**Architecture:** Client-side application using static JSON data

---

## 1. Project Mission

Build **PAC Money Explorer**, an interactive political-finance research application that allows users to explore reported Political Action Committee (PAC) contributions and PAC-to-candidate relationships through data visualizations.

The objective is to build a polished, functional Proof of Concept (POC) using AI-assisted development, test it locally, and deploy it publicly through GitHub Pages.

This is not the full Civic Intelligence Platform. Keep the implementation focused, achievable, and lightweight.

### Product Vision

The application should resemble a modern financial-intelligence workspace.

It should combine:

- Financial dashboards.
- Interactive PAC-to-candidate relationship networks.
- Optional 3D network visualization.
- US geographic data visualization.
- Contribution analytics.
- Searchable transaction records.
- Data-source and methodology transparency.

The visual experience should be sophisticated without sacrificing usability or data accuracy.

---

## 2. Locked Product Decisions

These decisions are established and should not be changed without approval.

| Decision | Selection |
|---|---|
| Visual identity | Hybrid financial-intelligence interface |
| Network visualization | 2D primary + optional 3D |
| Geographic visualization | US state-level mapping |
| Hosting | GitHub Pages |
| Application architecture | Static client-side application |
| Data delivery | Static JSON files |
| Data preparation | Local Python scripts |
| Backend | None |
| Database | None |
| User accounts | None |
| Live FEC API dependency | None for version 0.1 |
| Development approach | Incremental AI-assisted development |

**Important:** The 3D network is included in the POC. However, it must be optional. The application must remain functional if 3D rendering is unavailable.

---

## 3. Strict GitHub Pages Requirements

GitHub Pages is static hosting. The entire deployed application must operate using static files.

### Allowed Technologies

- HTML
- CSS
- JavaScript
- Vite
- Static JSON
- Static GeoJSON
- D3.js
- Sigma.js
- Three.js
- Browser-side Canvas, SVG, and WebGL
- GitHub Actions
- Local Python data-preparation scripts

### Prohibited Architecture

Do not introduce:

- Node.js or Express production servers.
- Flask, FastAPI, or Django production servers.
- Databases.
- Server-side rendering.
- Server-side API routes.
- API proxies.
- Authentication systems.
- User accounts.
- Runtime dependencies on a live FEC API.
- Secret API keys required by the deployed website.

Python scripts are permitted for local data processing. They must generate static JSON files that the website consumes.

### Deployment Requirements

- Use Vite for development and production builds.
- Configure the correct GitHub Pages base path.
- Build the application into `dist/`.
- Deploy using GitHub Actions.
- Test the actual published website.
- Never assume a successful local build means the deployed website works.
- Do not commit `node_modules/`.
- Avoid committing large raw FEC archives.

---

## 4. Technology Stack

Keep the stack lean.

| Component | Technology | Purpose |
|---|---|---|
| Frontend | HTML, CSS, JavaScript | Application |
| Build tooling | Vite | Development and production build |
| 2D network | Sigma.js | PAC relationship visualization |
| 3D network | 3d-force-graph | Optional 3D experience |
| 3D rendering | Three.js | Graphics rendering |
| Charts | D3.js | Financial charts |
| US map | D3.js + GeoJSON | State visualization |
| Data | JSON | Browser data source |
| Data processing | Python | Local FEC processing |
| Hosting | GitHub Pages | Public website |
| Deployment | GitHub Actions | Automated deployment |

Do not add major frameworks or dependencies unless they materially improve the POC.

### 3D Network

Use `3d-force-graph` with Three.js.

GitHub repositories:

- https://github.com/vasturiano/3d-force-graph
- https://github.com/mrdoob/three.js
- https://github.com/jacomyal/sigma.js
- https://github.com/d3/d3

Requirements:

- Provide a 2D / 3D toggle.
- Make 2D the default.
- Lazy-load 3D when requested.
- Use the same data and filters in both views.
- Handle unsupported WebGL gracefully.
- Keep graph complexity controlled.
- Do not require WebGPU.

---

## 5. POC Feature Scope

Build four primary modules.

### Module A — National Dashboard

Display:

- Total contribution amount.
- Number of included PACs/committees.
- Number of recipient candidates.
- Number of transactions.
- Top PACs.
- Top recipients.
- Contribution activity over time, where supported.
- Dataset cycle.
- Dataset coverage.
- Last preparation date.

**Data integrity requirement:** Never present a sample or partial dataset as complete national totals.

### Module B — PAC Relationship Network

This is the primary visual differentiator.

Requirements:

- PAC/committee nodes.
- Candidate nodes.
- Edges representing documented contribution relationships.
- Edge thickness proportional to contribution amounts.
- Node size based on a documented metric.
- Hover details.
- Clickable nodes.
- PAC and candidate search.
- Relevant filters.
- 2D / 3D toggle.
- Detail panel showing selected entities.

The network must represent actual included FEC records. Do not imply hidden political influence, corruption, coordination, or causation.

### Module C — US Geographic Intelligence

For the POC, focus on state-level mapping.

Requirements:

- US state choropleth.
- State-level contribution aggregates.
- Interactive state selection.
- Hover information.
- Geographic metric legend.
- State filters.
- No-data states.

Clearly label what the geographic metric represents.

A PAC mailing address does not necessarily represent the location where a contribution occurred. A candidate's state is not necessarily the transaction location.

Do not fabricate geographic relationships.

Individual address geocoding is deferred.

### Module D — Transaction Explorer

Requirements:

- Searchable transaction table.
- Sorting.
- Filtering.
- Transaction date.
- Contributor/committee.
- Recipient.
- Amount.
- Source identifier where available.
- Transaction details.
- CSV export of filtered records.

### Shared Interaction

The dashboard, network, map, and transaction explorer should share application state.

For example, selecting a PAC should update related charts, relationships, and transactions.

Avoid building disconnected visual demonstrations.

---

## 6. Features Deferred Until After the POC

Do not build these in version 0.1:

- Individual address geocoding.
- Live FEC API integration.
- AI-generated political analysis.
- Machine learning.
- Predictive analytics.
- User accounts.
- Database.
- Backend.
- Real-time data refresh.
- Advanced WebGPU effects.
- Full multi-cycle comparisons.
- Complex 3D geographic visualization.

The priority is a working application, not maximum feature count.

---

## 7. FEC Data Foundation

Use official Federal Election Commission bulk data.

Official sources:

- https://www.fec.gov/data/browse-data/
- https://www.fec.gov/data/browse-data/?tab=bulk-data

The initial POC may use the 2024 election cycle.

### Mandatory Schema Validation

Do not guess FEC field positions, schemas, or transaction classifications.

Before implementing the data parser:

1. Obtain the official source files.
2. Inspect their actual field layout.
3. Verify delimiter and encoding.
4. Confirm field definitions.
5. Confirm transaction-type meanings.
6. Verify committee and candidate identifier joins.
7. Test the parser against actual source records.
8. Document included and excluded transaction categories.

Earlier draft assumptions about FEC schemas are not authoritative until verified.

### Data Processing Requirements

The local Python process should:

1. Read official source files.
2. Validate schemas.
3. Normalize committee and candidate records.
4. Normalize transactions.
5. Join records using verified FEC identifiers.
6. Apply documented inclusion rules.
7. Calculate summary metrics.
8. Build PAC-to-candidate relationships.
9. Calculate state-level aggregates.
10. Generate compact JSON files.
11. Generate methodology metadata.
12. Validate output.

Preserve original FEC identifiers.

Document how the pipeline handles:

- Duplicate records.
- Amended filings.
- Refunds.
- Negative amounts.
- Missing fields.
- Excluded transaction types.

Never silently discard records.

---

## 8. Repository Structure

Start with this structure:

```text
pac-money-explorer/
│
├── index.html
├── package.json
├── package-lock.json
├── vite.config.js
├── README.md
├── .gitignore
│
├── public/
│   └── data/
│       ├── manifest.json
│       ├── summary.json
│       ├── committees.json
│       ├── candidates.json
│       ├── transactions.json
│       ├── relationships.json
│       ├── states.json
│       └── us-states.geojson
│
├── src/
│   ├── main.js
│   ├── styles.css
│   ├── data.js
│   ├── state.js
│   ├── dashboard.js
│   ├── network-2d.js
│   ├── network-3d.js
│   ├── state-map.js
│   └── transactions.js
│
├── scripts/
│   ├── validate_sources.py
│   └── prepare_data.py
│
└── .github/
    └── workflows/
        └── deploy.yml
```

Add files only when needed.

### JSON File Responsibilities

| File | Purpose |
|---|---|
| manifest.json | Dataset version and generation date |
| summary.json | Dashboard metrics |
| committees.json | PAC and committee information |
| candidates.json | Candidate information |
| transactions.json | Included transaction records |
| relationships.json | PAC-to-candidate connections |
| states.json | State-level aggregates |
| us-states.geojson | State boundary geometry |

Keep the JSON files compact.

Do not load all transaction records into browser memory unnecessarily.

---

## 9. Visual Design Direction

Create a sophisticated dark financial-intelligence interface.

### Visual Characteristics

- Deep navy or charcoal background.
- Restrained cyan and teal accents.
- Amber highlights for selected information.
- Clear typography.
- Subtle borders.
- Restrained glow effects.
- Consistent spacing.
- Readable data labels.
- Responsive desktop and tablet layouts.
- Accessible contrast.
- Reduced-motion support.

Avoid generic admin templates and excessive animation.

The data must remain the visual focus.

### Suggested Dashboard Layout

```text
┌───────────────────────────────────────────────────────────┐
│ PAC MONEY EXPLORER              Cycle / Search / Data      │
├──────────────┬────────────────────────────────────────────┤
│              │ NATIONAL OVERVIEW                          │
│ Overview     │                                            │
│              │ Total | PACs | Candidates | Transactions   │
│ Network      │                                            │
│              │ ┌────────────────────────────────────────┐ │
│ Geography    │ │                                        │ │
│              │ │     INTERACTIVE PAC NETWORK            │ │
│ Transactions │ │           [2D] [3D]                   │ │
│              │ │                                        │ │
│ Methodology  │ └────────────────────────────────────────┘ │
│              │                                            │
│              │ ┌──────────────────┐ ┌───────────────────┐ │
│              │ │ US STATE MAP     │ │ FINANCIAL CHART   │ │
│              │ └──────────────────┘ └───────────────────┘ │
│              │                                            │
│              │ TRANSACTION EXPLORER                        │
└──────────────┴────────────────────────────────────────────┘
```

This is a design guide, not a requirement to show every visualization simultaneously.

---

## 10. Development Roadmap

Build in small, testable milestones.

### Milestone 1 — Project Skeleton and Deployment

- Inspect the project folder.
- Create the Vite application.
- Build a minimal application shell.
- Configure GitHub Pages base path.
- Create GitHub Actions deployment workflow.
- Run local production build.
- Deploy to GitHub Pages.
- Verify the public URL.

**Exit condition:** A minimal static application is live.

### Milestone 2 — Data Foundation

- Verify FEC source schemas.
- Download source files.
- Build validation scripts.
- Implement Python processing.
- Generate static JSON.
- Validate records and aggregates.
- Document methodology.

**Exit condition:** Validated JSON loads into the website.

### Milestone 3 — Dashboard and Transactions

- Build dashboard.
- Add metrics.
- Add financial charts.
- Build transaction explorer.
- Add search and filters.
- Add CSV export.

**Exit condition:** Users can inspect and filter actual included records.

### Milestone 4 — Network and Geography

- Integrate Sigma.js.
- Build PAC/candidate network.
- Add interactive nodes and edges.
- Build US state map.
- Synchronize filters and selections.

**Exit condition:** The main visualizations work together.

### Milestone 5 — Optional 3D and Polish

- Integrate 3d-force-graph.
- Add 2D/3D switching.
- Add WebGL error handling.
- Optimize graph complexity.
- Test lower-powered devices.
- Optimize production build.
- Redeploy and test the live website.

**Exit condition:** The complete POC is stable and publicly accessible.

---

## 11. GitHub Pages Configuration

Use Vite with a repository-aware base path.

For a repository named `pac-money-explorer`, the configuration will generally be:

```javascript
import { defineConfig } from 'vite';

export default defineConfig({
  base: '/pac-money-explorer/',
});
```

The actual base path must match the real GitHub repository.

Use `npm run build` to generate the `dist/` folder.

GitHub Actions should:

1. Check out the repository.
2. Install dependencies.
3. Build the application.
4. Upload the `dist/` directory.
5. Deploy to GitHub Pages.

All data paths must work under the repository subpath.

Do not hardcode `/data/...` paths throughout the code.

Before declaring deployment successful:

- Inspect production HTML.
- Confirm built assets are referenced correctly.
- Confirm JSON loads at the public URL.
- Check browser console errors.
- Test the actual live site in a fresh browser session.

---

## 12. Performance Requirements

- Load summary metrics first.
- Lazy-load 3D.
- Keep 2D as the default.
- Limit graph complexity.
- Aggregate relationships where appropriate.
- Keep map geometry lightweight.
- Avoid unnecessary large assets.
- Handle failed JSON requests.
- Provide loading and empty states.
- Keep the application usable without WebGL.
- Avoid unnecessary continuous animation.

---

## 13. Cursor Development Instructions

Act as a pragmatic senior frontend and data engineer.

Your responsibility is to help build a focused, deployable POC.

### Rules

1. Stay within the POC scope.
2. Work one milestone at a time.
3. Inspect the existing repository before changing files.
4. Never assume a file or directory exists.
5. Explain which files you intend to create or modify.
6. Make small, coherent changes.
7. Run relevant checks after each implementation.
8. Never claim a build or deployment succeeded without verifying it.
9. Preserve existing working functionality.
10. Never invent FEC schemas, transaction codes, totals, or source data.
11. Verify uncertain data definitions against official documentation.
12. Do not introduce backend infrastructure.
13. Keep dependencies and bundle sizes controlled.
14. Ask before changing established product decisions.
15. Update README and build journal as meaningful milestones are completed.

### Required Progress Report

After each coding task, report:

**Objective:** What was implemented.

**Files changed:** Exact file paths.

**Checks run:** Exact commands.

**Results:** What passed and failed.

**Remaining issues:** Unresolved problems.

**Next step:** One recommended next task.

### Git Discipline

- Check `git status` before committing.
- Use small logical commits.
- Never commit credentials or secrets.
- Never commit `node_modules/`.
- Avoid committing large raw archives.
- Do not force-push without explicit approval.
- Do not rewrite Git history without approval.

---

## 14. Definition of Done

The POC is complete when:

- [ ] Vite production build succeeds.
- [ ] GitHub Pages website loads correctly.
- [ ] Dashboard displays metrics from the documented dataset.
- [ ] 2D PAC network displays actual included relationships.
- [ ] Optional 3D view works where supported.
- [ ] 3D failure does not break the application.
- [ ] US state map works.
- [ ] Transaction explorer supports search and filtering.
- [ ] CSV export works.
- [ ] Methodology and sources are visible.
- [ ] GitHub Pages repository paths work correctly.
- [ ] No backend or database is required.
- [ ] Partial datasets are not misrepresented as national totals.

---

## 15. First Cursor Task

**Do not build the entire application immediately.**

Start by inspecting the current workspace.

Then:

1. Determine whether the project folder is empty or contains an existing project.
2. Confirm the intended GitHub repository name.
3. Explain the Vite base-path configuration required for GitHub Pages.
4. Propose the smallest project structure for Milestone 1.
5. Create the initial Vite application shell.
6. Configure the GitHub Actions deployment workflow.
7. Run the local production build.
8. Explain the exact GitHub repository and Pages settings required for deployment.

**Do not begin FEC data processing or visualization development until the static deployment foundation is working.**

The first goal is simple:

**Get a minimal PAC Money Explorer application live on GitHub Pages. Then build the product incrementally on top of a verified deployment.**
