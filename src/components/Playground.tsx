"use client";

import { useEffect, useState } from "react";
import { createRunner, type RunResult } from "@/lib/runner";
import { formatJS } from "@/lib/format";
import CodeEditor from "./CodeEditor";
import CopyButton from "./CopyButton";

const runner = createRunner();
const STORAGE = "jshero_playground_v2";
const DEFAULT = `// Playground — ⌘/Ctrl + Enter to run. Your code auto-saves.

const name = 'engine-aware developer';
console.log(\`Hello, \${name}!\`);

// explore: closures, the event loop, hidden classes…
function makeCounter() {
  let n = 0;                    // captured environment
  return () => ++n;
}
const c = makeCounter();
console.log(c(), c(), c());
`;

const SNIPPETS: Record<string, string> = {
  "Event loop order": `console.log('1 sync');
Promise.resolve().then(() => console.log('3 microtask'));
setTimeout(() => console.log('4 macrotask'), 0);
console.log('2 sync');
`,
  "Hidden class / shape demo": `function Pt(x, y) { this.x = x; this.y = y; }

const good = Array.from({length: 100000}, (_, i) => new Pt(i, i));
const messy = good.map((p, i) => i % 2 ? {x: p.x, y: p.y} : {y: p.y, x: p.x});

function readSum(list) { let s = 0; for (const p of list) s += p.x + p.y; return s; }

let t0 = performance.now();
for (let r = 0; r < 20; r++) readSum(good);
console.log('mono:', (performance.now()-t0).toFixed(1) + 'ms');

t0 = performance.now();
for (let r = 0; r < 20; r++) readSum(messy);
console.log('poly:', (performance.now()-t0).toFixed(1) + 'ms');
`,
  "this binding rules": `const user = { name: 'Ada', greet() { return this.name; } };
console.log(user.greet());
const f = user.greet;
try { console.log(f()); } catch (e) { console.log('detached →', e.constructor.name); }
console.log(f.call(user));
`,
  "Prototype chain": `const animal = { eat: () => 'nom' };
const bird = Object.create(animal);
bird.fly = () => 'flap';
console.log(bird.fly(), '|', bird.eat());
console.log(Object.getPrototypeOf(bird) === animal);
`,
  "Microtask starvation": `let t = 0;
function endless() {
  Promise.resolve().then(() => { if (++t <= 5) { console.log('micro', t); endless(); } });
}
endless();
setTimeout(() => console.log('macro finally!'), 0);
`,
  "GC / weak structures": `const meta = new WeakMap();
let obj = { id: 1 };
meta.set(obj, { views: 42 });
console.log(meta.get(obj).views);
obj = null;
console.log('key gone → entry collectable');
`,
  "Closure counter factory": `const makeCounter = (start = 0) => {
  let n = start;
  return { inc: () => ++n, get: () => n };
};
const a = makeCounter(10), b = makeCounter();
a.inc(); a.inc();
console.log('a:', a.get(), 'b:', b.get(), '| independent environments');
`,
  "Fetch real data": `async function load() {
  try {
    const res = await fetch('https://api.github.com/users/torvalds');
    if (!res.ok) throw new Error('HTTP ' + res.status);
    const u = await res.json();
    console.log(u.name, '| followers:', u.followers);
  } catch (e) { console.log('offline?', e.message); }
}
load();
`,
  "Benchmark properly": `function bench(label, fn, rounds = 5) {
  for (let i = 0; i < 3; i++) fn();            // warmup
  const times = [];
  for (let r = 0; r < rounds; r++) { const t0 = performance.now(); fn(); times.push(performance.now() - t0); }
  console.log(label.padEnd(18), Math.min(...times).toFixed(2) + 'ms');
}
let sink = 0;
bench('sqrt loop', () => { for (let i = 0; i < 1e6; i++) sink += Math.sqrt(i); });
console.log('sink', sink % 1000 | 0);
`,
};

