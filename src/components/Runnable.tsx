"use client";

import { useRef, useState } from "react";
import { highlightJS } from "@/lib/highlight";
import { createRunner, type RunResult } from "@/lib/runner";
import CopyButton from "./CopyButton";

const runner = createRunner();

export default function Runnable({ code }: { code: string }) {
  const [result, setResult] = useState<RunResult | null>(null);
  const [busy, setBusy] = useState(false);
  const stopRef = useRef<(() => void) | null>(null);

  const run = () => {
    stopRef.current?.();
    setBusy(true);
    setResult(null);
    stopRef.current = runner.run(code, (r) => setResult(r));
    setTimeout(() => setBusy(false), 400);
  };

  return (
    <div className="code-window my-5">
      <div className="code-titlebar">
        <span className="code-dot code-dot-r" />
        <span className="code-dot code-dot-y" />
        <span className="code-dot code-dot-g" />
        <span className="ml-1.5">example.js</span>
        <span className="ml-auto flex items-center gap-1">
          <CopyButton text={code} />
          <button
            onClick={run}
            className="btn btn-primary btn-sm rounded-md px-3 py-1 text-[0.75rem]"
          >
            <svg width="10" height="10" viewBox="0 0 24 24" fill="currentColor"><path d="M6 4.5l14 7.5-14 7.5z" /></svg>
            {busy ? "Running…" : "Run"}
          </button>
        </span>
      </div>
      <pre className="overflow-x-auto px-5 py-4 font-mono text-[0.865rem] leading-[1.7] text-code-ink">
        <code dangerouslySetInnerHTML={{ __html: highlightJS(code) }} />
      </pre>
      {result && (
        <div
          className={`max-h-[260px] overflow-y-auto whitespace-pre-wrap border-t border-line px-5 py-3 font-mono text-[0.8rem] leading-[1.65] ${
            result.error
              ? "bg-rose/[0.05] text-rose"
              : "bg-mint/[0.04] text-mint"
          }`}
          role="status"
        >
          <span className="mb-1.5 block text-[0.66rem] font-semibold uppercase tracking-[0.14em] text-faint">
            {result.error ? "Error" : "Console"}
          </span>
          {result.lines.length ? result.lines.join("\n") : "Ran with no output — use console.log"}
        </div>
      )}
    </div>
  );
}
