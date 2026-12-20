# Lumen

Lumen is a company-research workspace that keeps every number next to its evidence: the filing it came from, the reporting period, the unit, and when it was captured. When a value is missing, Lumen says so and explains why instead of filling the gap.

**Personal research project, not investment advice.** Lumen is built and maintained by Charlie Chen as an independent project. It never places, modifies or cancels trades.

[Live app: www.lumendeskapp.com](https://www.lumendeskapp.com) · [About the project](https://www.lumendeskapp.com/about)

## What is in this repository

This repository is Lumen's public showcase: a self-contained demo that runs offline from dated SEC EDGAR snapshots of four companies (Microsoft, NVIDIA, Salesforce and Rivian). It needs no sign-in, API keys or environment variables.

The live app's data pipeline, accounts and valuation models are private and are not part of this repository. In the demo, valuation shows N/A, and market close shows "Unavailable" with the reason, because EDGAR does not publish daily prices.

## What you can try

- **Company**: reported annual income statement, balance sheet and cash flow facts, each with its unit, reporting period and capture time.
- **Evidence**: why each figure is shown or withheld, and what to verify next.
- **Sources**: links to the original Form 10-K filings, with capture times and limitations.
- **Ask**: type a question such as "What is the EPS source?". The demo answers by looking up the facts on screen. It does not call a language model.
- **Thesis**: write a research note. It stays in the current browser tab and is never sent to a server.

## Architecture

```mermaid
flowchart TB
    subgraph repo["This repository · public, runs offline"]
        direction TB
        sec["SEC EDGAR filings<br/>Form 10-K cover pages and XBRL Company Facts"] --> snap["Dated JSON snapshots<br/>SHA-256 pinned in a manifest"]
        snap --> proj["Typed projections<br/>identity · statements · provenance"]
        proj --> rules["Evidence rules<br/>value, unit and period must all be present"]
        rules --> ui["React demo<br/>Company · Evidence · Sources · Ask · Thesis"]
        proj --> api["Read-only JSON API<br/>GET /api/demo?symbol=MSFT"]
        ui --> thesis["Thesis note<br/>browser tab only"]
    end
    subgraph live["Live app · www.lumendeskapp.com · private code"]
        direction LR
        publisher["Scheduled data publisher"] --> store[("Published data store")]
        store --> web["Next.js web app"]
        web --> models["Valuation models<br/>server-side only"]
    end
    repo ~~~ live
```

Design choices you can check in the code:

- **No silent gaps.** A figure is displayed only when its value, unit and reporting period are all present. Otherwise the demo shows N/A and the missing evidence ([decision trees and worked examples](docs/research-decisions.md)).
- **Reproducible data.** Each snapshot file's SHA-256 hash is recorded in [`manifest.json`](src/lib/demo/snapshots/manifest.json), and the tests fail if a file changes without a manifest update. Every row links back to its filing on sec.gov ([data sources](docs/data-sources.md)).
- **Provenance travels with the data.** Typed projections carry the provider, capture time, filing and limitations into the UI and the API.
- **Proprietary logic stays private.** Valuation models run server-side in the live app only. A guard workflow rejects valuation code paths, environment files and leaked secrets in this repository.

## Run the SEC-only demo

You need Node.js 22 and npm. From a fresh clone:

```bash
git clone https://github.com/charliefq/lumen.git
cd lumen
npm ci
npm run dev
```

Open <http://127.0.0.1:43217>, pick a ticker, and switch between the tabs. To call the JSON API directly:

```bash
curl "http://127.0.0.1:43217/api/demo?symbol=MSFT"
```

Run the checks:

```bash
npm run lint
npm run typecheck
npm test
npm run build
```

The snapshots are committed, so refreshing them is optional. To rebuild them from SEC EDGAR, follow [docs/data-sources.md](docs/data-sources.md).

## Screenshots

The Microsoft (MSFT) Company view shows reported revenue of 331,839,000,000 USD for the annual period ended 2026-06-30. Market close is unavailable and valuation is N/A.

![Microsoft (MSFT) offline Company view on desktop, showing SEC revenue and valuation N/A](docs/screenshots/demo-msft-sec-desktop-2026-12-09.png)

<img src="docs/screenshots/demo-msft-sec-mobile-2026-12-09.png" alt="Microsoft (MSFT) offline Company view on mobile, with company selection and market-close availability" width="390">
<img src="docs/screenshots/demo-msft-sec-mobile-details-2026-12-09.png" alt="Microsoft (MSFT) offline Company view on mobile, showing SEC annual financials and valuation N/A" width="390">

[Screenshot provenance](docs/screenshots/provenance.json)

## Stack

Next.js 16, React 19, TypeScript, Tailwind CSS 4, Vitest and ESLint. A GitHub Actions guard is configured to run on pull requests and on pushes to `main`.

## Disclaimer and license

Lumen is a personal research project, not investment advice. The demo shows facts reported in public SEC filings. It makes no recommendations, ratings or price targets. Check the original filings before relying on any figure.

[MIT license](LICENSE)

## 中文简介

Lumen 是 Charlie Chen 独立开发的个人研究项目：一个公司研究工作台。每个数字旁都标明来源文件、报告期、单位和采集时间；数据缺失时显示 N/A 并说明原因，绝不补造数字。本仓库是公开展示版，仅使用 SEC EDGAR 年报快照，可离线运行，无需登录或 API 密钥（运行方法见上文 “Run the SEC-only demo”）。估值模型只在线上应用的服务器端运行，不在本仓库中。

**个人研究项目，不构成投资建议。** Lumen 不会下单、修改或取消任何交易。