export default function Playground() {
  const [code, setCode] = useState("");
  const [result, setResult] = useState<RunResult | null>(null);
  const [stop, setStop] = useState<(() => void) | null>(null);
  const [shared, setShared] = useState(false);

  // load from ?code= (shared link) → saved → default
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const sharedCode = params.get("code");
    let saved: string | null = null;
    try { saved = localStorage.getItem(STORAGE); } catch { /* private */ }
    // NOTE: URLSearchParams.get() already percent-decodes — do NOT decode again,
    // or shared code containing '%' throws URIError (double decode).
    const initial = sharedCode ?? saved ?? DEFAULT;
    const t = window.setTimeout(() => setCode(initial), 0);
    return () => window.clearTimeout(t);
  }, []);

  const save = (v: string) => {
    setCode(v);
    try { localStorage.setItem(STORAGE, v); } catch { /* private */ }
  };

  const run = () => {
    stop?.();
    setResult(null);
    setStop(runner.run(code, setResult));
  };

  const format = () => save(formatJS(code));

  const share = async () => {
    const url = `${window.location.origin}/playground?code=${encodeURIComponent(code)}`;
    try {
      await navigator.clipboard.writeText(url);
    } catch { /* clipboard blocked — select fallback below */ }
    window.history.replaceState(null, "", `/playground?code=${encodeURIComponent(code)}`);
    setShared(true);
    window.setTimeout(() => setShared(false), 1600);
  };

  return (
    <div className="mx-auto w-[min(1180px,92vw)]">
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <button onClick={run} className="btn btn-primary btn-sm">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor"><path d="M6 4.5l14 7.5-14 7.5z" /></svg>
          Run
        </button>
        <button onClick={() => setResult(null)} className="btn btn-secondary btn-sm">Clear</button>
        <button onClick={() => save(DEFAULT)} className="btn btn-secondary btn-sm">Reset</button>
        <button onClick={format} className="btn btn-secondary btn-sm" title="Tidy indentation">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 6h16M8 12h8M4 18h10" /></svg>
          Format
        </button>
        <button onClick={share} className="btn btn-secondary btn-sm" title="Copy a link to this code">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7" /><path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7" /></svg>
          {shared ? "Link copied!" : "Share"}
        </button>
        {/* example picker — full width on mobile, inline on desktop */}
        <div className="relative w-full sm:w-auto">
          <select
            onChange={(e) => {
              const s = SNIPPETS[e.target.value];
              if (s) { save(s); setTimeout(run, 50); }
              e.target.value = "";
            }}
            className="btn btn-secondary btn-sm w-full cursor-pointer appearance-none pr-8"
            aria-label="Load an example"
          >
            <option value="">Load an example…</option>
            {Object.keys(SNIPPETS).map((k) => (
              <option key={k} value={k}>{k}</option>
            ))}
          </select>
          <svg className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-faint" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M6 9l6 6 6-6" /></svg>
        </div>
        <span className="ml-auto hidden items-center gap-2 font-mono text-[0.78rem] text-faint sm:flex">
          <kbd className="rounded-md border border-line bg-fill-1 px-1.5 py-0.5">⌘/Ctrl</kbd>
          +
          <kbd className="rounded-md border border-line bg-fill-1 px-1.5 py-0.5">Enter</kbd>
          to run · auto-saves
        </span>
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <div className="code-window flex min-h-[480px] flex-col">
          <div className="code-titlebar">
            <span className="code-dot code-dot-r" />
            <span className="code-dot code-dot-y" />
            <span className="code-dot code-dot-g" />
            <b className="ml-2 font-semibold text-dim">script.js</b>
            <span className="ml-auto">editor</span>
          </div>
          <CodeEditor
            value={code}
            onChange={save}
            onRun={run}
            ariaLabel="Code editor"
            minHeightClass="min-h-[420px]"
            errorLine={result?.error ? (result.line ?? null) : null}
          />
          {result?.error && result.line && (
            <button
              onClick={() => {
                const el = document.querySelector(".err-line");
                el?.scrollIntoView({ block: "center", behavior: "smooth" });
              }}
              className="absolute bottom-3 left-1/2 z-20 -translate-x-1/2 rounded-full border border-rose/40 bg-rose/10 px-3 py-1 font-mono text-[0.7rem] text-rose"
            >
              line {result.line} — jump to error
            </button>
          )}
        </div>

        <div className="code-window flex min-h-[480px] flex-col">
          <div className="code-titlebar">
            <span className="code-dot code-dot-r" />
            <span className="code-dot code-dot-y" />
            <span className="code-dot code-dot-g" />
            <b className="ml-2 font-semibold text-dim">console</b>
            <span className="ml-auto flex items-center gap-1">
              <CopyButton text={result?.lines.join("\n") ?? ""} />
              <span>output</span>
            </span>
          </div>
          <div
            aria-live="polite"
            className="flex-1 overflow-y-auto whitespace-pre-wrap p-5 font-mono text-[0.85rem] leading-[1.7] text-mint"
          >
            {result === null ? (
              <span className="text-faint">Console ready — press Run.</span>
            ) : result.lines.length === 0 ? (
              <span className="text-faint">Ran with no output.</span>
            ) : (
              <span className={result.error ? "text-rose" : ""}>{result.lines.join("\n")}</span>
            )}
          </div>
        </div>
      </div>

      <div className="card mt-6 p-5">
        <b className="text-[0.92rem]">Every lesson runs on this same engine</b>
        <p className="mt-1.5 text-[0.88rem] leading-relaxed text-dim">
          The sandboxed runner powers every Run button in both tracks — it captures
          async output, handles errors, and routes unhandled rejections. Try the
          Engine Track to feel the tiers, shapes and queues in real benchmarks.
        </p>
      </div>
    </div>
  );
}
