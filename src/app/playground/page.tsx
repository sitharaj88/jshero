import type { Metadata } from "next";
import Playground from "@/components/Playground";

export const metadata: Metadata = { title: "Playground" };

export default function PlaygroundPage() {
  return (
    <div className="py-16">
      <div className="mx-auto mb-9 w-[min(1180px,92vw)] max-w-2xl">
        <span className="kicker">Scratchpad</span>
        <h1 className="mt-3 text-[clamp(2rem,4vw,2.9rem)] font-bold leading-tight tracking-[-0.02em]">Playground</h1>
        <p className="mt-4 text-[1.05rem] leading-relaxed text-dim">
          Write JavaScript, run it, watch the console. Engine-track snippets included —
          feel the tiers, shapes and queues yourself.
        </p>
      </div>
      <Playground />
    </div>
  );
}
