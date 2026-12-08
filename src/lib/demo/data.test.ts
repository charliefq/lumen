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
    for (const [name, expected] of Object.entries(manifest.files)) {
      const bytes = readFileSync(new URL(`./snapshots/${name}`, import.meta.url));
      expect(createHash("sha256").update(bytes).digest("hex")).toBe(expected);
    }
  });

  it("retains source dates and units on reported facts", () => {
    for (const symbol of DEMO_SYMBOLS) {
      const snapshot = demoData(symbol);
      expect(snapshot?.symbol).toBe(symbol);
      const row = snapshot?.statements.income.rows[0];
      expect(row?.metadata.period_end).toBeTruthy();
      expect(row?.units.revenue).toBeNull();
      expect(snapshot?.quote.metadata?.unit).toBe("USD/share");
      expect(snapshot?.modules.find(module => module.key === "financials-income")?.sourceUrls).toHaveLength(1);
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
