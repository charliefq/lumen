# Demo data sources

The offline demo keeps its existing Massive quote and reference identity, including the dates and any missing identity fields in that capture. Annual income, balance sheet, and cash flow data use SEC EDGAR Company Facts. SEC retrieval times and response hashes are in the [snapshot manifest](../src/lib/demo/snapshots/manifest.json). The original freeze date describes the retained quote and identity capture. Each statement has its own retrieval date.

The refresh uses US-GAAP facts in the same annual filing and reporting period, in the reported units. Each value records its concept, form, period end, filed date, accession, and filing link. The filing period end is the comparison key. Missing and conflicting facts stay N/A with a reason. Free cash flow and EBITDA stay N/A in this mapping because the refresh only copies directly mapped standard facts. The EPS field preserves the issuer-tagged value.

## Refresh financial statements for all four companies

Set `SEC_USER_AGENT` to the approved project contact in your local shell before running the refresh.

```bash
node scripts/refresh-sec-financials.mjs
```

User-Agent supplied via SEC_USER_AGENT (project contact). The script requests one Company Facts payload per ticker and exits on a failed request before writing snapshot files. It leaves the original quote and identity bytes in place.

## Latest annual periods at the source switch

The SEC values are reported in USD. The SimFin column shows the raw snapshot values, whose field units were unverified. The prior SimFin snapshot and the SEC snapshot use different fiscal periods for all four issuers. The comparison documents the source switch and period change.

| Ticker | Field | Old SimFin period end | Old SimFin value | SEC period end | SEC value | SEC accession | SEC filed |
| --- | --- | --- | ---: | --- | ---: | --- | --- |
| CRM | Revenue | 2025-01-31 | 37,895,000,000 | 2026-01-31 | 41,525,000,000 | [0001108524-26-000060](https://www.sec.gov/Archives/edgar/data/1108524/000110852426000060/0001108524-26-000060-index.htm) | 2026-03-02 |
| CRM | Net income | 2025-01-31 | 6,197,000,000 | 2026-01-31 | 7,457,000,000 | [0001108524-26-000060](https://www.sec.gov/Archives/edgar/data/1108524/000110852426000060/0001108524-26-000060-index.htm) | 2026-03-02 |
| CRM | Operating cash flow | 2025-01-31 | 13,092,000,000 | 2026-01-31 | 14,996,000,000 | [0001108524-26-000060](https://www.sec.gov/Archives/edgar/data/1108524/000110852426000060/0001108524-26-000060-index.htm) | 2026-03-02 |
| MSFT | Revenue | 2025-06-30 | 281,724,000,000 | 2026-06-30 | 331,839,000,000 | [0001193125-26-323660](https://www.sec.gov/Archives/edgar/data/789019/000119312526323660/0001193125-26-323660-index.htm) | 2026-07-29 |
| MSFT | Net income | 2025-06-30 | 101,832,000,000 | 2026-06-30 | 133,749,000,000 | [0001193125-26-323660](https://www.sec.gov/Archives/edgar/data/789019/000119312526323660/0001193125-26-323660-index.htm) | 2026-07-29 |
| MSFT | Operating cash flow | 2025-06-30 | 136,162,000,000 | 2026-06-30 | 182,935,000,000 | [0001193125-26-323660](https://www.sec.gov/Archives/edgar/data/789019/000119312526323660/0001193125-26-323660-index.htm) | 2026-07-29 |
| NVDA | Revenue | 2025-01-31 | 130,497,000,000 | 2026-01-25 | 215,938,000,000 | [0001045810-26-000021](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000021/0001045810-26-000021-index.htm) | 2026-02-25 |
| NVDA | Net income | 2025-01-31 | 72,880,000,000 | 2026-01-25 | 120,067,000,000 | [0001045810-26-000021](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000021/0001045810-26-000021-index.htm) | 2026-02-25 |
| NVDA | Operating cash flow | 2025-01-31 | 64,089,000,000 | 2026-01-25 | 102,718,000,000 | [0001045810-26-000021](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000021/0001045810-26-000021-index.htm) | 2026-02-25 |
| RIVN | Revenue | 2024-12-31 | 4,970,000,000 | 2025-12-31 | 5,387,000,000 | [0001874178-26-000008](https://www.sec.gov/Archives/edgar/data/1874178/000187417826000008/0001874178-26-000008-index.htm) | 2026-02-12 |
| RIVN | Net income | 2024-12-31 | -4,747,000,000 | 2025-12-31 | -3,646,000,000 | [0001874178-26-000008](https://www.sec.gov/Archives/edgar/data/1874178/000187417826000008/0001874178-26-000008-index.htm) | 2026-02-12 |
| RIVN | Operating cash flow | 2024-12-31 | -1,716,000,000 | 2025-12-31 | -779,000,000 | [0001874178-26-000008](https://www.sec.gov/Archives/edgar/data/1874178/000187417826000008/0001874178-26-000008-index.htm) | 2026-02-12 |
