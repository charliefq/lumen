import { createHash } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";
import { setTimeout as wait } from "node:timers/promises";

const issuers = { CRM: 1108524, MSFT: 789019, NVDA: 1045810, RIVN: 1874178 };
const snapshotDir = new URL("../src/lib/demo/snapshots/", import.meta.url);
const contactProvenance = "User-Agent supplied via SEC_USER_AGENT (project contact)";
const operatingCash = "NetCashProvidedByUsedInOperatingActivities";

const concepts = {
  income: {
    revenue: ["RevenueFromContractWithCustomerExcludingAssessedTax", "Revenues", "SalesRevenueNet"],
    gross_profit: ["GrossProfit"],
    operating_income: ["OperatingIncomeLoss"],
    net_income: ["NetIncomeLoss"],
    eps_basic: ["EarningsPerShareBasic"],
    eps_diluted: ["EarningsPerShareDiluted"],
    weighted_average_shares_basic: ["WeightedAverageNumberOfSharesOutstandingBasic"],
    weighted_average_shares_diluted: ["WeightedAverageNumberOfDilutedSharesOutstanding"],
    income_before_tax: ["IncomeLossFromContinuingOperationsBeforeIncomeTaxesExtraordinaryItemsNoncontrollingInterest"],
    income_tax_expense: ["IncomeTaxExpenseBenefit"],
    interest_expense: ["InterestExpense", "InterestAndDebtExpense"],
    ebitda: [],
  },
  balance: {
    cash_and_equivalents: ["CashAndCashEquivalentsAtCarryingValue"],
    total_debt: ["LongTermDebtAndShortTermBorrowings"],
    total_equity: ["StockholdersEquity"],
    inventory: ["InventoryNet"],
    total_assets: ["Assets"],
    total_liabilities: ["Liabilities"],
    current_assets: ["AssetsCurrent"],
    current_liabilities: ["LiabilitiesCurrent"],
    shares_outstanding: ["CommonStockSharesOutstanding"],
  },
  cashflow: {
    operating_cash_flow: [operatingCash],
    capital_expenditures: ["PaymentsToAcquirePropertyPlantAndEquipment", "PaymentsToAcquireProductiveAssets"],
    free_cash_flow: [],
    stock_based_compensation: ["ShareBasedCompensation"],
    stock_repurchased: ["PaymentsForRepurchaseOfCommonStock"],
    dividends_paid: ["PaymentsOfDividends", "PaymentsOfDividendsCommonStock"],
    working_capital_change: ["IncreaseDecreaseInOperatingCapital"],
  },
};
const unitForField = {
  eps_basic: ["USD/shares", "USD/share"],
  eps_diluted: ["USD/shares", "USD/share"],
  weighted_average_shares_basic: ["shares", "shares"],
  weighted_average_shares_diluted: ["shares", "shares"],
  shares_outstanding: ["shares", "shares"],
};

const sha256 = bytes => createHash("sha256").update(bytes).digest("hex");
const validDate = value => typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value)
  && Number.isFinite(Date.parse(value)) && new Date(value).toISOString().slice(0, 10) === value;
const annualFiling = fact => ["10-K", "10-K/A"].includes(fact.form) && fact.fp === "FY"
  && /^\d{10}-\d{2}-\d{6}$/.test(fact.accn) && validDate(fact.end)
  && validDate(fact.filed) && fact.filed >= fact.end;

function annualPeriods(facts) {
  const byFiling = new Map();
  for (const fact of facts[operatingCash]?.units?.USD ?? []) {
    if (!annualFiling(fact) || !validDate(fact.start) || !Number.isFinite(fact.val)) continue;
    const days = (Date.parse(fact.end) - Date.parse(fact.start)) / 86400000 + 1;
    if (days < 335 || days > 395) continue;
    const current = byFiling.get(fact.accn);
    if (!current || fact.end > current.end) byFiling.set(fact.accn, fact);
  }
  const byPeriod = new Map();
  for (const fact of [...byFiling.values()].sort((a, b) =>
    b.end.localeCompare(a.end) || b.filed.localeCompare(a.filed) || b.accn.localeCompare(a.accn))) {
    if (!byPeriod.has(fact.end)) byPeriod.set(fact.end, fact);
  }
  return [...byPeriod.values()].slice(0, 5);
}

function factForField(facts, tags, unit, period, instant) {
  if (!tags.length) return { reason: "No direct standard SEC fact is mapped for this field." };
  for (const concept of tags) {
    const candidates = (facts[concept]?.units?.[unit] ?? []).filter(fact =>
      fact.accn === period.accn && fact.end === period.end && fact.filed === period.filed &&
      fact.form === period.form && (instant ? fact.start == null : fact.start === period.start) &&
      Number.isFinite(fact.val));
    if (new Set(candidates.map(fact => fact.val)).size > 1) {
      return { reason: "Conflicting SEC values for the same concept, unit and reporting period." };
    }
    if (candidates.length) return { concept, value: candidates[0].val };
  }
  return { reason: "No matching standard SEC fact in the selected annual filing, period and unit." };
}

