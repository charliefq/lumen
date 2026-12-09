"use client";
import Link from "next/link";
import { useRef, useState } from "react";
import type { DemoData } from "@/lib/demo/types";
import { assessEvidence } from "@/lib/demo/evidence";
import { Disclaimer } from "./disclaimer";
const symbols = ["NVDA", "MSFT", "CRM", "RIVN"];
const noteKey = "lumen-enterprise-demo-note-v1";
function number(value: unknown) { return typeof value === "number" && Number.isFinite(value) ? value.toLocaleString("en-US", { maximumFractionDigits: 4 }) : "Not available — source field missing"; }
export function DemoDesk({ initial }: { initial: DemoData }) {
  const [data, setData] = useState(initial);
  const [input, setInput] = useState(initial.symbol);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [tab, setTab] = useState("Company");
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [note, setNote] = useState("");
  const [noteStatus, setNoteStatus] = useState("");
  const requestId = useRef(0);
  async function select(symbol: string) {
    const id = ++requestId.current;
    setInput(symbol); setBusy(true); setError(""); setAnswer("");
    try {
      const response = await fetch(`/api/demo?symbol=${encodeURIComponent(symbol)}`, { signal: AbortSignal.timeout(10000), cache: "no-store" });
      const result = await response.json();
      if (!response.ok) throw Error(result.error || "Demo request unavailable.");
      if (id === requestId.current) setData(result);
    } catch (e) { if (id === requestId.current) setError(e instanceof Error && e.name !== "TimeoutError" ? e.message : "Request exceeded 10 seconds. Choose a ticker to retry; the last snapshot remains visible."); }
    finally { if (id === requestId.current) setBusy(false); }
  }
  const income = data.statements.income.rows[0];
  const cash = data.statements.cashflow.rows[0];
  const metrics = [["Reported diluted EPS", income?.values.eps_diluted, income?.units.eps_diluted, income?.metadata.period_end],
    ["Revenue", income?.values.revenue, income?.units.revenue, income?.metadata.period_end],
    ["Free cash flow", cash?.values.free_cash_flow, cash?.units.free_cash_flow, cash?.metadata.period_end],
    ["Diluted weighted average shares", income?.values.weighted_average_shares_diluted, income?.units.weighted_average_shares_diluted, income?.metadata.period_end]] as const;
  function ask() {
    if (/\b(price|quote|market close|previous close|last close)\b/i.test(question)) {
      setAnswer(data.quote.last == null
        ? `${data.symbol} market close is unavailable. ${data.quote.reason ?? ""}`.trim()
        : `${data.symbol} market close: ${number(data.quote.last)} ${data.quote.currency}/share.`);
      return;
    }
    const [label, value, unit, period] =
      /eps|earning/i.test(question) ? metrics[0] :
      /cash|fcf/i.test(question) ? metrics[2] :
      /share/i.test(question) ? metrics[3] : metrics[1];
    const decision = assessEvidence(value, unit, period);
    const result = decision.display ? `${number(value)} ${unit}` : `N/A (${decision.label})`;
    setAnswer(`${data.symbol} — ${label}: ${result}. Source period: ${period ?? "unavailable"}. ${decision.nextStep}`);
  }
  return <div className="mx-auto flex min-h-full max-w-6xl flex-col px-5 py-6">
    <header className="mb-5 flex flex-wrap items-center justify-between gap-3"><div><Link href="/" className="text-lg font-semibold">Lumen</Link><h1 className="text-2xl font-semibold">Try demo</h1><p className="text-sm text-muted-foreground">Read-only company research · no sign-in required</p></div><Link href="https://www.lumendeskapp.com" className="underline">Open live Lumen</Link></header>
    <p role="status" className="rounded-lg border border-border p-3 text-sm">SEC EDGAR demo snapshot · {data.frozenAt.slice(0, 10)}. Annual reporting periods and sources are shown with each fact.</p>
    <form onSubmit={e => { e.preventDefault(); void select(input.trim().toUpperCase()); }} className="my-4 flex flex-wrap gap-2"><label className="sr-only" htmlFor="demo-search">Search demo company or ticker</label><input id="demo-search" value={input} onChange={e => setInput(e.target.value)} placeholder="NVDA, MSFT, CRM or RIVN" className="rounded border border-border bg-background px-3 py-2"/><button className="rounded bg-primary px-4 py-2 text-primary-foreground" type="submit">Search</button>{symbols.map(symbol => <button key={symbol} type="button" aria-pressed={data.symbol === symbol} onClick={() => void select(symbol)} className="rounded border border-border px-3 py-2">{symbol}</button>)}</form>
    {busy && <p role="status">Loading sourced data… Snapshot remains available.</p>}
    {error && <div role="alert" className="mb-3 rounded border border-border p-3">{error} <button className="underline" onClick={() => void select(input)}>Retry</button></div>}
    <nav aria-label="Demo sections" className="mb-5 flex flex-wrap gap-3">{["Company", "Evidence", "Sources", "Ask", "Thesis"].map(value => <button key={value} onClick={() => setTab(value)} aria-pressed={tab === value} className="rounded border border-border px-4 py-2">{value}</button>)}</nav>
    <div className="flex-1">
    <h2 className="mb-4 text-xl font-semibold">{data.name} · {data.symbol}</h2>
    {tab === "Company" && <>
      <section className="mb-5 rounded-lg border border-border p-4">
        <h3 className="font-semibold">Market close</h3>
        <p className="text-2xl">{data.quote.last == null ? "Unavailable" : `${number(data.quote.last)} ${data.quote.currency}/share`}</p>
        {data.quote.last == null && data.quote.reason && <p className="text-sm text-muted-foreground">{data.quote.reason}</p>}
      </section>
      <div className="grid gap-4 sm:grid-cols-2">
        {metrics.map(([label, value, unit, period]) => {
          const decision = assessEvidence(value, unit, period);
          const { provenance } = data.statements[label === "Free cash flow" ? "cashflow" : "income"];
          return (
            <section key={label} className="rounded-lg border border-border p-4">
              <h3>{label}</h3>
              <p className="my-2 text-xl">{decision.display ? number(value) : `N/A · ${decision.label}`}</p>
              <p className="text-sm text-muted-foreground">
                {unit ?? "Unit unavailable"} · Annual source period {period ?? "unavailable"}
              </p>
              <p className="text-sm text-muted-foreground">
                {provenance.provider ?? "Source unavailable"} · Captured {provenance.retrieved_at ?? "unavailable"}
              </p>
            </section>
          );
        })}
      </div>
      <p className="my-5 rounded border border-border p-4 text-sm">Valuation — N/A. Valuation is not included in the public repository.</p></>}
    {tab === "Evidence" && (
      <section aria-labelledby="evidence-title">
        <h3 id="evidence-title" className="text-lg font-semibold">Evidence decisions</h3>
        <p className="mt-1 text-sm text-muted-foreground">
          Open a fact to see what the snapshot supplies and what to verify next.
        </p>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {metrics.map(([label, value, unit, period]) => {
            const decision = assessEvidence(value, unit, period);
            return (
              <details key={label} className="rounded-lg border border-border p-4">
                <summary className="cursor-pointer font-semibold">
                  {label}
                  <span className={decision.display ? "ml-2 text-primary" : "ml-2 text-muted-foreground"}>
                    {decision.label}
                  </span>
                </summary>
                <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-sm">
                  <dt>Value</dt><dd>{decision.display ? number(value) : "N/A"}</dd>
                  <dt>Unit</dt><dd>{unit ?? "Unverified"}</dd>
                  <dt>Period</dt><dd>{period ?? "Unverified"}</dd>
                </dl>
                <p className="mt-3 text-sm">{decision.nextStep}</p>
              </details>
            );
          })}
        </div>
        <button type="button" className="mt-4 underline" onClick={() => setTab("Sources")}>
          Inspect source disclosures
        </button>
      </section>
    )}
    {tab === "Sources" && <div className="space-y-4">{data.modules.map(module => <section key={module.key} className="rounded-lg border border-border p-4"><h3 className="font-semibold">{module.key} · {module.provider ?? "not available"}</h3><p>Demo snapshot · {data.frozenAt.slice(0, 10)} · {module.status}</p>{module.capturedAt && <p>Original capture: {module.capturedAt}</p>}{module.reason && <p>Availability: {module.reason}</p>}<div className="flex flex-wrap gap-3">{module.sourceUrls.map(url => <a className="underline" key={url} href={url} target="_blank" rel="noreferrer">Original source: {new URL(url).hostname}</a>)}</div><ul>{module.limitations.map(line => <li className="mt-2 text-sm text-muted-foreground" key={line}>{line}</li>)}</ul></section>)}</div>}
    {tab === "Ask" && <section className="rounded-lg border border-border p-4"><h3 className="font-semibold">Ask about this snapshot</h3><p className="my-2 text-sm text-muted-foreground">Ask about EPS, revenue, cash flow, shares, or market-close availability. The demo looks up answers in the displayed source facts.</p><form onSubmit={e => { e.preventDefault(); ask(); }} className="flex flex-wrap gap-2"><label htmlFor="demo-question" className="sr-only">Ask about snapshot data</label><input id="demo-question" value={question} onChange={e => setQuestion(e.target.value)} placeholder="What is the EPS source?" className="min-w-0 flex-1 rounded border border-border bg-background px-3 py-2"/><button className="rounded border border-border px-4" type="submit">Ask</button></form>{answer && <p role="status" className="mt-4">{answer}</p>}</section>}
    {tab === "Thesis" && <section className="rounded-lg border border-border p-4"><h3 className="font-semibold">Demo thesis notebook</h3><p className="my-2 text-sm text-muted-foreground">Notes stay in this browser tab’s isolated demo storage. They never enter a real account; closing the tab clears them.</p><label htmlFor="demo-thesis" className="sr-only">Demo thesis note</label><textarea id="demo-thesis" value={note} onChange={e => setNote(e.target.value)} className="h-32 w-full rounded border border-border bg-background p-3"/><div className="mt-3 flex flex-wrap gap-3"><button className="underline" onClick={() => { try { sessionStorage.setItem(noteKey, note); setNoteStatus("Saved in demo session only."); } catch { setNoteStatus("Demo storage unavailable; your draft remains here."); } }}>Save demo note</button><button className="underline" onClick={() => { try { setNote(sessionStorage.getItem(noteKey) ?? ""); setNoteStatus("Reopened demo note."); } catch { setNoteStatus("Demo storage unavailable."); } }}>Reopen demo note</button></div><p role="status">{noteStatus}</p></section>}
    </div><div className="mt-8"><Disclaimer /></div>
  </div>;
}
