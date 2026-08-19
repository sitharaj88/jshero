"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { useProgress } from "@/lib/progress";
import { TRACKS } from "@/content";
import ThemeToggle from "./ThemeToggle";
import SearchPalette from "./SearchPalette";

/** A− / A+ text size control — persists in localStorage, sets html[data-textsize]. */
function TextSizeToggle() {
  const [size, setSize] = useState<"base" | "lg" | "xl">("base");

  useEffect(() => {
    const t = window.setTimeout(() => {
      const saved = (localStorage.getItem("jshero-textsize") as "base" | "lg" | "xl") || "base";
      setSize(saved);
      document.documentElement.setAttribute("data-textsize", saved);
    }, 0);
    return () => window.clearTimeout(t);
  }, []);

  const cycle = () => {
    const order: Array<"base" | "lg" | "xl"> = ["base", "lg", "xl"];
    const next = order[(order.indexOf(size) + 1) % order.length];
    setSize(next);
    document.documentElement.setAttribute("data-textsize", next);
    try { localStorage.setItem("jshero-textsize", next); } catch { /* private */ }
  };

  return (
    <button
      onClick={cycle}
      aria-label={`Text size: ${size === "base" ? "normal" : size === "lg" ? "large" : "extra large"}. Click to change.`}
      title={`Text size: ${size}`}
      className="hidden h-10 min-w-10 items-center justify-center rounded-lg border border-line-strong px-2 font-semibold text-dim transition-colors hover:text-ink sm:grid"
    >
      <span className="font-mono text-[0.7rem]">
        {size === "base" ? "A" : size === "lg" ? "A+" : "A++"}
      </span>
    </button>
  );
}

const LINKS = [
  { href: "/learn/core", label: "Core Track" },
  { href: "/learn/engine", label: "Engine Track" },
  { href: "/playground", label: "Playground" },
  { href: "/quiz", label: "Quiz" },
];

function ProgressRing({ pct }: { pct: number }) {
  const r = 9;
  const c = 2 * Math.PI * r;
  return (
    <span
      className="relative grid h-6 w-6 place-items-center"
      title={`Course progress — ${pct}%`}
      role="progressbar"
      aria-valuenow={pct}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label="Course progress"
    >
      <svg className="absolute -rotate-90" viewBox="0 0 24 24" width="24" height="24">
        <circle cx="12" cy="12" r={r} fill="none" stroke="var(--color-fill-2)" strokeWidth="3" />
        <circle
          cx="12" cy="12" r={r} fill="none"
          stroke="var(--color-js)" strokeWidth="3" strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c - (c * pct) / 100}
          className="transition-all duration-500"
        />
      </svg>
    </span>
  );
}

export default function Nav() {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const { count } = useProgress();
  const total = TRACKS.reduce(
    (n, t) => n + t.modules.reduce((m, mod) => m + mod.lessons.length, 0),
    0,
  );
  const pct = total ? Math.round((count / total) * 100) : 0;

  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-line bg-bg/80 backdrop-blur-xl">
      <nav className="mx-auto flex h-16 w-[min(1180px,92vw)] items-center gap-7">
        <Link href="/" className="group flex items-center gap-2.5 text-[1rem] font-bold tracking-tight">
          <span className="grid h-[34px] w-[34px] place-items-center rounded-[10px] border border-line bg-js/10 font-mono text-[0.82rem] font-bold text-js transition-colors group-hover:bg-js group-hover:text-[#161302]">
            JS
          </span>
          <span className="hidden sm:inline">Zero → Hero</span>
        </Link>

        <ul
          className={`${open ? "flex" : "hidden"} fixed left-0 right-0 top-16 z-40 flex-col gap-1 border-b border-line bg-bg/97 p-4 backdrop-blur-xl md:static md:flex md:flex-row md:items-center md:gap-1 md:border-0 md:bg-transparent md:p-0 md:backdrop-blur-none`}
        >
          {LINKS.map((l) => {
            const active = path === l.href || path.startsWith(`${l.href}/`);
            return (
              <li key={l.href}>
                <Link
                  href={l.href}
                  onClick={() => setOpen(false)}
                  className={`block rounded-lg px-3.5 py-2 text-[0.92rem] font-medium transition-colors ${
                    active
                      ? "bg-fill-2 text-ink"
                      : "text-dim hover:bg-fill-1 hover:text-ink"
                  }`}
                >
                  {l.label}
                </Link>
              </li>
            );
          })}
        </ul>

        <div className="ml-auto flex items-center gap-3">
          <SearchPalette />
          <TextSizeToggle />

          <Link
            href="/quiz"
            className="hidden items-center gap-2 rounded-full border border-line bg-fill-1 py-1.5 pl-3 pr-3.5 text-[0.82rem] font-semibold text-dim transition-colors hover:border-line-strong hover:text-ink md:flex"
            title={`${count} of ${total} lessons complete`}
          >
            <ProgressRing pct={pct} />
            <span className="font-mono">{pct}%</span>
          </Link>

          <ThemeToggle />

          <button
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            onClick={() => setOpen(!open)}
            className="grid h-10 w-10 place-items-center rounded-lg border border-line-strong text-dim transition-colors hover:text-ink md:hidden"
          >
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
              {open ? (
                <>
                  <path d="M3 3l10 10" />
                  <path d="M13 3L3 13" />
                </>
              ) : (
                <>
                  <path d="M2 4h12" />
                  <path d="M2 8h12" />
                  <path d="M2 12h12" />
                </>
              )}
            </svg>
          </button>
        </div>
      </nav>
    </header>
  );
}