function statementRows(facts, ticker, cik, statement, periods, fetchedAt) {
  return periods.map(period => {
    const sourceUrl = `https://www.sec.gov/Archives/edgar/data/${cik}/${period.accn.replaceAll("-", "")}/${period.accn}-index.htm`;
    const values = {}, fieldUnits = {}, fieldSources = {}, missingReasons = {};
    for (const [field, tags] of Object.entries(concepts[statement])) {
      const [secUnit, displayUnit] = unitForField[field] ?? ["USD", "USD"];
      const result = factForField(facts, tags, secUnit, period, statement === "balance");
      values[field] = result.value ?? null;
      fieldUnits[field] = result.concept ? displayUnit : null;
      if (result.concept) {
        fieldSources[field] = {
          concept: `us-gaap:${result.concept}`,
          unit: secUnit,
          form: period.form,
          period_end: period.end,
          filed: period.filed,
          accession: period.accn,
          source_url: sourceUrl,
        };
      } else {
        missingReasons[field] = result.reason;
      }
    }
    return {
      ticker, statement, fact_kind: "reported_statement", entity_id: String(cik),
      entity_id_scheme: "sec_cik", currency: "USD", unit: null, basis: "us-gaap",
      period_type: "annual", period_end: period.end, fiscal_year: period.fy ?? null,
      ...(statement === "balance" ? {} : { period_start: period.start }),
      observed_at: period.end, published_at: period.filed, retrieved_at: fetchedAt,
      source_url: sourceUrl, accession: period.accn, filing_date: period.filed, form: period.form,
      values, field_units: fieldUnits, field_sources: fieldSources, field_missing_reasons: missingReasons,
    };
  });
}

// Rewrite complete financial envelopes while preserving all other original bytes.
function replaceStatements(original, statements) {
  const seen = new Set();
  const result = original.replace(/^  "(financials-(?:income|balance|cashflow))": \{\n[\s\S]*?^  \}(?=,?\n)/gm,
    (_, key) => {
      if (seen.has(key)) throw new Error(`Duplicate section ${key}`);
      seen.add(key);
      return `  "${key}": ${JSON.stringify(statements[key], null, 2).replaceAll("\n", "\n  ")}`;
    });
  if (seen.size !== Object.keys(statements).length) throw new Error("Unexpected financial snapshot layout");
  JSON.parse(result);
  return result;
}

async function getCompanyFacts({ url, ticker, userAgent }) {
  const response = await fetch(url, {
    headers: { "User-Agent": userAgent, Accept: "application/json" },
    redirect: "error",
    signal: AbortSignal.timeout(30000),
  });
  if (!response.ok) {
    const headers = Object.fromEntries([...response.headers].map(([name, value]) =>
      [name, /cookie|authorization|token/i.test(name) ? "[redacted]" : value]));
    throw new Error(`${ticker} SEC Company Facts HTTP ${response.status}. Headers: ${JSON.stringify(headers)}`);
  }
  const raw = await response.text();
  return { raw, fetchedAt: new Date().toISOString() };
}

export async function refreshSecFinancials(loadFacts = getCompanyFacts) {
  const userAgent = process.env.SEC_USER_AGENT?.trim();
  if (!userAgent) throw new Error("Set SEC_USER_AGENT to the project contact before refreshing SEC financials.");

  const manifestUrl = new URL("manifest.json", snapshotDir);
  const manifest = JSON.parse(await readFile(manifestUrl, "utf8"));
  const outputs = [];
  const captures = {};
  for (const [ticker, cik] of Object.entries(issuers)) {
    if (outputs.length) await wait(200);
    const url = `https://data.sec.gov/api/xbrl/companyfacts/CIK${String(cik).padStart(10, "0")}.json`;
    const { raw, fetchedAt } = await loadFacts({ url, ticker, userAgent });
    const payload = JSON.parse(raw);
    const facts = payload.facts?.["us-gaap"];
    if (payload.cik !== cik || !facts) throw new Error(`Unexpected SEC payload for ${ticker}`);
    const periods = annualPeriods(facts);
    if (!periods.length) throw new Error(`No annual SEC periods found for ${ticker}`);

    const file = `${ticker}.json`;
    const target = new URL(file, snapshotDir);
    const original = await readFile(target, "utf8");
    const statements = Object.fromEntries(Object.keys(concepts).map(statement => [
      `financials-${statement}`, {
        contract_version: "1.0.0",
        operation: "financials",
        status: "available",
        reason: null,
        rows: statementRows(facts, ticker, cik, statement, periods, fetchedAt),
        provider: "sec",
        retrieved_at: fetchedAt,
        served_at: fetchedAt,
        cache: { state: "miss", age_seconds: 0 },
        limitations: [
          "Annual US-GAAP facts from SEC EDGAR Company Facts. Each value uses the matching annual filing.",
          "N/A means the snapshot has no matching, unambiguous direct SEC fact for that field.",
        ],
      },
    ]));
    const result = replaceStatements(original, statements);
    outputs.push({ target, result });
    manifest.files[file] = sha256(result);
    captures[ticker] = { url, fetchedAt, sha256: sha256(raw) };
  }

  manifest.financials = { source: "SEC EDGAR Company Facts", access: contactProvenance, captures };
  // Finish all fetches and validation before touching any committed snapshot.
  for (const { target, result } of outputs) await writeFile(target, result);
  await writeFile(manifestUrl, `${JSON.stringify(manifest, null, 2)}\n`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  refreshSecFinancials().catch(error => {
    console.error(error.message);
    process.exitCode = 1;
  });
}
