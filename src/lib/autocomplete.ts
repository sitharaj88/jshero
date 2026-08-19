/* ============================================================
   Zero-dependency autocomplete for the Playground editor.
   Context-aware: keywords, globals, member lists per common
   receiver, snippets, and identifiers from your own code.
   ============================================================ */

export interface Suggest {
  label: string;
  /** text to insert (defaults to label) */
  insert?: string;
  /** chars to move the caret back after inserting (e.g. inside "()") */
  back?: number;
  hint: "kw" | "global" | "method" | "prop" | "snippet" | "doc";
}

const kw = (w: string): Suggest => ({ label: w, hint: "kw" });
const g = (w: string): Suggest => ({ label: w, hint: "global" });
const fn = (w: string): Suggest => ({ label: w, insert: `${w}()`, back: 1, hint: "method" });
const prop = (w: string): Suggest => ({ label: w, hint: "prop" });

const KEYWORDS: Suggest[] = [
  "const", "let", "var", "function", "return", "if", "else", "for", "while", "do",
  "switch", "case", "break", "continue", "new", "class", "extends", "super", "this",
  "typeof", "instanceof", "in", "of", "try", "catch", "finally", "throw", "async",
  "await", "static", "get", "set", "delete", "void", "yield", "default", "export",
  "import", "from", "as", "true", "false", "null", "undefined",
].map(kw);

const GLOBALS: Suggest[] = [
  "console", "Math", "JSON", "Object", "Array", "String", "Number", "Boolean",
  "Symbol", "Map", "Set", "WeakMap", "WeakSet", "Promise", "Date", "RegExp",
  "Error", "TypeError", "RangeError", "SyntaxError", "ReferenceError",
  "fetch", "setTimeout", "setInterval", "clearTimeout", "clearInterval",
  "queueMicrotask", "structuredClone", "requestAnimationFrame", "performance",
  "localStorage", "document", "window", "globalThis", "Intl",
  "parseInt", "parseFloat", "isNaN", "isFinite",
  "encodeURIComponent", "decodeURIComponent",
].map(g);

const SNIPPETS: Suggest[] = [
  { label: "log", insert: "console.log()", back: 1, hint: "snippet" },
  { label: "warn", insert: "console.warn()", back: 1, hint: "snippet" },
  { label: "error", insert: "console.error()", back: 1, hint: "snippet" },
  { label: "fn", insert: "function name() {\n  \n}", back: 3, hint: "snippet" },
  { label: "afn", insert: "const name = async () => {\n  \n}", back: 3, hint: "snippet" },
  { label: "forof", insert: "for (const item of list) {\n  \n}", back: 3, hint: "snippet" },
];

/** members offered for `receiver.<here>` */
const MEMBERS: Record<string, Suggest[]> = {
  console: ["log", "warn", "error", "info", "table", "time", "timeEnd", "assert", "count", "group", "groupEnd", "dir"].map(fn),
  Math: ["min", "max", "abs", "round", "floor", "ceil", "sqrt", "cbrt", "pow", "random", "trunc", "sign", "hypot", "atan2"].map(fn).concat([prop("PI"), prop("E")]),
  JSON: ["parse", "stringify"].map(fn),
  Object: ["keys", "values", "entries", "assign", "freeze", "fromEntries", "create", "defineProperty", "getPrototypeOf", "groupBy"].map(fn),
  Array: ["from", "isArray", "of"].map(fn),
  String: ["fromCharCode", "raw"].map(fn),
  Number: ["isInteger", "isFinite", "isNaN", "parseFloat", "parseInt"].map(fn),
  Promise: ["all", "allSettled", "any", "race", "resolve", "reject"].map(fn),
  performance: ["now", "mark", "measure"].map(fn),
  localStorage: ["getItem", "setItem", "removeItem", "clear", "key"].map(fn),
  document: ["querySelector", "querySelectorAll", "createElement", "getElementById", "addEventListener", "removeEventListener"].map(fn),
  window: ["addEventListener", "removeEventListener", "requestAnimationFrame", "matchMedia"].map(fn),
};

/** generic members when the receiver isn't known */
const GENERIC_MEMBERS: Suggest[] = [
  "push", "pop", "shift", "unshift", "slice", "splice", "concat", "join", "sort",
  "reverse", "fill", "flat", "flatMap", "find", "findIndex", "findLast",
  "filter", "map", "forEach", "reduce", "reduceRight", "some", "every",
  "indexOf", "lastIndexOf", "includes", "at",
  "toString", "valueOf", "trim", "trimStart", "trimEnd", "split", "replace",
  "replaceAll", "match", "matchAll", "padStart", "padEnd", "startsWith",
  "endsWith", "toUpperCase", "toLowerCase", "charAt", "charCodeAt", "repeat",
  "substring", "has", "get", "set", "add", "delete", "clear", "then", "catch",
  "finally", "toFixed", "toPrecision", "keys", "values", "entries", "append",
].map(fn).concat([prop("length"), prop("size")]);

const RANK: Record<Suggest["hint"], number> = {
  kw: 0, snippet: 1, global: 2, method: 3, prop: 3, doc: 4,
};


/** identifiers the user already wrote — completes your own variables */
function docWords(code: string, exclude: string): Suggest[] {
  const seen = new Set<string>([exclude]);
  const out: Suggest[] = [];
  for (const m of code.matchAll(/[A-Za-z_$][\w$]{2,}/g)) {
    const w = m[0];
    if (!seen.has(w) && !MEMBERS[w]) {
      seen.add(w);
      out.push({ label: w, hint: "doc" });
    }
  }
  return out;
}

export function getSuggestions(
  code: string,
  caret: number,
): { items: Suggest[]; prefixStart: number } | null {
  const before = code.slice(0, caret);
  const wordMatch = before.match(/[A-Za-z_$][\w$]*$/);
  const prefix = wordMatch ? wordMatch[0] : "";
  const prefixStart = caret - prefix.length;

  const beforePrefix = before.slice(0, prefixStart);
  const receiver = beforePrefix.match(/([A-Za-z_$][\w$]*)\s*\.\s*$/);

  let pool: Suggest[];
  if (receiver) {
    const name = receiver[1];
    pool = [...(MEMBERS[name] ?? GENERIC_MEMBERS)];
    // methods already used on this receiver elsewhere in the code
    const re = new RegExp(`\\b${name.replace(/\$/g, "\\$")}\\.(\\w+)`, "g");
    const known = new Set(pool.map((p) => p.label));
    for (const m of code.matchAll(re)) {
      if (!known.has(m[1])) {
        known.add(m[1]);
        pool.push({ label: m[1], hint: "doc" });
      }
    }
  } else if (prefix.length >= 2) {
    pool = [...KEYWORDS, ...GLOBALS, ...SNIPPETS, ...docWords(code, prefix)];
  } else {
    return null;
  }

  const lower = prefix.toLowerCase();
  const items = pool
    .filter((s) => s.label !== prefix && s.label.toLowerCase().startsWith(lower))
    .sort(
      (a, b) =>
        (RANK[a.hint] - RANK[b.hint]) ||
        a.label.length - b.label.length,
    )
    .slice(0, 8);

  return items.length ? { items, prefixStart } : null;
}
