import type { DataEnvelope } from "@/lib/demo/types";

export const text = (v: unknown) => typeof v === "string" ? v : null;
export const finite = (v: unknown): v is number => typeof v === "number" && Number.isFinite(v);
export const instant = (v: unknown) => typeof v === "string" && /^\d{4}-\d{2}-\d{2}T.+(?:Z|[+-]\d{2}:\d{2})$/.test(v) && Number.isFinite(Date.parse(v)) ? v : null;

/** Explicit public projection. Never pass an arbitrary provider row to a view. */
export function rowProvenance(m: Record<string, unknown>) {
  let source: string | null = null;
  try {
    const url = new URL(String(m.source_url));
    if (url.protocol === "https:" && !url.username && !url.password && !url.search && !url.hash) source = url.href;
  } catch { /* Missing provenance stays missing. */ }
  return {
    security_id: text(m.security_id), entity_id: text(m.entity_id), exchange: text(m.exchange),
    currency: text(m.currency), unit: text(m.unit), ads_ratio: finite(m.ads_ratio) ? m.ads_ratio : null,
    period_end: text(m.period_end), fiscal_year: typeof m.fiscal_year === "number" ? m.fiscal_year : text(m.fiscal_year),
    period_type: text(m.period_type), basis: text(m.basis), share_basis: text(m.share_basis),
    observed_at: text(m.observed_at), published_at: text(m.published_at), retrieved_at: text(m.retrieved_at),
    source_url: source, session: text(m.session), entitlement: text(m.entitlement),
    timestamp_basis: text(m.timestamp_basis), adjustment: text(m.adjustment),
    price_status: text(m.price_status), market_date: text(m.market_date),
    provider_timestamp: text(m.provider_timestamp), observation_date: text(m.observation_date),
    freshness: text(m.freshness),
    published_at_basis: text(m.published_at_basis),
    filing_date: text(m.filing_date), entity_id_scheme: text(m.entity_id_scheme),
    security_id_scheme: text(m.security_id_scheme), reference_updated_at: text(m.reference_updated_at),
    period_start: text(m.period_start), accession: text(m.accession), form: text(m.form),
    fiscal_year_basis: text(m.fiscal_year_basis), capex_sign: text(m.capex_sign),
    shares_outstanding_date: text(m.shares_outstanding_date), period_basis: text(m.period_basis),
    listing_date: text(m.listing_date),
  };
}

export function envelopeProvenance(data: DataEnvelope) {
  return {
    contract_version: data.contract_version, operation: data.operation,
    provider: data.provider, retrieved_at: data.retrieved_at, served_at: data.served_at,
    cache: { state: data.cache.state, age_seconds: data.cache.age_seconds },
    limitations: data.limitations, truncated: typeof data.truncated === "boolean" ? data.truncated : null,
    range_completeness: typeof data.range_completeness === "string" ? data.range_completeness : "not_verified",
    source_status: data.status, status: data.status, reason: data.reason,
  };
}

export type RowProvenance = ReturnType<typeof rowProvenance>;
export type EnvelopeProvenance = ReturnType<typeof envelopeProvenance>;
