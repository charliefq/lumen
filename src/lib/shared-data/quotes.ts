import type { DataEnvelope } from "@/lib/demo/types";
import { envelopeProvenance, finite, instant, rowProvenance, text } from "./metadata";
import type { Quote } from "@/lib/market-data/types";

export function projectQuote(data: DataEnvelope, symbol: string): Quote {
  const provenance = envelopeProvenance(data);
  const quote: Quote = {
    symbol, last: null, prevClose: null, change: null, changePct: null,
    currency: "N/A", source: null, delayed: false, asOf: null,
    dataStatus: data.status, reason: data.reason, provenance,
  };
  if (data.status !== "available" && data.status !== "stale") return quote;
  const row = data.rows[0];
  if (data.rows.length !== 1 || row?.ticker !== symbol || row.metric !== "close" ||
      row.price_status !== "confirmed_close" || !finite(row.value) || row.value <= 0) {
    return { ...quote, dataStatus: "unavailable", reason: "INVALID_CENTRAL_QUOTE",
      provenance: { ...provenance, status: "unavailable", reason: "INVALID_CENTRAL_QUOTE" } };
  }
  const metadata = rowProvenance(row);
  // Preserve the listed currency and leave unsupported share units unavailable.
  if (row.currency !== "USD" || row.unit !== "USD/share") {
    return { ...quote, currency: text(row.currency) ?? "N/A", metadata,
      dataStatus: "missing", reason: "QUOTE_CURRENCY_OR_SHARE_UNIT_UNSUPPORTED",
      provenance: { ...provenance, status: "missing", reason: "QUOTE_CURRENCY_OR_SHARE_UNIT_UNSUPPORTED" } };
  }
  return { ...quote, last: row.value, currency: row.currency, metadata,
    source: "charlie-data", delayed: true, freshness: "delayed",
    asOf: instant(row.observed_at) ?? instant(row.provider_timestamp),
    cacheStatus: data.status === "stale" ? "stale" : undefined,
    cacheAgeMs: data.cache.age_seconds == null ? null : data.cache.age_seconds * 1000,
  };
}
