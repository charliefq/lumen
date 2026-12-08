import type { FinancialOutcome, Statement } from "@/lib/shared-data/fundamentals";
import type { Quote } from "@/lib/market-data/types";

export type DataEnvelope = {
  contract_version: string;
  operation: string;
  status: string;
  reason: string | null;
  rows: Record<string, unknown>[];
  provider: string | null;
  retrieved_at: string | null;
  served_at: string;
  cache: { state: string; age_seconds: number | null };
  limitations: string[];
  truncated?: boolean;
  range_completeness?: string;
};

export type DemoData = {
  symbol: string;
  name: string;
  frozenAt: string;
  quote: Quote;
  modules: {
    key: string;
    provider: string | null;
    capturedAt: string | null;
    status: string;
    reason: string | null;
    limitations: string[];
    sourceUrls: string[];
  }[];
  statements: Record<Statement, FinancialOutcome>;
};
