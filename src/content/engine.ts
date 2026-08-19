/* ============================================================
   Track 2 — JavaScript Engine In-Depth
   V8 internals, memory, execution contexts, prototypes,
   the event loop, GC, and performance.
   Authored with a run()-helper placeholder system.
   ============================================================ */
import type { Module } from "@/lib/types";

const ER: string[] = [];
const run = (code: string) => `<!--ERUN:${ER.push(code) - 1}-->`;
export const ENGINE_RUNNABLES = ER;

export const ENGINE_MODULES: Module[] = [
  {
    id: "engine-arch",
    title: "Engine Architecture",
    icon: "⚙️",
    desc: "What actually happens between your source code and the CPU: parsing, bytecode, and the JIT.",
    tags: ["V8", "AST", "JIT", "deopt"],
    lessons: [
      {
        id: "pipeline",
        title: "From Source to CPU: The Pipeline",
        minutes: 12,
        html: `
<p>You write JavaScript. The CPU only understands machine code. Everything in between — that's the <strong>engine</strong>, and understanding it will explain half the "weird" behaviors you've met so far.</p>

<h2>The five stages</h2>
<table>
<tr><th>Stage</th><th>What happens</th><th>Speed</th></tr>
<tr><td>1. Lexing</td><td>Source text → <em>tokens</em> (<code>let</code>, <code>x</code>, <code>=</code>, <code>5</code>)</td><td>fast</td></tr>
<tr><td>2. Parsing</td><td>Tokens → <strong>AST</strong> (abstract syntax tree)</td><td>slowish</td></tr>
<tr><td>3. Bytecode</td><td>AST → Ignition bytecode (V8's interpreter)</td><td>fast</td></tr>
<tr><td>4. Interpret</td><td>Ignition executes bytecode, collects <em>feedback</em></td><td>okay</td></tr>
<tr><td>5. Optimize</td><td>Hot functions → TurboFan/Maglev machine code</td><td>blazing</td></tr>
</table>

<p>The whole journey on one map — note the <em>deopt</em> escape hatch, the dashed red arrow. It reappears at the bottom of this lesson:</p>

<div class="diagram" data-diagram="engine-pipeline" data-alt="Diagram of the V8 execution pipeline: source code is parsed into an AST, compiled to Ignition bytecode and interpreted; hot functions tier up through Maglev to TurboFan machine code which the CPU executes; a failed guard triggers a deopt back to Ignition.">
<p class="dg-cap">Every function starts interpreted (bottom path); the hot ones climb to Maglev then TurboFan (top path); a broken assumption sends them back down — a <em>deopt</em>.</p>
</div>

<p>JavaScript is <strong>JIT-compiled</strong>: it starts executing quickly (interpreted), watches which code runs hot, then recompiles that hot code into highly-optimized machine code — using <em>assumptions gathered at runtime</em>.</p>

${run(`// You can FEEL the tiers with timing.
// Ignition first (slower), then TurboFan kicks in for the hot loop.

function hot(x) { return x * 2 + 1; }

function bench(label) {
  const t0 = performance.now();
  let s = 0;
  for (let i = 0; i < 5_000_000; i++) s += hot(i);
  console.log(label, (performance.now() - t0).toFixed(1) + 'ms', '(sum=' + s % 1000 + ')');
}

bench('1st run (interpreted):');
bench('2nd run (warming):');
bench('3rd run (optimized):');`)}

<h2>Why engines do this</h2>
<p>The alternative — compiling everything perfectly before running (like C++) — makes startup slow. Interpreting everything forever (like old Python) makes steady-state slow. JIT compilation is the compromise: <strong>start fast, get faster</strong>.</p>

<div class="callout callout-note"><span class="ico">💡</span><div><strong>Which engines exist?</strong>V8 (Chrome, Node, Edge, Deno), SpiderMonkey (Firefox), JavaScriptCore (Safari). They differ in details, share the architecture: parser → interpreter → optimizing compiler.</div></div>

<h2>Deoptimization — when assumptions break</h2>
<p>TurboFan optimizes <code>hot(x)</code> assuming <code>x</code> is always a number. Feed it a string once, and the assumption collapses: the engine <strong>deoptimizes</strong> — throws away the optimized code and falls back to bytecode. This is called a <em>deopt</em>, and it's the most common invisible performance cliff in real apps.</p>

${run(`// Type stability = speed. One bad call poisons the well.
function add(a, b) { return a + b; }

// Phase 1: always numbers → engine specializes on numbers
let t0 = performance.now();
for (let i = 0; i < 3_000_000; i++) add(i, i);
console.log('numbers only :', (performance.now() - t0).toFixed(1) + 'ms');

// Phase 2: suddenly... a string. Deopt + re-specialize.
add('a', 'b');

// Phase 3: polymorphic now — slower forever after
t0 = performance.now();
for (let i = 0; i < 3_000_000; i++) add(i, i);
console.log('after deopt  :', (performance.now() - t0).toFixed(1) + 'ms');`)}

<div class="callout callout-tip"><span class="ico">✅</span><div><strong>Takeaway</strong>Keep function arguments type-stable. Don't pass different shapes into the same hot function — the engine pays for every switch.</div></div>
`,
      },
      {
        id: "ignition-turbofan",
        title: "Ignition, Maglev & TurboFan",
        minutes: 11,
        html: `
<p>V8 has (as of 2024) <strong>three execution tiers</strong>. Code graduates upward as it proves itself hot — each promotion costs compile time but buys execution speed.</p>

<h2>The tiers</h2>
<ul>
<li><strong>Ignition</strong> — the bytecode interpreter. Executes immediately, collects <em>type feedback</em> (what shapes/types actually flow through each operation).</li>
<li><strong>Maglev</strong> — a mid-tier compiler (2023+). Compiles ~10× faster than TurboFan, produces ~80% of its speed. Great for medium-hot code.</li>
<li><strong>TurboFan</strong> — the top optimizer. Slow to compile, produces the fastest code using speculative optimizations from feedback.</li>
</ul>

${run(`// Tiering is visible if you measure carefully.
// Small warmup → tier-up happens mid-benchmark.

function compute(n) {
  let acc = 0;
  for (let i = 1; i <= n; i++) acc += i % 7;
  return acc;
}

// sample every 200k calls, watch time per chunk drop
for (let round = 1; round <= 8; round++) {
  const t0 = performance.now();
  for (let i = 0; i < 200_000; i++) compute(20);
  console.log(\`chunk \${round}: \${(performance.now() - t0).toFixed(2)}ms\`);
}`)}

<h2>Speculative optimization, in plain words</h2>
<p>When TurboFan compiles <code>hot(x)</code>, it doesn't compile "the general truth of <code>x * 2</code>". It compiles <strong>"x has always been a small integer, so emit machine-code multiply for small integers"</strong> — with a guard. Guards are cheap; the specialized code is fast. If a guard ever fails → deopt → fallback.</p>

<h2>Feedback vectors</h2>
<p>Ignition attaches a <em>feedback vector</em> to every function: per-operation records of what it has seen. You can actually observe the effect of clean vs. messy feedback:</p>

${run(`// Two functions, identical bodies — different feedback histories.

function loadA(o) { return o.x + o.y; }   // sees ONE shape
function loadB(o) { return o.x + o.y; }   // sees THREE shapes

const a = { x: 1, y: 2 };
const shapes = [
  { x: 1, y: 2 },
  { x: 1, y: 2, z: 9 },        // different shape
  { y: 2, x: 1 },              // different key order = different shape!
];

for (let i = 0; i < 50_000; i++) loadA(a);
for (const s of shapes) for (let i = 0; i < 50_000; i++) loadB(s); // 3 shapes

let t0 = performance.now();
for (let i = 0; i < 5_000_000; i++) loadA(a);
console.log('monomorphic:', (performance.now() - t0).toFixed(1) + 'ms');

t0 = performance.now();
for (let i = 0; i < 5_000_000; i++) loadB(shapes[i % 3]);
console.log('polymorphic :', (performance.now() - t0).toFixed(1) + 'ms');`)}

<div class="callout callout-warn"><span class="ico">⚠️</span><div><strong>Key order matters!</strong><code>{x:1, y:2}</code> and <code>{y:2, x:1}</code> are <em>different hidden classes</em> to V8. Mixing them in hot code makes property access polymorphic and slower. Construct objects the same way, every time.</div></div>
`,
      },
    ],
  },
  {
    id: "memory-model",
    title: "Memory Model",
    icon: "🧮",
    desc: "Stack, heap, references, and why primitives and objects behave so differently.",
    tags: ["stack", "heap", "reference"],
    lessons: [
      {
        id: "stack-heap",
        title: "Stack vs Heap",
        minutes: 12,
        html: `
<p>Every value your program creates lives in one of two places, and the split explains the language's deepest behaviors.</p>

<h2>The two regions</h2>
<div class="callout callout-note"><span class="ico">🧵</span><div><strong>The Stack (call stack)</strong>Stores <em>function frames</em>: local variables, parameters, return addresses. Fixed-size values (numbers, booleans) often live right in the frame. Allocation = moving a pointer. Extremely fast. Limited size (~1MB) — overflow it with runaway recursion and you get <code>RangeError: Maximum call stack size exceeded</code>.</div></div>

<div class="callout callout-note"><span class="ico">📦</span><div><strong>The Heap</strong>A large, flexible pool for dynamic data: objects, arrays, functions, strings. Allocation is slower and unordered; the garbage collector manages its lifetime. Huge (GBs available).</div></div>

${run(`// Primitives are copied BY VALUE — independent copies.
let a = 42;
let b = a;       // copy the value itself
b = 99;
console.log('a is untouched:', a);   // 42

// Objects live in the heap; variables hold REFERENCES.
const objA = { score: 42 };
const objB = objA;      // copy the reference, not the object
objB.score = 99;
console.log('a via b:', objA.score); // 99 — same object!

// Two literals are two distinct heap objects, even if identical.
console.log({x:1} === {x:1});        // false
console.log('abc' === 'abc');        // true — primitives compare by value`)}

<h2>Visualizing the model</h2>
<pre><code>STACK                     HEAP
┌──────────────────┐
│ frame: main()    │
│  objA ───────────┼────▶ { score: 42 }   ← one object
│  objB ───────────┼────▶ ───────────────┘ (two refs)
│  a = 42          │
│  b = 99          │
└──────────────────┘</code></pre>

<h2>Reassignment vs mutation</h2>
<p>This trips everyone: <code>const</code> prevents <em>rebinding the reference</em>, not <em>mutating the heap object</em>.</p>

${run(`const frozen = { try: 1 };
frozen.try = 2;        // ✅ mutating the object — allowed
console.log(frozen.try);

// frozen = {};        // ❌ TypeError: rebinding a const

// To truly forbid mutation:
const locked = Object.freeze({ n: 1 });
locked.n = 999;        // silently ignored (non-strict) / throws (strict)
console.log('still:', locked.n);   // 1`)}

<h2>Passing to functions</h2>
<p>JavaScript is <strong>always pass-by-value</strong> — but for objects, the value being copied is the reference. Result: functions can mutate your objects, but can't rebind your variables.</p>

${run(`function mutate(o)  { o.n = 100; }        // visible outside
function rebind(o)  { o = { n: 0 }; }       // invisible outside
function reassign(p){ p = 42; }             // invisible outside

const mine = { n: 1 };
let prim = 1;

mutate(mine);   console.log('after mutate :', mine.n);  // 100
rebind(mine);   console.log('after rebind :', mine.n);  // 100 (unchanged)
reassign(prim); console.log('after reassign:', prim);   // 1`)}
`,
      },
      {
        id: "references-sharing",
        title: "References, Sharing & Copies",
        minutes: 11,
        html: `
<p>Once you can <em>see</em> the stack/heap split, the classic "why did my object change?!" bugs become obvious.</p>

<h2>Aliasing — two names, one object</h2>
${run(`const team = { members: ['Ada'] };
const alias = team;                       // same reference
alias.members.push('Grace');

console.log(team.members);                // both see the change
console.log(team === alias);              // true

// nested sharing even after a shallow copy:
const shallow = { ...team };              // copies the TOP level only
shallow.members.push('Linus');
console.log('original corrupted too:', team.members.length);  // 3 😱`)}

<h2>Shallow vs deep copy</h2>
<table>
<tr><th>Technique</th><th>Copies nested objects?</th><th>Notes</th></tr>
<tr><td><code>{...obj}</code></td><td>No (shallow)</td><td>Great for top-level override patterns</td></tr>
<tr><td><code>Object.assign({}, obj)</code></td><td>No (shallow)</td><td>Same idea, older syntax</td></tr>
<tr><td><code>structuredClone(obj)</code></td><td><strong>Yes</strong></td><td>Handles Dates, Maps, Sets, cycles. No functions.</td></tr>
<tr><td><code>JSON.parse(JSON.stringify(o))</code></td><td>Yes</td><td>Loses Dates→strings, undefined, functions. Legacy.</td></tr>
</table>

${run(`const original = {
  name: 'Ada',
  address: { city: 'London' },
  tags: ['math', 'code'],
};

const deep = structuredClone(original);
deep.address.city = 'Paris';
deep.tags.push('legend');

console.log('original:', original.address.city, original.tags.length); // London 2
console.log('deep    :', deep.address.city, deep.tags.length);         // Paris 3`)}

<h2>Equality is reference identity for objects</h2>
${run(`const a = [1, 2], b = [1, 2], c = a;

console.log(a === b);      // false — different heap objects
console.log(a === c);      // true  — same object

// compare by VALUE manually:
console.log(JSON.stringify(a) === JSON.stringify(b));       // quick & dirty
console.log(a.length === b.length && a.every((v, i) => v === b[i])); // proper`)}

<div class="callout callout-tip"><span class="ico">✅</span><div><strong>React/Next insight</strong>This is exactly why React requires immutable state updates: a mutated object is still <code>===</code> its old self, so the renderer can't detect the change. New object = new reference = re-render.</div></div>
`,
      },
    ],
  },
  {
    id: "execution-context",
    title: "Execution Contexts",
    icon: "🔍",
    desc: "Hoisting, the scope chain, TDZ, and what closures really are under the hood.",
    tags: ["hoisting", "TDZ", "closures"],
    lessons: [
      {
        id: "context-lifecycle",
        title: "The Two Phases of Every Function Call",
        minutes: 13,
        html: `
<p>Before a single line of your function runs, the engine has already done a full pass over it. That pre-pass explains hoisting, <code>this</code>, and the Temporal Dead Zone.</p>

<h2>Creation phase, then execution phase</h2>
<p>When you call a function, the engine pushes a frame and:</p>
<ol>
<li>Creates the <strong>scope chain</strong> (this function → where it was born → global)</li>
<li>Creates <code>arguments</code>, determines <code>this</code></li>
<li>Scans declarations: <code>var</code> → hoisted & initialized to <code>undefined</code>; <code>function</code> → hoisted fully (body included); <code>let/const/class</code> → hoisted but <strong>uninitialized</strong> (the TDZ!)</li>
</ol>
<p>Then — and only then — line-by-line execution begins.</p>

${run(`// Function declarations are FULLY hoisted — callable before definition:
console.log(typeof early);        // 'function' ✅
early();

function early() { console.log('defined below, called above!'); }

// var is hoisted but uninitialized:
console.log(typeof later);        // 'undefined' (no error — just undefined)
var later = 5;
console.log(later);               // 5

// let/const: hoisted but UNINITIALIZED → TDZ:
try {
  console.log(frozen);            // ReferenceError, not undefined!
} catch (e) { console.log('TDZ error:', e.message.split('.')[0]); }
let frozen = 'now safe';`)}

<h2>The Temporal Dead Zone, precisely</h2>
<p><code>let x</code> is hoisted (the engine knows about it) but sits <em>uninitialized</em> from the start of the block until the declaration line executes. Reading it in that window throws. This is a <strong>feature</strong>: it converts silent <code>undefined</code> bugs into loud errors.</p>

${run(`var v = 'outer var';
let l = 'outer let';

{
  // Both inner declarations are hoisted into this block.
  // var is just undefined; let is in TDZ.
  console.log(typeof v);           // undefined (shadowed, no error)
  try { console.log(l); }          // ❌ TDZ — even though outer 'l' exists!
  catch (e) { console.log('inner l is in TDZ'); }

  var v = 'inner';
  let l = 'inner';
}`)}

<h2>Hoisting is really "declaration collection"</h2>
<p>A cleaner mental model: hoisting isn't code physically moving. It's the <strong>creation phase pre-registering declarations</strong> into the variable environment. Function declarations get fully wired; vars get slots; lets get slots with a "not yet" flag.</p>

${run(`// Classic interview: what does this print?
foo();                       // 'a' + undefined + 'c' → 'aundefinedc'? no...

function foo() {
  console.log(a);            // undefined (hoisted var)
  // console.log(b);         // would throw — TDZ
  var a = 1;
  let b = 2;
  console.log(a + b);
}`)}

<div class="callout callout-warn"><span class="ico">⚠️</span><div><strong>let in loops</strong>The per-iteration binding of <code>let</code> in loops is also context machinery: each lap gets a fresh binding, which is why the <code>var/setTimeout</code> bug prints 4,4,4 but <code>let</code> prints 1,2,3.</div></div>
`,
      },
      {
        id: "scope-chain-closures",
        title: "Scope Chain & Closures Under the Hood",
        minutes: 14,
        html: `
<p>Scope is decided by <strong>where code is written</strong> (lexically), not where it's called. The engine wires this at parse time.</p>

<h2>The scope chain</h2>
<p>When a variable is referenced, the engine searches: current scope → birth scope → its birth scope → … → global. Not found? <code>ReferenceError</code>.</p>

${run(`const global_ = 'G';

function outer() {
  const o = 'O';
  return function middle() {
    const m = 'M';
    return function inner() {
      // sees everything up its birth chain:
      return [global_, o, m].join('<');
    };
  };
}

console.log(outer()()());   // 'G<O<M' — lexical, not dynamic

// And it does NOT work downward:
function parent() {
  const secret = 'hidden';
  function child() { return secret; }
  return child();
}
console.log(parent());      // child reaches up ✅
// console.log(secret);     // ❌ parent's scope is invisible outside`)}

<h2>What a closure really is</h2>
<p>When <code>inner</code> is created, it gets a (hidden) reference to the <strong>variable environment of its birth scope</strong>. As long as <code>inner</code> is alive, that environment can't be garbage collected — even if the outer function already returned. <em>That's</em> a closure: function + captured environment.</p>

${run(`// The environment OUTLIVES the call that created it.
function makeWallet() {
  let balance = 100;                    // lives in makeWallet's env

  return {
    deposit(n)  { balance += n; return balance; },
    spend(n)    { balance -= n; return balance; },
    get balance() { return balance; },
  };
}

const w = makeWallet();   // makeWallet's frame is gone...
w.deposit(50);            // ...but its balance variable is alive
w.spend(30);
console.log(w.balance);   // 120 — private, encapsulated state`)}

<h2>Per-iteration closures</h2>
${run(`// Each loop lap with let = a NEW binding = a NEW environment.
const fns = [];
for (let i = 0; i < 3; i++) fns.push(() => i);
console.log('let:', fns.map(f => f()).join(','));    // 1,2,3

// var = ONE shared binding for the whole function:
const fns2 = [];
for (var j = 0; j < 3; j++) fns2.push(() => j);
console.log('var:', fns2.map(f => f()).join(','));   // 3,3,3`)}

<h2>Real-world closures</h2>
${run(`// 1. Module pattern — true privacy
const counter = (() => {
  let n = 0;                                  // private
  return { inc: () => ++n, get: () => n };
})();
counter.inc(); counter.inc();
console.log(counter.get(), '| n directly:', typeof counter.n);

// 2. Memoize — cache captured in closure
function memoize(fn) {
  const cache = new Map();
  return (x) => cache.get(x) ?? (cache.set(x, fn(x)), cache.get(x));
}
const slowSquare = (n) => { let s = 0; for (let i = 0; i < n; i++) s += n; return s; };
const fastSquare = memoize(slowSquare);
console.log(fastSquare(1e6), fastSquare(1e6));  // second call instant`)}
`,
      },
    ],
  },
  {
    id: "this-machinery",
    title: "The `this` Machinery",
    icon: "🎯",
    desc: "How the engine binds `this` at the call site — the four rules, once and for all.",
    tags: ["this", "call", "bind"],
    lessons: [
      {
        id: "call-site-rules",
        title: "`this` Is Decided at Call Time",
        minutes: 12,
        html: `
<p><code>this</code> is not assigned when a function is <em>defined</em> — it's bound when the function is <em>called</em>, based on the call site. Four rules, in priority order:</p>

<h2>Rule 1 — Default binding</h2>
<p>A plain call: <code>this</code> is <code>undefined</code> (strict mode) or <code>window</code> (sloppy).</p>

<h2>Rule 2 — Implicit binding (the object before the dot)</h2>
${run(`const user = {
  name: 'Ada',
  greet() { return \`hi, \${this.name}\`; },
};
console.log(user.greet());          // 'Ada' — object left of the dot

// The reference decides. Detach it and the binding is lost:
const detached = user.greet;
try { console.log(detached()); }     // default binding!
catch (e) { console.log('strict mode:', e.constructor.name); }`)}

<h2>Rule 3 — Explicit binding: call / apply / bind</h2>
${run(`function introduce(city, year) {
  return \`\${this.name}, \${city}, since \${year}\`;
}
const ada = { name: 'Ada' };

console.log(introduce.call(ada, 'London', 1843));       // args spread
console.log(introduce.apply(ada, ['London', 1843]));    // args as array

// bind PERMANENTLY binds — immune to later call-site changes:
const bound = introduce.bind(ada);
console.log(bound('London', 1843));
console.log(bound.call({ name: 'Imposter' }, 'x', 1));  // still Ada!`)}

<h2>Rule 4 — \`new\` binding (wins over all)</h2>
${run(`function Machine(model) {
  this.model = model;             // 'new' creates {} and binds this to it
}
const m = new Machine('T-800');
console.log(m.model);

// new beats explicit binding:
const boundCtor = Machine.bind({ ignored: true });
const m2 = new boundCtor('R2-D2');
console.log(m2.model);            // R2-D2 — new won`)}

<h2>Rule 5 — Arrows have NO this (they inherit)</h2>
<p>Arrow functions ignore all four rules. Their <code>this</code> is whatever <code>this</code> was in the <em>enclosing scope</em> — captured lexically, like a closure variable.</p>

${run(`const timer = {
  seconds: 0,
  start() {
    // regular method: this = timer
    setInterval(() => {
      // arrow: this is INHERITED from start() → still timer
      this.seconds++;
      if (this.seconds === 3) console.log('arrow kept this:', this.seconds);
    }, 300);
  }
};
timer.start();

// the same with a normal function would break:
const broken = {
  n: 0,
  start() {
    setInterval(function () {
      this.n++;          // ❌ this = undefined/window, NOT broken
    }, 300);
  }
};
broken.start();
setTimeout(() => console.log('broken.n still:', broken.n), 1200);`)}

<div class="callout callout-tip"><span class="ico">✅</span><div><strong>Decision list</strong>Called with <code>new</code>? → the new object. Arrow? → enclosing <code>this</code>. Object before the dot? → that object. <code>call/apply/bind</code>? → given object. Otherwise → default.</div></div>
`,
      },
    ],
  },
  {
    id: "prototypes",
    title: "Prototypes & Hidden Classes",
    icon: "🧬",
    desc: "The real inheritance system — prototype chains, the new-operator internals, and V8 shapes.",
    tags: ["prototype", "new", "shapes"],
    lessons: [
      {
        id: "prototype-chain",
        title: "The Prototype Chain",
        minutes: 13,
        html: `
<p>Classes are syntactic sugar. Underneath sits a beautifully simple system: every object has a hidden link (<code>[[Prototype]]</code>) to another object, and property lookup <em>walks that link</em>.</p>

<h2>Lookup = walk the chain</h2>
${run(`const animal = {
  breathe() { return 'inhale… exhale'; },
  eat()     { return 'nom nom'; },
};

const bird = Object.create(animal);          // bird.[[Prototype]] = animal
bird.fly = () => 'flap flap';

console.log(bird.fly());        // own property
console.log(bird.eat());        // found one link up ✅
console.log(bird.breathe());    // two links? no — one link, animal has it
console.log(bird.toString());   // many links up — Object.prototype!

// introspection:
console.log(Object.getPrototypeOf(bird) === animal);   // true
console.log('fly' in bird, bird.hasOwnProperty('eat'));`)}

<h2>The chain behind every array</h2>
${run(`// Your arrays inherit from Array.prototype → Object.prototype → null
const arr = [1, 2, 3];
console.log(Object.getPrototypeOf(arr) === Array.prototype);        // true
console.log(Object.getPrototypeOf(Array.prototype) === Object.prototype); // true
console.log(Object.getPrototypeOf(Object.prototype));               // null — the top!

// That's why this works without any code of yours:
console.log(typeof arr.map, typeof arr.hasOwnProperty);`)}

<h2>\`new\` — what actually happens</h2>
<p><code>new Foo()</code> performs four steps, mechanically:</p>
<ol>
<li>Create a fresh object <code>{}</code></li>
<li>Link its <code>[[Prototype]]</code> to <code>Foo.prototype</code></li>
<li>Call <code>Foo</code> with <code>this</code> bound to the new object</li>
<li>Return the object (unless Foo explicitly returns an object)</li>
</ol>

${run(`// Hand-roll 'new' to prove the machinery:
function myNew(Ctor, ...args) {
  const obj = Object.create(Ctor.prototype);   // steps 1+2
  const result = Ctor.apply(obj, args);        // step 3
  return result instanceof Object ? result : obj;  // step 4
}

function Dog(name) { this.name = name; }
Dog.prototype.bark = function () { return \`\${this.name}: woof\`; };

const rex = myNew(Dog, 'Rex');
console.log(rex.name, '|', rex.bark());
console.log(rex instanceof Dog);   // true — prototype-linked`)}

<h2>Classes are sugar over exactly this</h2>
${run(`class Cat {
  constructor(name) { this.name = name; }
  meow() { return \`\${this.name}: meow\`; }
}
const cat = new Cat('Milo');

// meow is NOT on the instance — it's on the prototype, just like above:
console.log(cat.hasOwnProperty('meow'));                    // false
console.log(Object.getPrototypeOf(cat).meow === Cat.prototype.meow); // true
console.log(Object.getOwnPropertyNames(Cat.prototype));     // constructor, meow`)}

<div class="callout callout-note"><span class="ico">💡</span><div><strong>Why methods live on the prototype</strong>One shared function for a million instances, instead of a million copies. ES <code>class</code> syntax gives you this for free — the old way made you do it by hand.</div></div>
`,
      },
      {
        id: "hidden-classes",
        title: "Hidden Classes & Inline Caches",
        minutes: 12,
        html: `
<p>V8 doesn't store objects as hash tables. It gives every object shape a <strong>hidden class</strong> (also called a "map" or "shape"), and transitions between shapes as properties are added — this is the engine's biggest object optimization, and you can steer it.</p>

<h2>Shape transitions</h2>
<pre><code>const o = {};      // shape S0 = {}
o.a = 1;           // S0 --a--▶ S1 {a}
o.b = 2;           // S1 --b--▶ S2 {a,b}

const p = {};
p.a = 1;           // reuses S0 --a--▶ S1  ✅ same transition tree
p.b = 2;           // reuses S1 --b--▶ S2  ✅ same shape as o</code></pre>
<p>Same construction order → same shapes → fast property access via <strong>inline caches</strong> that remember "offset of <code>a</code> in shape S1 is slot 0".</p>

${run(`// Same order = same shape = fast. Different order = different shape.
function Point(x, y) { this.x = x; this.y = y; }

const good = [];
for (let i = 0; i < 100_000; i++) good.push(new Point(i, i));  // uniform

const bad = [];
for (let i = 0; i < 100_000; i++) {
  const p = new Point(i, i);
  if (i % 2) p.z = i;      // half get an extra property → shape split
  bad.push(p);
}

function readSum(list) {
  let s = 0;
  for (const p of list) s += p.x + p.y;
  return s;
}

let t0 = performance.now();
for (let i = 0; i < 30; i++) readSum(good);
console.log('uniform shapes:', (performance.now() - t0).toFixed(1) + 'ms');

t0 = performance.now();
for (let i = 0; i < 30; i++) readSum(bad);
console.log('mixed shapes :', (performance.now() - t0).toFixed(1) + 'ms');`)}

<h2>delete is a shape bomb</h2>
${run(`// Deleting a property forces V8 into slow dictionary mode.
const o1 = { a: 1, b: 2, c: 3 };
const o2 = { a: 1, b: 2, c: 3 };
delete o2.b;                       // shape shattered

console.log('o1 keys:', Object.keys(o1));
console.log('o2 keys:', Object.keys(o2));   // same visible result…

// …but V8 may now treat o2 as a dictionary. Prefer:
const o3 = { a: 1, b: 2, c: 3 };
const { b, ...rest } = o3;         // build a new object instead of deleting
console.log('immutable removal:', rest);`)}

<h2>Inline caches in one picture</h2>
<p>When the engine runs <code>point.x</code> at a call site many times, it caches: <em>"at this site, shape S2, x lives at offset 0"</em>. Next execution: one pointer compare + one load. No lookup at all. That's why <strong>monomorphic</strong> (one shape) call sites are the fastest code in JavaScript.</p>

<div class="callout callout-tip"><span class="ico">✅</span><div><strong>Shape discipline checklist</strong>Initialize all properties in the constructor. Same order everywhere. Never <code>delete</code> in hot paths. Avoid mixed key-order object literals in hot functions. That's 90% of object performance.</div></div>
`,
      },
    ],
  },
  {
    id: "event-loop",
    title: "The Event Loop",
    icon: "🔁",
    desc: "Call stack, microtasks vs macrotasks, and why setTimeout(0) is never 0ms.",
    tags: ["microtask", "macrotask", "async"],
    lessons: [
      {
        id: "loop-order",
        title: "One Thread, Two Queues",
        minutes: 14,
        html: `
<p>JavaScript runs your code on a single thread. Yet it handles clicks, timers, network and animations simultaneously. The trick is the <strong>event loop</strong>: a scheduler that drains queues between chunks of your code.</p>

<h2>The model</h2>
<pre><code>┌──────────────────┐
│   CALL STACK     │  ← your code runs here, one chunk at a time
└────────┬─────────┘
         │ stack empty? then:
         ▼
┌──────────────────┐    ┌─────────────────────┐
│  MICROTASK QUEUE │    │  MACROTASK QUEUE(S) │
│  promises, M.Obs │    │  setTimeout, events │
└────────┬─────────┘    └─────────────────────┘
         │ drained FULLY        │ one task per tick,
         ▼                       │ then microtasks again
   render? (maybe) ◀────────────┘</code></pre>

<p>The golden rule: <strong>after every macrotask (and after the initial script), the entire microtask queue is drained before anything else happens.</strong></p>

${run(`console.log('1: script start');

setTimeout(() => console.log('5: macrotask (timeout)'), 0);

Promise.resolve().then(() => {
  console.log('3: microtask (promise)');
  return Promise.resolve();
}).then(() => console.log('4: microtask chained'));

queueMicrotask(() => console.log('3.5: explicit microtask'));

console.log('2: script end');
// Order: 1, 2 → ALL microtasks (3, 3.5, 4) → then 5.`)}

<h2>Predict the output (the famous puzzles)</h2>
${run(`// Puzzle 1 — async/await is promise sugar:
async function a() {
  console.log('a: start (sync part)');
  await null;                        // suspends → microtask boundary
  console.log('a: after await (microtask)');
}

console.log('top');
a();
Promise.resolve().then(() => console.log('promise.then'));
console.log('bottom');
// a's continuation vs .then — who runs first?`)}

${run(`// Puzzle 2 — microtasks can starve rendering AND macrotasks:
let ticks = 0;
function endless() {
  Promise.resolve().then(() => {
    if (++ticks <= 5) {
      console.log('microtask tick', ticks);
      endless();                     // keeps queueing microtasks!
    }
  });
}
endless();
setTimeout(() => console.log('macrotask finally!'), 0);
// every microtask completes before the timeout gets a turn`)}

<h2>Why setTimeout(0) is never 0ms</h2>
<p>Spec: nesting level > 5 → minimum 4ms. Plus the timer only <em>queues</em> the callback; it runs when the stack empties and microtasks drain. If the main thread is busy for 2s, your "0ms" timer fires after 2s.</p>

${run(`const t0 = performance.now();
setTimeout(() => {
  console.log(\`timeout fired after \${(performance.now() - t0).toFixed(1)}ms\`);
}, 0);

// meanwhile, block the thread for ~300ms:
const blockUntil = performance.now() + 300;
while (performance.now() < blockUntil) { /* busy */ }
console.log('script done (blocked ~300ms)');`)}

<div class="callout callout-note"><span class="ico">💡</span><div><strong>Rendering lives here too</strong>The browser paints between macrotasks, ~60fps budget (16.6ms). Long sync work delays paint → jank. <code>requestAnimationFrame</code> queues work right before paint; <code>requestIdleCallback</code> runs in spare time.</div></div>
`,
      },
      {
        id: "loop-nextjs",
        title: "The Loop in the Real World",
        minutes: 12,
        html: `
<p>The event loop isn't trivia — it decides UI smoothness, request ordering, and framework behavior.</p>

<h2>Same engine, two garages</h2>
<p>The engine — V8 — is identical in both hosts. What changes is everything <em>around</em> it: the browser adds Web APIs and a render step; Node adds libuv's thread pool, its own timer/poll phases, and <code>nextTick</code> — a queue that beats even promises.</p>

<div class="diagram" data-diagram="engine-hosts" data-alt="Diagram comparing how the same V8 engine is hosted in a browser versus Node.js. The browser pairs V8 with Web APIs (DOM, fetch, setTimeout) and a render step; Node.js pairs V8 with libuv event loop phases, a nextTick queue that runs before promise microtasks, and no render step.">
<p class="dg-cap">V8 (gold) never changes — the host around it does. Browsers paint between tasks; Node runs I/O phases and drains <code>nextTick</code> before promises.</p>
</div>

<h2>Chunking long work</h2>
${run(`// Bad: 400ms of sync work = frozen UI (no paint can happen).
function heavy(n) { let s = 0; for (let i = 0; i < n; i++) s += Math.sqrt(i); return s; }

// Chunked: yield to the browser between slices.
async function heavyChunked(total, slice) {
  const t0 = performance.now();
  for (let done = 0; done < total; done += slice) {
    heavy(slice);
    await new Promise(r => setTimeout(r, 0));   // yield: paint + events
  }
  return (performance.now() - t0).toFixed(0) + 'ms (chunked, UI stayed alive)';
}

console.log('sync 400k ops…');
heavy(400_000);
console.log('done — note nothing could paint during that.');

heavyChunked(400_000, 100_000).then(console.log);`)}

<h2>Microtask ordering you'll actually hit</h2>
${run(`// State updates & effects in React batch on microtasks —
// multiple "sync" updates collapse into one render.
// Model it with a tiny batching demo:

let state = 0;
let scheduled = false;
let listeners = [];
function setState(v) {
  state = v;
  if (!scheduled) {
    scheduled = true;
    queueMicrotask(() => {           // like React's batching
      scheduled = false;
      listeners.forEach(l => l(state));
    });
  }
}

let renders = 0;
listeners.push(s => renders++);

setState(1);
setState(2);
setState(3);                          // three calls…
console.log('renders so far:', renders);       // 0 — batched!
queueMicrotask(() => console.log('renders after flush:', renders)); // 1 ✅`)}

<h2>Promise.all vs sequential await — feel the scheduler</h2>
${run(`const wait = ms => new Promise(r => setTimeout(r, ms));

async function sequential() {
  const t0 = performance.now();
  await wait(100); await wait(100); await wait(100);
  return \`sequential: \${(performance.now() - t0).toFixed(0)}ms\`;
}

async function parallel() {
  const t0 = performance.now();
  await Promise.all([wait(100), wait(100), wait(100)]);
  return \`parallel   : \${(performance.now() - t0).toFixed(0)}ms\`;
}

sequential().then(console.log);
parallel().then(console.log);`)}

<div class="callout callout-warn"><span class="ico">⚠️</span><div><strong>await inside forEach</strong><code>.forEach</code> ignores the promise your async callback returns — the loop "finishes" before any await does. Use <code>for…of</code> or <code>Promise.all(map)</code>.</div></div>

${run(`const wait = ms => new Promise(r => setTimeout(r, ms));
const items = [1, 2, 3];

console.log('— forEach —');
items.forEach(async n => { await wait(100); console.log('forEach', n); });

console.log('— for..of —');
(async () => {
  for (const n of items) { await wait(60); console.log('forof', n); }
})();`)}
`,
      },
    ],
  },
  {
    id: "gc",
    title: "Garbage Collection",
    icon: "♻️",
    desc: "Reachability, generational collection, WeakRefs — and the leaks that eat real apps.",
    tags: ["GC", "WeakMap", "leaks"],
    lessons: [
      {
        id: "reachability-generations",
        title: "Reachability & Generational GC",
        minutes: 13,
        html: `
<p>You never call <code>free()</code> in JavaScript. The engine reclaims objects automatically — but <em>how</em> it decides affects your app's latency and memory ceiling.</p>

<h2>Reachability — the only question GC asks</h2>
<p>An object lives while it's reachable from a <strong>root</strong> (globals, current stack, active closures). Unreachable → garbage. Reference counting is NOT used (cycles would leak); it's a <em>tracing</em> collector.</p>

${run(`// Dropping the last reference makes an object collectable.
let user = { name: 'Ada', prefs: { theme: 'dark' } };
let prefs = user.prefs;          // second reference

user = null;                     // outer object unreachable…
console.log('prefs still reachable:', prefs.theme);  // …but prefs lives on

prefs = null;                    // NOW the whole graph is garbage
console.log('all references gone — GC can reclaim both');`)}

<h2>Generational hypothesis</h2>
<p>Most objects die young (temp arrays, intermediate strings, React render objects). V8 exploits this with <strong>two generations</strong>:</p>
<table>
<tr><th>Generation</th><th>Size</th><th>Collector</th><th>Strategy</th></tr>
<tr><td>Young (new space)</td><td>~1–16MB</td><td>Scavenger</td><td>Copy survivors between two semispaces; ultra-fast; runs often</td></tr>
<tr><td>Old (old space)</td><td>GBs possible</td><td>Mark-Compact</td><td>Trace & mark live objects, compact, free the rest; expensive → made incremental/concurrent</td></tr>
</table>

<p>Objects that survive two scavenges get <strong>promoted</strong> to old space. Long-lived app state therefore lives in old space, where collection is rarer but costlier.</p>

<h2>Allocation pressure — you can feel it</h2>
${run(`// Same result, wildly different allocation rates.
function allocHeavy() {
  let list = [];
  for (let i = 0; i < 200_000; i++) list.push({ v: i });   // 200k objects!
  return list.length;
}

function allocLight() {
  let n = 0;
  for (let i = 0; i < 200_000; i++) n += i;                 // zero objects
  return n;
}

let t0 = performance.now();
allocHeavy();
console.log('alloc-heavy:', (performance.now() - t0).toFixed(1) + 'ms');

t0 = performance.now();
allocLight();
console.log('alloc-light:', (performance.now() - t0).toFixed(1) + 'ms');

if (performance.memory) {
  const m = performance.memory;
  console.log('heap used:', (m.usedJSHeapSize / 1048576).toFixed(1) + 'MB of',
    (m.jsHeapSizeLimit / 1048576).toFixed(0) + 'MB limit');
} else {
  console.log('(performance.memory is Chrome-only — try Chrome!)');
}`)}

<div class="callout callout-tip"><span class="ico">✅</span><div><strong>Practical GC hygiene</strong>Reuse objects/arrays in hot loops instead of allocating fresh ones per iteration. Avoid accidental retentions (see the next lesson). Don't fear GC — fear <em>allocation churn</em>.</div></div>
`,
      },
      {
        id: "weak-refs-leaks",
        title: "WeakRefs & Real-World Leaks",
        minutes: 13,
        html: `
<p>Memory leaks in JS are almost never "forgot to free" — they're <strong>accidental reachability</strong>: something you forgot still points at the data.</p>

<h2>The four classic leaks</h2>

<h3>1. Forgotten timers & listeners</h3>
${run(`// A timer that captures a big object keeps it alive FOREVER:
function attachLeak() {
  const hugeData = new Array(1e5).fill('leak');
  setInterval(() => hugeData.length, 1000);   // ❌ never cleared
}

function attachRight() {
  const hugeData = new Array(1e5).fill('ok');
  const id = setInterval(() => hugeData.length, 1000);
  setTimeout(() => clearInterval(id), 3000);  // ✅ lifecycle-managed
  return 'timer will self-clear';
}

attachLeak();                       // look at DevTools Memory later 😅
console.log(attachRight());`)}

<h3>2. Growing caches</h3>
${run(`// Unbounded Map = unbounded memory.
const cache = new Map();
function leaky(key) {
  if (!cache.has(key)) cache.set(key, new Array(10_000).fill(key));
  return cache.size;
}
leaky('a'); leaky('b'); leaky('c');
console.log('entries (grows forever):', leaky('d'));

// ✅ bounded LRU-ish alternative: cap + evict
const capped = new Map();
function cappedSet(k, v) {
  capped.set(k, v);
  if (capped.size > 3) capped.delete(capped.keys().next().value);
  return capped.size;
}
cappedSet('a', 1); cappedSet('b', 2); cappedSet('c', 3);
console.log('capped size:', cappedSet('d', 4), '| oldest evicted:', !capped.has('a'));`)}

<h3>3. Detached DOM nodes</h3>
${run(`// Keeping a JS reference to a removed node keeps the whole subtree alive.
const list = document.createElement('ul');
for (let i = 0; i < 1000; i++) {
  const li = document.createElement('li');
  li.textContent = 'row ' + i;
  list.appendChild(li);
}
console.log('built', list.children.length, 'nodes');
const keep = list.children[0];     // ❌ detach + retain = leak pattern
list.remove();
console.log('detached, but', keep.textContent, 'is still reachable → not GC-able');`)}

<h3>4. Closures over large scopes</h3>
${run(`// The closure captures the WHOLE environment, conceptually:
function makeHandler() {
  const bigArray = new Array(50_000).fill(0);   // huge
  let used = 0;
  return function handler() { used++; return used; };  // uses nothing big…
  // …but engines are smart here; the real trap is:
}
const h = makeHandler();
console.log('handler calls:', h(), h());

// The TRUE trap pattern — capture in a long-lived structure:
const handlers = [];
for (let i = 0; i < 3; i++) {
  const bigMessage = new Array(10_000).fill(i);   // per-iteration large data
  handlers.push(() => bigMessage.length);          // retained by closure!
}
console.log('retained arrays:', handlers.map(f => f()).join(','));`)}

<h2>Weak structures — reachability without retention</h2>
${run(`// WeakMap/WeakSet: keys don't keep objects alive.
const metadata = new WeakMap();
let obj = { id: 1 };
metadata.set(obj, { views: 42 });    // keyed by the object

console.log('meta:', metadata.get(obj).views);
obj = null;                          // object gone → entry auto-removable
console.log('no leak: entry dies with its key');

// WeakRef + FinalizationRegistry (use sparingly!):
let target = { data: 'cacheable' };
const ref = new WeakRef(target);
const registry = new FinalizationRegistry((name) => {
  console.log(name, 'was collected');
});
registry.register(target, 'target');
console.log('alive?', ref.deref()?.data);
target = null;   // collection happens eventually — not synchronously`)}

<div class="callout callout-warn"><span class="ico">⚠️</span><div><strong>WeakRef rules</strong>Never build logic that depends on <em>when</em> finalizers run — it's non-deterministic. Weak structures are for caches and metadata, not program correctness.</div></div>
`,
      },
    ],
  },
  {
    id: "perf",
    title: "Performance Engineering",
    icon: "🚀",
    desc: "Deopts, monomorphism, and how to actually measure — with engine-aware patterns.",
    tags: ["benchmark", "deopt", "optimize"],
    lessons: [
      {
        id: "measure-first",
        title: "Measure First, Then Optimize",
        minutes: 12,
        html: `
<p>Performance intuition is wrong ~80% of the time — especially with a JIT that changes your code's speed <em>while it runs</em>. Correct measurement is a skill.</p>

<h2>Microbenchmarks, done right</h2>
<ul>
<li><strong>Warm up</strong> before measuring (let tiers compile)</li>
<li><strong>Prevent dead-code elimination</strong> — V8 will delete unused results!</li>
<li>Run <strong>multiple rounds</strong>, take the best/median</li>
<li>Measure <code>performance.now()</code>, never <code>Date.now()</code></li>
</ul>

${run(`// A proper harness in 15 lines:
function bench(label, fn, { rounds = 5 } = {}) {
  // warmup (tier-up)
  for (let i = 0; i < 3; i++) fn();

  const times = [];
  for (let r = 0; r < rounds; r++) {
    const t0 = performance.now();
    fn();
    times.push(performance.now() - t0);
  }
  const best = Math.min(...times);
  console.log(\`\${label.padEnd(22)} best \${best.toFixed(2)}ms\`);
  return best;
}

let sink = 0;                                  // defeat DCE
bench('Math.sqrt loop', () => {
  for (let i = 0; i < 1_000_000; i++) sink += Math.sqrt(i);
});
bench('manual loop sum', () => {
  let s = 0; for (let i = 0; i < 1_000_000; i++) s += i; sink += s;
});
console.log('sink', sink % 1000);              // keep it observable`)}

<h2>Dead-code elimination will fool you</h2>
${run(`// WITHOUT the sink, V8 can prove the result is unused and delete the loop:
let sink = 0;

let t0 = performance.now();
for (let i = 0; i < 10_000_000; i++) { /* nothing */ }   // might be FREE
console.log('empty loop:', (performance.now() - t0).toFixed(1) + 'ms (maybe 0 — deleted!)');

t0 = performance.now();
for (let i = 0; i < 10_000_000; i++) sink ^= i;          // observable
console.log('used loop  :', (performance.now() - t0).toFixed(1) + 'ms (real work)');`)}

<h2>What to reach for in the profiler</h2>
<table>
<tr><th>Tool</th><th>Shows</th></tr>
<tr><td>Performance panel</td><td>Main-thread flame chart, long tasks, layout/paint</td></tr>
<tr><td>Memory panel (heap snapshot)</td><td>Retained sizes, leak suspects, detached DOM</td></tr>
<tr><td><code>performance.measure()</code></td><td>Custom marks in real user flows</td></tr>
<tr><td>Long Task API</td><td>Tasks &gt; 50ms that hurt INP</td></tr>
</table>

${run(`// User Timing API — annotate real flows:
performance.mark('render-start');
let out = '';
for (let i = 0; i < 100_000; i++) out += i % 7;
performance.mark('render-end');
performance.measure('my-render', 'render-start', 'render-end');

const [m] = performance.getEntriesByName('my-render');
console.log('measured via API:', m.duration.toFixed(2) + 'ms');

// Long task observer (Chrome):
new PerformanceObserver((list) => {
  for (const e of list.getEntries()) console.log('⚠ long task:', e.duration.toFixed(0) + 'ms');
}).observe({ entryTypes: ['longtask'] });
console.log('(observer armed — loops above were short enough)');`)}
`,
      },
      {
        id: "optimization-checklist",
        title: "The Engine-Aware Optimizer's Checklist",
        minutes: 13,
        html: `
<p>Everything in this track, distilled into patterns you'll use in production code. Each item exists because of a specific engine behavior you've now seen.</p>

<h2>1. Keep call sites monomorphic</h2>
${run(`// One shape per site = inline cache heaven.
class Vec2 { constructor(x, y) { this.x = x; this.y = y; } }

function dist(v) { return Math.hypot(v.x, v.y); }

const uniform = Array.from({ length: 50_000 }, (_, i) => new Vec2(i, i * 2));

let t0 = performance.now();
let sink = 0;
for (let r = 0; r < 20; r++) for (const v of uniform) sink += dist(v);
console.log('mono site:', (performance.now() - t0).toFixed(1) + 'ms', sink % 100 | 0);

// Same data, but built with inconsistent shapes → polymorphic access:
const messy = uniform.map((v, i) =>
  i % 2 ? { x: v.x, y: v.y } : { y: v.y, x: v.x });   // key order differs!
t0 = performance.now(); sink = 0;
for (let r = 0; r < 20; r++) for (const v of messy) sink += dist(v);
console.log('poly site :', (performance.now() - t0).toFixed(1) + 'ms', sink % 100 | 0);`)}

<h2>2. Don't hide types from the engine</h2>
${run(`// The classic footgun: accidentally shipping strings into math.
const values = ['10', '20', '30'];       // form input arrives as strings!

let t0 = performance.now(), sink = 0;
for (let r = 0; r < 200_000; r++) for (const v of values) sink += v + 1;  // string concat!
console.log('string math:', (performance.now() - t0).toFixed(1) + 'ms');

const nums = values.map(Number);
t0 = performance.now(); sink = 0;
for (let r = 0; r < 200_000; r++) for (const v of nums) sink += v + 1;    // number add
console.log('number math:', (performance.now() - t0).toFixed(1) + 'ms');`)}

<h2>3. Prefer flat & predictable data</h2>
${run(`// Struct-of-arrays beats array-of-objects for hot numeric loops.
const N = 100_000;
const aos = Array.from({ length: N }, (_, i) => ({ x: i, y: i * 2, z: i * 3 }));
const soa = { x: new Float64Array(N), y: new Float64Array(N), z: new Float64Array(N) };
for (let i = 0; i < N; i++) { soa.x[i] = i; soa.y[i] = i * 2; soa.z[i] = i * 3; }

function sumAOS() { let s = 0; for (const p of aos) s += p.x + p.y + p.z; return s; }
function sumSOA() { let s = 0; for (let i = 0; i < N; i++) s += soa.x[i] + soa.y[i] + soa.z[i]; return s; }

let t0 = performance.now(); sumAOS();
console.log('array-of-objects:', (performance.now() - t0).toFixed(1) + 'ms');
t0 = performance.now(); sumSOA();
console.log('typed struct    :', (performance.now() - t0).toFixed(1) + 'ms');`)}

<h2>4. Batch DOM work, then yield</h2>
${run(`// Many small style writes force many layouts (thrashing).
const el = { style: {}, offsetWidth: 100 };   // mock DOM node

// ❌ interleave read/write = layout thrash
let t0 = performance.now();
for (let i = 0; i < 50_000; i++) {
  el.style.width = i + 'px';
  const w = el.offsetWidth;                    // forces layout calc
  if (w < 0) break;
}
console.log('interleaved:', (performance.now() - t0).toFixed(1) + 'ms');

// ✅ write everything, read once
t0 = performance.now();
for (let i = 0; i < 50_000; i++) el.style.width = i + 'px';
const w = el.offsetWidth;
console.log('batched    :', (performance.now() - t0).toFixed(1) + 'ms', w ? '' : '');`)}

<h2>The checklist</h2>
<ul>
<li>Initialize object properties in one consistent order</li>
<li>Keep hot functions type-stable (numbers stay numbers)</li>
<li>Never <code>delete</code> in hot paths — rebuild instead</li>
<li>Convert form/API input types <em>at the boundary</em></li>
<li>Use typed arrays for numeric bulk data</li>
<li>Batch DOM reads/writes; chunk long tasks with <code>await</code> yields</li>
<li>Measure with a proper harness — never trust intuition</li>
</ul>

<div class="callout callout-tip"><span class="ico">🏆</span><div><strong>You now think like the engine</strong>Shapes, tiers, queues, reachability, call sites — you've seen the machinery. Most developers never do. Welcome to the deep end. 🚀</div></div>
`,
      },
    ],
  },
];
