# Demo data sources

The offline demo uses SEC EDGAR for issuer identity and annual income, balance sheet, and cash flow facts. The [snapshot manifest](../src/lib/demo/snapshots/manifest.json) pins all four demo files and records identity verification dates, Company Facts retrieval times, and Company Facts response hashes. The snapshot date records assembly. Filing dates, reporting periods, and source capture times are recorded separately.

## Issuer identity and market close

Issuer name, common-stock ticker, and exchange come from each Form 10-K cover page. The EDGAR filing index supplies the CIK, accession, and filing date. These fields describe the issuer and listing as filed.

| Ticker | Registrant | SEC CIK | SEC source |
| --- | --- | --- | --- |
| CRM | Salesforce, Inc. | 0001108524 | [Form 10-K](https://www.sec.gov/Archives/edgar/data/1108524/000110852426000060/crm-20260131.htm) |
| MSFT | Microsoft Corporation | 0000789019 | [Form 10-K](https://www.sec.gov/Archives/edgar/data/789019/000119312526323660/msft-20260630.htm) |
| NVDA | NVIDIA Corporation | 0001045810 | [Form 10-K](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000021/nvda-20260125.htm) |
| RIVN | Rivian Automotive, Inc. | 0001874178 | [Form 10-K](https://www.sec.gov/Archives/edgar/data/1874178/000187417826000008/rivn-20251231.htm) |

Market close is unavailable for every company. EDGAR publishes filings and extracted XBRL facts, and the demo has no daily market-close feed. The quote record has a reason and an empty row list. [SEC EDGAR API documentation](https://www.sec.gov/search-filings/edgar-application-programming-interfaces)

## Annual statement facts

The refresh selects US-GAAP facts in the same annual filing and reporting period, in the reported units. Each value records its concept, form, period end, filed date, accession, and filing link. The filing period end is the comparison key. Missing and conflicting facts stay N/A with a reason. Free cash flow and EBITDA stay N/A in this mapping, which copies directly mapped standard facts. Reported EPS preserves the issuer-tagged value.

The latest periods in the frozen demo are shown below. All values in the table are USD.

| Ticker | Field | Period end | Value | SEC accession | Filed |
| --- | --- | --- | ---: | --- | --- |
| CRM | Revenue | 2026-01-31 | 41,525,000,000 | [0001108524-26-000060](https://www.sec.gov/Archives/edgar/data/1108524/000110852426000060/0001108524-26-000060-index.htm) | 2026-03-02 |
| CRM | Net income | 2026-01-31 | 7,457,000,000 | [0001108524-26-000060](https://www.sec.gov/Archives/edgar/data/1108524/000110852426000060/0001108524-26-000060-index.htm) | 2026-03-02 |
| CRM | Operating cash flow | 2026-01-31 | 14,996,000,000 | [0001108524-26-000060](https://www.sec.gov/Archives/edgar/data/1108524/000110852426000060/0001108524-26-000060-index.htm) | 2026-03-02 |
| MSFT | Revenue | 2026-06-30 | 331,839,000,000 | [0001193125-26-323660](https://www.sec.gov/Archives/edgar/data/789019/000119312526323660/0001193125-26-323660-index.htm) | 2026-07-29 |
| MSFT | Net income | 2026-06-30 | 133,749,000,000 | [0001193125-26-323660](https://www.sec.gov/Archives/edgar/data/789019/000119312526323660/0001193125-26-323660-index.htm) | 2026-07-29 |
| MSFT | Operating cash flow | 2026-06-30 | 182,935,000,000 | [0001193125-26-323660](https://www.sec.gov/Archives/edgar/data/789019/000119312526323660/0001193125-26-323660-index.htm) | 2026-07-29 |
| NVDA | Revenue | 2026-01-25 | 215,938,000,000 | [0001045810-26-000021](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000021/0001045810-26-000021-index.htm) | 2026-02-25 |
| NVDA | Net income | 2026-01-25 | 120,067,000,000 | [0001045810-26-000021](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000021/0001045810-26-000021-index.htm) | 2026-02-25 |
| NVDA | Operating cash flow | 2026-01-25 | 102,718,000,000 | [0001045810-26-000021](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000021/0001045810-26-000021-index.htm) | 2026-02-25 |
| RIVN | Revenue | 2025-12-31 | 5,387,000,000 | [0001874178-26-000008](https://www.sec.gov/Archives/edgar/data/1874178/000187417826000008/0001874178-26-000008-index.htm) | 2026-02-12 |
| RIVN | Net income | 2025-12-31 | -3,646,000,000 | [0001874178-26-000008](https://www.sec.gov/Archives/edgar/data/1874178/000187417826000008/0001874178-26-000008-index.htm) | 2026-02-12 |
| RIVN | Operating cash flow | 2025-12-31 | -779,000,000 | [0001874178-26-000008](https://www.sec.gov/Archives/edgar/data/1874178/000187417826000008/0001874178-26-000008-index.htm) | 2026-02-12 |

## Refresh annual statements

Set `SEC_USER_AGENT` to the approved project contact in your local shell and run the refresh from the repository root.

```bash
node scripts/refresh-sec-financials.mjs
```

The script requests one Company Facts response per ticker. It validates the four responses before writing snapshots, preserves the pinned identity and empty quote sections, and updates the snapshot date and hashes. The refresh writes only selected statement facts and provenance. To refresh identity, verify the name, ticker, exchange, and CIK on the SEC cover page and filing index, then update the matching identity record and manifest capture.
