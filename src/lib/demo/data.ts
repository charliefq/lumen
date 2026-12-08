import "server-only";
import nvda from "./snapshots/NVDA.json";
import msft from "./snapshots/MSFT.json";
import crm from "./snapshots/CRM.json";
import rivn from "./snapshots/RIVN.json";
import manifest from "./snapshots/manifest.json";
import { projectQuote } from "@/lib/shared-data/quotes";
import { projectFinancialRows, type Statement } from "@/lib/shared-data/fundamentals";
import type { DataEnvelope, DemoData } from "./types";

const fixtures = { NVDA: nvda, MSFT: msft, CRM: crm, RIVN: rivn };
export const DEMO_SYMBOLS = Object.keys(fixtures);
export function isDemoSymbol(value: string): value is keyof typeof fixtures { return Object.hasOwn(fixtures, value); }

const moduleKeys = ["identity", "quote", "financials-income", "financials-balance", "financials-cashflow"] as const;

export function demoData(symbol: string): DemoData | null {
  if (!isDemoSymbol(symbol)) return null;
  const snapshot = fixtures[symbol];
  const statements = Object.fromEntries(
    (["income", "balance", "cashflow"] as Statement[]).map(statement => [
      statement,
      projectFinancialRows(snapshot[`financials-${statement}`], symbol, statement),
    ]),
  ) as DemoData["statements"];
  const identity = snapshot.identity.rows[0];
  return {
    symbol,
    name: typeof identity?.name === "string" ? identity.name : symbol,
    frozenAt: manifest.frozenAt,
    quote: projectQuote(snapshot.quote, symbol),
    statements,
    modules: moduleKeys.map(key => {
      const data: DataEnvelope = snapshot[key];
      return {
        key,
        provider: data.provider,
        capturedAt: data.retrieved_at,
        status: data.status,
        reason: data.reason,
        limitations: data.limitations,
        sourceUrls: [...new Set(data.rows.flatMap(row => {
          try {
            const url = new URL(String(row.source_url));
            return url.protocol === "https:" && !url.username && !url.password && !url.search && !url.hash
              ? [url.href]
              : [];
          } catch {
            return [];
          }
        }))],
      };
    }),
  };
}
