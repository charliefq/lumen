import type { DataEnvelope } from "@/lib/demo/types";
import type { EnvelopeProvenance, RowProvenance } from "@/lib/shared-data/metadata";

export type QuoteSource = "charlie-data" | "desk" | "yahoo" | "stooq" | "alphavantage" | "nasdaq" | "cache" | "polygon" | "alpaca";
export type QuoteFreshness = "live" | "delayed";

export type Quote = {
  dataStatus?: DataEnvelope["status"];
  reason?: string | null;
  provenance?: EnvelopeProvenance;
  metadata?: RowProvenance;
  deskStatus?: "LIVE" | "CLOSED" | "STALE" | "OFFLINE";
  symbol: string;
  last: number | null;
  prevClose: number | null;
  change: number | null;
  changePct: number | null;
  currency: string;
  source: QuoteSource | null;
  delayed: boolean;
  freshness?: QuoteFreshness;
  asOf: string | null;
  cacheStatus?: "fresh" | "stale";
  cacheAgeMs?: number | null;
};
