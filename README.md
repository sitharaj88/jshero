# ⚡ Zero → Hero JavaScript

A beautiful, interactive learning site built with **Next.js 16 + Tailwind CSS 4 + React 19 + TypeScript** — two full tracks, 170+ runnable examples, and a quiz arena. Every example runs on the page.

## 🚀 Run it

```bash
cd jshero
npm install
npm run dev        # http://localhost:3000

# production
npm run build && npm start
```

## 📚 Two tracks

### ⚡ Core Track — Zero → Hero (12 modules · 36 lessons)
Getting Started → Variables & Data → Decisions → Loops → Functions → Arrays & Objects → **The DOM** → Modern ES6+ → **Async/Await** → Classes & OOP → Advanced Patterns (closures, HOFs) → **Hero Projects** (todo app with localStorage, memory game — built live in-lesson)

### ⚙️ Engine Track — JavaScript Engine In-Depth (8 modules · 15 lessons)
Go where few developers go — **inside V8 itself**:
- **Engine Architecture** — lexing → AST → Ignition bytecode → Maglev/TurboFan; JIT tiers; deoptimization (with live benchmarks where you *watch* your code get faster)
- **Memory Model** — stack vs heap, references, shallow vs deep copies
- **Execution Contexts** — the two-phase model, hoisting truth, TDZ, closures under the hood
- **The `this` Machinery** — the five binding rules, decided at the call site
- **Prototypes & Hidden Classes** — the real inheritance system, `new` internals, shapes & inline caches
- **The Event Loop** — microtasks vs macrotasks, `setTimeout(0)` truth, starvation
- **Garbage Collection** — reachability, generational collection, the four classic leaks, WeakRefs
- **Performance Engineering** — proper benchmarking, DCE pitfalls, the engine-aware optimizer's checklist

## ✨ What makes it special

- **▶ Run on every example** — 170+ sandboxed interactive snippets; async output, error routing, late timer logs all handled
- **🌗 Light/dark theme** — follows your OS, one-click toggle in the nav, saved per browser; code panes stay editor-dark in both
- **🔍 Search everything** — ⌘K (or `/`) searches lessons, tracks and quiz topics, body text included
- **✍️ Real editor** — syntax highlighting, context-aware autocomplete (keywords, members, snippets, your identifiers), line numbers, auto-close pairs, Tab indent — zero dependencies
- **🧠 Quiz Arena** — 104 questions across 20 topics, shuffled per round, every answer explained, best scores + retry-missed
- **📊 Progress that sticks** — localStorage, live progress bars, confetti 🎉, achievements, bookmarks, resume card, export/import
- **🔗 Shareable playground** — Format, Share (`?code=` links), error line highlighting with jump-to-error
- **♿ Accessible** — skip link, focus trap, `aria-live` console, reduced-motion support, A+/A++ text size, print-friendly lessons
- **🚀 SEO-ready** — sitemap, robots, OG images per lesson, JSON-LD `LearningResource` schema, PWA manifest, custom 404
- **Zero dependencies** beyond the framework — custom highlighter, runner, autocomplete, and design system

## 🗂️ Structure

```
src/
├── app/                    # routes: /, /learn/[track], /learn/[track]/[lesson], /playground, /quiz
│   ├── sitemap.ts          # 60+ URLs from the content graph
│   ├── robots.ts · manifest.ts · not-found.tsx
│   └── opengraph-image.tsx # per-page OG cards (root + per lesson)
├── components/             # Nav, SearchPalette, CodeEditor, Runnable, LessonBody, LessonSidebar,
│                           # Playground, Quiz, TrackGrid, ThemeToggle, CopyButton, PersonalHome…
├── content/
│   ├── core.ts             # Track 1 (auto-converted from legacy site)
│   ├── engine.ts           # Track 2 — authored engine-internals content
│   ├── quiz-core.ts        # Track 1 quizzes
│   └── quiz-engine.ts      # Engine quizzes
└── lib/
    ├── runner.ts           # sandboxed executor (console capture, async, error line numbers)
    ├── highlight.ts        # zero-dep syntax highlighter
    ├── autocomplete.ts     # zero-dep context-aware completions
    ├── format.ts           # zero-dep JS re-indenter
    ├── search.ts           # content search index + ranking
    ├── progress.ts         # localStorage progress + confetti
    ├── progress-ext.ts     # quiz history, bookmarks, achievements, export/import
    └── types.ts
```

## ✅ Verified

- `tsc --noEmit` clean · ESLint clean
- `next build` — 62 routes (51 lesson pages, sitemap, robots, manifest, OG images)
- All pages 200 in production mode; custom 404 on bad routes
- Headless-Chrome E2E: ⌘K search palette (finds "event loop", Enter navigates), copy buttons on code windows, bookmark + last-visited persistence, ←/→ lesson navigation, heading anchors, resume + achievements on home, quiz best-score chips, playground line numbers, Format (verified nested indentation), Share links round-trip via `?code=`, runtime-error line marking, text-size cycling, no horizontal overflow at 390px on all key pages
