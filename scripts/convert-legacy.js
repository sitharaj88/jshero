/* eslint-disable @typescript-eslint/no-require-imports */
/**
 * One-time converter: legacy js/data.js + js/data2.js → src/content/core.ts
 * - extracts runnable <div class="runnable" data-code="..."> into RUNNABLE[]
 * - replaces them with {{RUN:idx}} placeholders
 * - fixes the double-quote escaping bug at the root (no HTML attr quoting)
 */
const fs = require("fs");
const path = require("path");

const root = path.resolve(__dirname, "../..");
const legacy = [
  fs.readFileSync(path.join(root, "js/data.js"), "utf8"),
  fs.readFileSync(path.join(root, "js/data2.js"), "utf8"),
].join("\n");

const { ALL_MODULES } = new Function(
  "window",
  legacy + "\n;return {ALL_MODULES};",
)({});

const runnables = [];

function convertContent(html) {
  return html.replace(
    /<div class="runnable" data-code="([\s\S]*?)"><\/div>/g,
    (_m, code) => {
      const decoded = code
        .replace(/&quot;/g, '"')
        .replace(/&lt;/g, "<")
        .replace(/&gt;/g, ">")
        .replace(/&amp;/g, "&")
        .replace(/&#39;/g, "'");
      runnables.push(decoded);
      return `<!--RUN:${runnables.length - 1}-->`;
    },
  );
}

const modules = ALL_MODULES.map((m) => ({
  id: m.id,
  title: m.title,
  icon: m.icon,
  desc: m.desc,
  tags: m.tags,
  lessons: m.lessons.map((l) => ({
    id: l.id,
    title: l.title,
    minutes: l.minutes,
    html: convertContent(l.content),
  })),
}));

const ts = `/* ============================================================
   AUTO-GENERATED from legacy content — Track 1: Core JavaScript
   (36 lessons, 141 runnable examples)
   ============================================================ */
import type { Module } from "@/lib/types";

export const CORE_RUNNABLES: string[] = ${JSON.stringify(runnables, null, 2)};

export const CORE_MODULES: Module[] = ${JSON.stringify(modules, null, 2)};
`;

fs.mkdirSync(path.join(__dirname, "../content"), { recursive: true });
fs.writeFileSync(path.join(__dirname, "../content/core.ts"), ts);
console.log(
  "converted:",
  modules.length,
  "modules,",
  modules.reduce((n, m) => n + m.lessons.length, 0),
  "lessons,",
  runnables.length,
  "runnables",
);
