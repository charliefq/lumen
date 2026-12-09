# Lumen

Lumen is a financial research workspace built by Charlie Chen as an independent project. It brings company facts and source disclosures into the same view so readers can see where the data came from, when it was captured, and which fields are unavailable.

[Open live Lumen](https://www.lumendeskapp.com) · [Live service status](https://www.lumendeskapp.com/status)

## Explore the public demo

- **Company research** — switch between company snapshots and inspect completed-session quotes, reported financials, units, and periods.
- **Source provenance** — see provider names, capture dates, original source links, and availability notes alongside the data.
- **Evidence decisions** — see why a fact displays or stays unavailable and what to verify next.
- **Research notes** — look up facts from the selected snapshot and save a thesis note for the current browser session.

The local showcase runs on dated snapshots without sign-in. Valuation displays as N/A in this edition.
Provider data is attributed in the Sources tab and remains subject to its original terms.

## How a research decision works

```mermaid
flowchart LR
    A["Reported snapshot field"] --> B{"Value, unit, and period present?"}
    B -- Yes --> C["Show fact and source context"]
    B -- No --> D["Show N/A and the missing evidence"]
```

[Decision trees, worked examples, and expected effects](docs/research-decisions.md)

## Screenshots

The offline demo shows the Microsoft (MSFT) Company view. SEC EDGAR reports revenue of 331,839,000,000 USD for the annual period ended 2026-06-30. The quote remains a dated snapshot, and valuation displays as N/A.

![Microsoft (MSFT) offline Company view on desktop, showing SEC revenue and valuation N/A](docs/screenshots/demo-msft-sec-desktop-2026-12-08.png)

<img src="docs/screenshots/demo-msft-sec-mobile-2026-12-08.png" alt="Microsoft (MSFT) offline Company view on mobile, with company selection and the delayed quote" width="390">
<img src="docs/screenshots/demo-msft-sec-mobile-details-2026-12-08.png" alt="Microsoft (MSFT) offline Company view on mobile, showing SEC annual financials and valuation N/A" width="390">

[Earlier service-status capture provenance](docs/screenshots/provenance.json)

## Architecture

```text
Dated source snapshots
    → Quote and financial statement projections
    → Next.js page and read-only demo API
    → React research workspace

Thesis notes → Browser session storage
```

**Stack** — Next.js, React, TypeScript, Tailwind CSS, ESLint, and Vitest.

## Run locally

Run these commands from the repository root with Node.js 22 installed.

```bash
npm ci
npm run dev
```

Open the local address printed by Next.js and select a company. The source tab shows the original observation and capture dates.

Run the checks from the same directory.

```bash
npm run lint
npm run typecheck
npm run build
npm test
```

## Project status and license

Charlie Chen is Lumen’s creator and developer. This public showcase is for research and learning only. It does not provide investment advice or execute broker orders.

[MIT license](LICENSE)
