import Link from "next/link";

export default function ValuationUnavailable() {
  return (
    <main className="mx-auto max-w-6xl px-5 py-6">
      <h1 className="text-2xl font-semibold">Valuation</h1>
      <p className="my-4">N/A. Valuation is not included in the public repository.</p>
      <Link href="/demo" className="underline">Open company research</Link>
    </main>
  );
}
