import type { DataEnvelope } from "@/lib/demo/types";
import { envelopeProvenance, finite, rowProvenance, text, type RowProvenance, type EnvelopeProvenance } from "./metadata";

export const STATEMENT_FIELDS = {
  income: ["revenue", "gross_profit", "operating_income", "net_income", "eps_basic", "eps_diluted", "weighted_average_shares_basic", "weighted_average_shares_diluted", "income_before_tax", "income_tax_expense", "interest_expense", "ebitda"],
  balance: ["cash_and_equivalents", "total_debt", "total_equity", "inventory", "total_assets", "total_liabilities", "current_assets", "current_liabilities", "shares_outstanding"],
  cashflow: ["operating_cash_flow", "capital_expenditures", "free_cash_flow", "stock_based_compensation", "stock_repurchased", "dividends_paid", "working_capital_change"],
} as const;
export type Statement = keyof typeof STATEMENT_FIELDS;
export type FinancialObservation = {
  symbol: string;
  factKind: "reported_statement" | "analyst_consensus";
  values: Record<string, number | null>;
  units: Record<string, string | null>;
  missingFields: string[];
  epsBasis?: string | null;
  /** Explicit source declaration of the date through which EPS splits are adjusted. Never inferred from retrieval/reference dates. */
  splitBasisAsOf?: string | null;
  metadata: RowProvenance;
};
export type FinancialOutcome = { rows: FinancialObservation[]; provenance: EnvelopeProvenance };
function record(value: unknown): Record<string, unknown> | null {
  return value !== null && typeof value === "object" && !Array.isArray(value) ? value as Record<string, unknown> : null;
}
function calendarDate(value: unknown) {
  return typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value) &&
    Number.isFinite(Date.parse(value)) && new Date(value).toISOString().slice(0, 10) === value;
}

/** Retain facts on their original currency/fiscal/share basis; no model coercion. */
export function projectFinancialRows(data: DataEnvelope, symbol: string, statement?: Statement): FinancialOutcome {
  const provenance = envelopeProvenance(data);
  if (data.status !== "available" && data.status !== "stale") return { rows: [], provenance };
  const fields = statement ? STATEMENT_FIELDS[statement] : ["eps_average", "revenue_average", "eps_analysts", "revenue_analysts"];
  const rows: FinancialObservation[] = [];
  for (const row of data.rows) {
    const values = record(row.values);
    const units = record(row.field_units);
    if (row.ticker !== symbol || !calendarDate(row.period_end) || !values ||
        (statement && row.statement !== statement) ||
        fields.some(field => values[field] != null && !finite(values[field]))) {
      return { rows: [], provenance: { ...provenance, status: "unavailable", reason: "INVALID_CENTRAL_FINANCIAL_ROWS" } };
    }
    rows.push({ symbol, factKind: statement ? "reported_statement" : "analyst_consensus",
      values: Object.fromEntries(fields.map(field => [field, finite(values[field]) ? values[field] : null])),
      units: Object.fromEntries(fields.map(field => [field, text(units?.[field])])),
      missingFields: fields.filter(field => !finite(values[field])),
      metadata: rowProvenance(row), epsBasis: text(row.eps_basis),
      splitBasisAsOf: calendarDate(row.split_basis_as_of) ? row.split_basis_as_of as string : null,
    });
  }
  return { rows, provenance: { ...provenance, status: rows.length ? data.status : "missing", reason: rows.length ? data.reason : "EMPTY_FINANCIAL_ROWS" } };
}
