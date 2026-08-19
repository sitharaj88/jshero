import type { QuizBank } from "@/lib/types";

export const ENGINE_QUIZZES: QuizBank = {
  "engine-arch": {
    title: "Engine Architecture",
    icon: "⚙️",
    questions: [
      {
        q: "What is the correct order of V8's compilation pipeline?",
        opts: [
          "Source → machine code → bytecode",
          "Source → tokens → AST → bytecode → optimized machine code",
          "Source → AST → machine code directly",
          "Source → interpreted line-by-line forever",
        ],
        a: 1,
        explain: "Lex → parse → AST → Ignition bytecode → (if hot) Maglev/TurboFan machine code.",
      },
      {
        q: "What does JIT stand for — and mean — here?",
        opts: [
          "Just In Time: compile hot code at runtime using observed feedback",
          "Join In Thread: multi-threaded parsing",
          "Just Interpret Tiers: three interpreters",
          "Java Interfacing Technology",
        ],
        a: 0,
        explain: "JIT compilers start fast (interpret) then specialize hot code based on runtime type feedback.",
      },
      {
        q: "A function optimized for numbers receives a string argument. What happens?",
        opts: [
          "It throws a TypeError",
          "Deoptimization — the engine discards optimized code and falls back to bytecode",
          "The string is silently converted",
          "TurboFan recompiles everything",
        ],
        a: 1,
        explain: "Speculative assumptions break → deopt → execution continues in unoptimized code (slower) until it re-tiers.",
      },
      {
        q: "Why does V8 have three tiers (Ignition, Maglev, TurboFan)?",
        opts: [
          "Backwards compatibility",
          "Trade-off: fast-to-compile-but-slower code vs slow-to-compile-but-fastest code",
          "One tier per data type",
          "Required by the ECMAScript spec",
        ],
        a: 1,
        explain: "Cold code shouldn't pay TurboFan's compile cost; hot code shouldn't stay interpreted. Tiers graduate code as it proves itself.",
      },
      {
        q: "What are 'feedback vectors' for?",
        opts: [
          "User feedback analytics",
          "Recording what types/shapes flow through operations, to guide optimization",
          "Error reporting",
          "CSS style recalculation",
        ],
        a: 1,
        explain: "Ignition collects per-op feedback; optimizing compilers use it to speculate (e.g. 'x is always a small int').",
      },
    ],
  },
  "memory-model": {
    title: "Memory Model",
    icon: "🧮",
    questions: [
      {
        q: "Where do objects and arrays live?",
        opts: ["The stack", "The heap", "The code segment", "CPU registers"],
        a: 1,
        explain: "Dynamic, variable-sized data goes on the heap. The stack holds frames: locals, params, return addresses.",
      },
      {
        q: "What does a variable actually hold for an object value?",
        opts: [
          "The object itself, copied on assignment",
          "A reference (pointer) to the heap object",
          "A serialized string",
          "A hash of the object",
        ],
        a: 1,
        explain: "Variables store references. Copying a variable copies the reference — both then point at the same heap object.",
      },
      {
        q: "const obj = {n:1}; obj.n = 2 — legal?",
        opts: [
          "No, const freezes the object",
          "Yes — const prevents rebinding the reference, not mutating the object",
          "Only with Object.freeze",
          "Only in strict mode",
        ],
        a: 1,
        explain: "const locks the binding (obj = somethingElse ❌). Mutation of the referenced object is separate — use Object.freeze for that.",
      },
      {
        q: "What does the spread { ...obj } copy?",
        opts: [
          "Everything, deeply",
          "Only the top level — nested objects are still shared",
          "Only methods",
          "Nothing, it's a reference",
        ],
        a: 1,
        explain: "Spread is shallow. Nested objects keep shared references — mutate a nested one and both see it. Use structuredClone for deep.",
      },
      {
        q: "Why does {x:1} === {x:1} evaluate to false?",
        opts: [
          "Objects can't be compared",
          "Each literal creates a distinct heap object; === compares references",
          "=== only works for primitives",
          "It's actually true",
        ],
        a: 1,
        explain: "Reference identity: two objects, two addresses. Compare by value manually (or by a unique id).",
      },
    ],
  },
  "execution-context": {
    title: "Execution Contexts",
    icon: "🔍",
    questions: [
      {
        q: "Before a function's code runs, what does the engine do?",
        opts: [
          "Nothing — execution starts at line 1",
          "Creation phase: builds scope chain, binds this, pre-registers declarations",
          "Compiles to machine code",
          "Allocates the heap",
        ],
        a: 1,
        explain: "The two-phase model: creation phase wires scope/this/declarations, then execution proceeds line-by-line.",
      },
      {
        q: "console.log(x) before `let x = 5` throws ReferenceError. Why not print undefined?",
        opts: [
          "let isn't hoisted at all",
          "let IS hoisted but uninitialized — the Temporal Dead Zone",
          "A parser error",
          "let only exists in modules",
        ],
        a: 1,
        explain: "TDZ: the binding exists from block start but is uninitialized until the declaration executes. Reading it throws — a deliberate safety feature.",
      },
      {
        q: "Function declarations vs function expressions — hoisting difference?",
        opts: [
          "Both hoist identically",
          "Declarations hoist fully (body included); expressions hoist like var (undefined)",
          "Neither hoists",
          "Expressions hoist fully, declarations don't",
        ],
        a: 1,
        explain: "function foo(){} is fully usable before its line. const foo = () => {} is a var-style binding in TDZ until assignment.",
      },
      {
        q: "A closure is best described as…",
        opts: [
          "A function that has finished running",
          "A function bundled with the variable environment of its birth scope",
          "A private class field",
          "A callback in the microtask queue",
        ],
        a: 1,
        explain: "The function keeps a hidden link to its birth environment; that environment stays alive as long as the function does.",
      },
      {
        q: "Why does let in a for-loop fix the setTimeout-printing bug that var has?",
        opts: [
          "let is faster",
          "Each iteration gets its own fresh binding (per-iteration environment)",
          "let blocks hoisting globally",
          "setTimeout prefers let",
        ],
        a: 1,
        explain: "var = one binding shared by all iterations; let = a new binding per lap, so each closure captures its own copy.",
      },
    ],
  },
  "this-machinery": {
    title: "The this Machinery",
    icon: "🎯",
    questions: [
      {
        q: "When is `this` bound?",
        opts: [
          "When the function is defined",
          "At the call site, when the function is invoked",
          "At parse time",
          "Never — it's always global",
        ],
        a: 1,
        explain: "this is a call-site binding (except arrows, which capture it lexically at definition).",
      },
      {
        q: "const f = obj.method; f() — what is this inside?",
        opts: [
          "obj",
          "undefined (strict) or window — the reference lost its object",
          "f itself",
          "A new empty object",
        ],
        a: 1,
        explain: "Implicit binding needs the object-at-the-call-site. Detached functions fall back to default binding.",
      },
      {
        q: "Which binding wins: new vs bind?",
        opts: ["bind", "new", "Whichever came first", "They throw"],
        a: 1,
        explain: "new always wins — the freshly created object becomes this, ignoring even a hard-bound this.",
      },
      {
        q: "What's special about arrow functions and this?",
        opts: [
          "They always get window",
          "They have no own this — they capture the enclosing scope's this lexically",
          "this is null",
          "They bind this on each call",
        ],
        a: 1,
        explain: "Arrows close over this like a normal variable. Ideal inside methods; wrong choice for the methods themselves.",
      },
      {
        q: "obj.method() — which rule applies?",
        opts: [
          "Default binding",
          "Implicit binding — obj, left of the dot",
          "Explicit binding",
          "new binding",
        ],
        a: 1,
        explain: "The object left of the dot at the call site becomes this (implicit binding).",
      },
    ],
  },
  prototypes: {
    title: "Prototypes & Hidden Classes",
    icon: "🧬",
    questions: [
      {
        q: "Property lookup finds nothing on the object itself. What happens?",
        opts: [
          "Returns undefined immediately",
          "Walks the [[Prototype]] chain until found or null",
          "Throws",
          "Checks the heap globally",
        ],
        a: 1,
        explain: "Lookup climbs prototype links — obj → its prototype → … → Object.prototype → null. Missing = undefined.",
      },
      {
        q: "What does `new Foo()` do, mechanically?",
        opts: [
          "Copies Foo's properties into a new object",
          "Creates {}, links its [[Prototype]] to Foo.prototype, calls Foo with this = the new object",
          "Clones Foo itself",
          "Links Foo to the new object (backwards)",
        ],
        a: 1,
        explain: "Create → link to Foo.prototype → call with this → return (unless Foo returns an object itself).",
      },
      {
        q: "class methods live…",
        opts: [
          "On each instance (copied per object)",
          "On the constructor's .prototype — shared by all instances",
          "On Object.prototype",
          "In the heap's code cache only",
        ],
        a: 1,
        explain: "One shared function per class, reached via the prototype chain. That's the memory-efficiency of the prototype model.",
      },
      {
        q: "Hidden classes (shapes) help V8…",
        opts: [
          "Encrypt private fields",
          "Predict property locations so inline caches can skip lookups",
          "Garbage collect faster",
          "Parse HTML",
        ],
        a: 1,
        explain: "Same shape → same slot offsets → IC caches 'x is at offset 0 for shape S2' → near-zero-cost property access.",
      },
      {
        q: "Why is `delete obj.prop` problematic in hot code?",
        opts: [
          "It's deprecated",
          "It can collapse the object into slow dictionary mode, wrecking hidden-class optimizations",
          "It leaks memory",
          "It triggers a full GC",
        ],
        a: 1,
        explain: "Removing properties breaks shape transitions. Rebuild without the key (rest/spread) instead of deleting.",
      },
      {
        q: "{x:1, y:2} vs {y:2, x:1} — same hidden class?",
        opts: [
          "Yes, same properties",
          "No — insertion order differs, so V8 sees different shapes",
          "Only in strict mode",
          "Depends on the engine version",
        ],
        a: 1,
        explain: "Shape transitions follow property addition order. Different order → different shape → polymorphic access sites.",
      },
    ],
  },
  "event-loop": {
    title: "The Event Loop",
    icon: "🔁",
    questions: [
      {
        q: "What's the golden rule of task scheduling?",
        opts: [
          "Macrotasks and microtasks alternate one-for-one",
          "After each macrotask, the ENTIRE microtask queue drains before the next macrotask",
          "Microtasks run once per second",
          "setTimeout always runs before promises",
        ],
        a: 1,
        explain: "Microtasks (promises, queueMicrotask, MutationObserver) fully drain after every task — including the initial script.",
      },
      {
        q: "Correct order: script logs, then Promise.then, then setTimeout(0)?",
        code: "console.log('A');\nPromise.resolve().then(() => console.log('B'));\nsetTimeout(() => console.log('C'), 0);\nconsole.log('D');",
        opts: ["A B C D", "A D B C", "A D C B", "A B D C"],
        a: 1,
        explain: "Sync code (A, D) → all microtasks (B) → macrotask (C).",
      },
      {
        q: "Why is setTimeout(fn, 0) never actually 0ms?",
        opts: [
          "Browsers don't allow 0",
          "Spec enforces ≥4ms after nesting level 5, plus the callback only runs when the stack empties and microtasks drain",
          "It is 0ms in Node",
          "Timers always take at least 10ms",
        ],
        a: 1,
        explain: "Clamping + queue mechanics: the timer queues the callback; busy main threads delay it arbitrarily.",
      },
      {
        q: "What can starve rendering and macrotasks?",
        opts: [
          "Too many setTimeout calls",
          "An endless chain of microtasks that keep queueing each other",
          "Web Workers",
          "requestAnimationFrame",
        ],
        a: 1,
        explain: "Microtask recursion never yields — the loop can't move on to timers, events, or paint. (Sync infinite loops are the other classic freeze.)",
      },
      {
        q: "Why does await inside .forEach not wait?",
        opts: [
          "await only works in for loops",
          ".forEach ignores the promise the async callback returns",
          "forEach is synchronous by design and throws",
          "It does wait, just slowly",
        ],
        a: 1,
        explain: "The callback's returned promise is dropped — the loop completes immediately. Use for…of or Promise.all(map(…)).",
      },
    ],
  },
  gc: {
    title: "Garbage Collection",
    icon: "♻️",
    questions: [
      {
        q: "How does a tracing GC decide an object is garbage?",
        opts: [
          "Its reference count hits zero",
          "It's unreachable from any root (globals, stack, live closures)",
          "It hasn't been used in 60s",
          "The developer marks it",
        ],
        a: 1,
        explain: "Tracing from roots beats reference counting because cycles (A→B→A) are still collected.",
      },
      {
        q: "What does 'generational' mean in V8's GC?",
        opts: [
          "Objects are sorted by age of creation timestamp",
          "Young space (fast scavenger) vs old space (mark-compact); survivors get promoted",
          "One generation per data type",
          "Code is collected by version",
        ],
        a: 1,
        explain: "The generational hypothesis: most objects die young. Scavenging the small young space is cheap and frequent.",
      },
      {
        q: "Which is the classic JS memory leak?",
        opts: [
          "Using too many const declarations",
          "A cleared timer/listener (or closure) still holding a reference to large data",
          "Deep-copying with structuredClone once",
          "Creating functions",
        ],
        a: 1,
        explain: "Leaks in GC languages = accidental reachability. Lifecycle-manage your timers, listeners, and long-lived closures.",
      },
      {
        q: "What's special about WeakMap keys?",
        opts: [
          "They're strings only",
          "They don't prevent the key object from being garbage collected",
          "They're always enumerable",
          "They can be primitives",
        ],
        a: 1,
        explain: "Weak reachability: entries vanish when the key dies. Perfect for metadata/caches without retention.",
      },
      {
        q: "Is depending on WHEN a FinalizationRegistry callback runs safe?",
        opts: [
          "Yes, it's deterministic",
          "No — collection timing is non-deterministic; never build correctness on it",
          "Only in workers",
          "Only for old-space objects",
        ],
        a: 1,
        explain: "Finalizers are opportunistic notifications. Program correctness must never rely on them.",
      },
    ],
  },
  perf: {
    title: "Performance Engineering",
    icon: "🚀",
    questions: [
      {
        q: "Why must benchmarks 'warm up' before measuring?",
        opts: [
          "To clear the console",
          "So code tiers up (Ignition → optimized) and you measure steady-state, not cold start",
          "To allocate memory",
          "ESLint requires it",
        ],
        a: 1,
        explain: "JIT code gets faster as it runs. Cold measurements mostly measure the interpreter and compilation.",
      },
      {
        q: "What is dead-code elimination's effect on naive benchmarks?",
        opts: [
          "It makes loops slower",
          "V8 may delete loops whose results are unused — making them appear free",
          "It only affects strings",
          "Nothing, it's a lint rule",
        ],
        a: 1,
        explain: "Feed results into a sink (log or global) so the work is observable and can't be optimized away.",
      },
      {
        q: "A 'monomorphic' call site means…",
        opts: [
          "The function has one parameter",
          "It only ever sees one shape/type — ideal for inline caches",
          "It's called once",
          "It has one closure",
        ],
        a: 1,
        explain: "One shape → the IC caches a single offset check. Monomorphic sites are the fastest property accesses in JS.",
      },
      {
        q: "Best practice for numeric bulk data?",
        opts: [
          "Array of nested objects",
          "Typed arrays (Float64Array etc.) / struct-of-arrays layout",
          "Strings and parseInt",
          "JSON round-trips",
        ],
        a: 1,
        explain: "Dense, typed, predictable memory → vectorizable, cache-friendly loops.",
      },
      {
        q: "Layout thrashing happens when you…",
        opts: [
          "Use too much CSS",
          "Interleave DOM reads (offsetWidth) with style writes, forcing repeated synchronous layouts",
          "Debounce scroll events",
          "Use flexbox",
        ],
        a: 1,
        explain: "Batch all writes, then read once. Reads after writes force the browser to recalculate layout synchronously.",
      },
    ],
  },
};
