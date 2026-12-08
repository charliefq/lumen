import { demoData } from "@/lib/demo/data";
import { DemoDesk } from "@/components/demo/demo-desk";
export const dynamic = "force-dynamic";
export default function DemoPage() {
  const initial = demoData("NVDA");
  return initial ? <DemoDesk initial={initial} /> : <p>Demo snapshot unavailable.</p>;
}
