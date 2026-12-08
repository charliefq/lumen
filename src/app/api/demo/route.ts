import { demoData } from "@/lib/demo/data";

export function GET(request: Request) {
  const query = new URL(request.url).searchParams;
  const [symbol, ...duplicates] = query.getAll("symbol");
  if (!symbol || duplicates.length || [...query.keys()].some(key => key !== "symbol")) {
    return Response.json({ error: "Choose one demo ticker." }, { status: 400 });
  }

  const data = demoData(symbol.trim().toUpperCase());
  if (!data) return Response.json({ error: "Ticker not found in this demo." }, { status: 404 });
  return Response.json(data, { headers: { "Cache-Control": "no-store" } });
}
