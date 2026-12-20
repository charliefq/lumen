import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { describe, expect, it, vi } from "vitest";
import { GET } from "@/app/api/demo/route";
import { demoData, DEMO_SYMBOLS } from "./data";
import manifest from "./snapshots/manifest.json";

vi.mock("server-only", () => ({}));

describe("public company research snapshot", () => {
  it("preserves the pinned source envelopes", () => {
    expect(DEMO_SYMBOLS).toEqual(["NVDA", "MSFT", "CRM", "RIVN"]);
    expect(Object.keys(manifest.files).sort()).toEqual(DEMO_SYMBOLS.map(symbol => `${symbol}.json`).sort());
    for (const [name, expected] of Object.entries(manifest.files)) {
      const bytes = readFileSync(new URL(`./snapshots/${name}`, import.meta.url));
      expect(createHash("sha256").update(bytes).digest("hex")).toBe(expected);
    }
  });

  it.each([
    ["CRM", "Salesforce, Inc."],
    ["MSFT", "Microsoft Corporation"],
    ["NVDA", "NVIDIA Corporation"],
    ["RIVN", "Rivian Automotive, Inc."],
  ] as const)("uses SEC identity and explicitly withholds the market close for %s", async (symbol, name) => {
    const raw = readFileSync(new URL(`./snapshots/${symbol}.json`, import.meta.url), "utf8");
    const capture = manifest.identity.captures[symbol];
    const envelopes = JSON.parse(raw) as Record<string, { provider: string | null; rows: { source_url?: unknown }[] }>;
    // Allowlist: every bundled section is SEC-sourced or explicitly empty, and every row links to sec.gov.
    for (const envelope of Object.values(envelopes)) {
      expect([null, "sec"]).toContain(envelope.provider);
      for (const row of envelope.rows) expect(new URL(String(row.source_url)).hostname).toBe("www.sec.gov");
    }
    const { identity, quote } = envelopes;
    expect(identity.rows).toHaveLength(1);
    expect(identity.rows[0]).toMatchObject({
      ticker: symbol,
      name,
      entity_id: capture.cik,
      entity_id_scheme: "sec_cik",
      accession: capture.accession,
      filing_date: capture.filed,
      source_url: capture.url,
    });
    expect(quote).toMatchObject({ rows: [], provider: null, retrieved_at: null, ...manifest.quote });

    const response = GET(new Request(`http://localhost/api/demo?symbol=${symbol}`));
    expect(response.status).toBe(200);
    const snapshot = await response.json();
    expect(snapshot.name).toBe(name);
    expect(snapshot.modules).toContainEqual(expect.objectContaining({
      key: "identity", provider: "sec", status: "available",
      capturedAt: capture.verifiedAt, sourceUrls: [capture.url],
    }));
    expect(snapshot.modules).toContainEqual(expect.objectContaining({
      key: "quote", provider: null, status: "unavailable", capturedAt: null,
      reason: manifest.quote.reason, sourceUrls: [],
    }));
    expect(snapshot.quote).toMatchObject({
      last: null, prevClose: null, change: null, changePct: null, asOf: null,
      source: null, delayed: false, dataStatus: "unavailable", reason: manifest.quote.reason,
    });
    expect(snapshot.quote.freshness).toBeUndefined();
  });

  it("proves the SEC filing, period, and unit behind every projected financial value", () => {
    for (const symbol of DEMO_SYMBOLS) {
      const snapshot = demoData(symbol)!;
      const bytes = readFileSync(new URL(`./snapshots/${symbol}.json`, import.meta.url));
      const raw = JSON.parse(bytes.toString());
      expect(snapshot.statements.income.rows[0].units.revenue).toBe("USD");
      for (const statement of ["income", "balance", "cashflow"] as const) {
        const envelope = raw[`financials-${statement}`];
        const { rows, provenance } = snapshot.statements[statement];
        expect(provenance.provider).toBe("sec");
        expect(rows.length).toBeGreaterThan(0);
        expect(rows).toHaveLength(envelope.rows.length);
        for (const [index, row] of rows.entries()) {
          const record = envelope.rows[index];
          for (const [field, value] of Object.entries(row.values)) {
            if (value == null) {
              expect(record.field_missing_reasons[field]).toBeTruthy();
              continue;
            }
            const source = record.field_sources[field];
            expect(source.concept).toMatch(/^us-gaap:[A-Za-z]+$/);
            expect(source.form).toMatch(/^10-K(?:\/A)?$/);
            expect(source.accession).toMatch(/^\d{10}-\d{2}-\d{6}$/);
            expect(source.period_end).toBe(row.metadata.period_end);
            expect(source.filed).toMatch(/^\d{4}-\d{2}-\d{2}$/);
            expect(source.filed).toBe(row.metadata.filing_date);
            expect(source.source_url).toBe(
              `https://www.sec.gov/Archives/edgar/data/${record.entity_id}/${source.accession.replaceAll("-", "")}/${source.accession}-index.htm`,
            );
            expect(source.source_url).toBe(row.metadata.source_url);
            expect(row.units[field]).toBeTruthy();
            expect(value).toBe(record.values[field]);
          }
        }
      }
    }
  });

  it("serves a snapshot without valuation fields", async () => {
    const response = GET(new Request("http://localhost/api/demo?symbol=crm"));
    expect(response.status).toBe(200);
    const data = await response.json();
    expect(data.symbol).toBe("CRM");
    const keys: string[] = [];
    JSON.stringify(data, (key, value: unknown) => {
      keys.push(key);
      return value;
    });
    expect(keys.filter(key => /valuation|scenario|fair[_ ]?value/i.test(key))).toEqual([]);
  });

  it("rejects unknown symbols and unexpected query parameters", () => {
    expect(GET(new Request("http://localhost/api/demo?symbol=UNKNOWN")).status).toBe(404);
    expect(GET(new Request("http://localhost/api/demo?symbol=NVDA&symbol=CRM")).status).toBe(400);
    expect(GET(new Request("http://localhost/api/demo?symbol=CRM&live=1")).status).toBe(400);
  });
});
