"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { search } from "@/lib/search";

const KIND_LABEL: Record<string, string> = {
  page: "Page", track: "Track", lesson: "Lesson", topic: "Quiz topic",
};

export default function SearchPalette() {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const [sel, setSel] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const router = useRouter();

  const hits = useMemo(() => search(q), [q]);

  // ⌘K / Ctrl+K toggles; Esc closes
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((o) => !o);
      }
      if (e.key === "Escape") setOpen(false);
      // "/" opens when not already typing somewhere
      if (e.key === "/" && !open) {
        const t = e.target as HTMLElement;
        const typing = t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.isContentEditable;
        if (!typing) { e.preventDefault(); setOpen(true); }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  // focus input on open; reset on close (deferred to match repo convention)
  useEffect(() => {
    if (!open) {
      const t = window.setTimeout(() => { setQ(""); setSel(0); }, 0);
      return () => window.clearTimeout(t);
    }
    const t = window.setTimeout(() => inputRef.current?.focus(), 0);
    return () => window.clearTimeout(t);
  }, [open]);

  // keep selection in view
  useEffect(() => {
    listRef.current
      ?.querySelectorAll("li")[sel]
      ?.scrollIntoView({ block: "nearest" });
  }, [sel]);

  // focus trap: Tab cycles between input and footer while open
  useEffect(() => {
    if (!open) return;
    const onTab = (e: KeyboardEvent) => {
      if (e.key !== "Tab") return;
      const dialog = document.querySelector('[role="dialog"]');
      if (!dialog) return;
      const focusables = dialog.querySelectorAll<HTMLElement>("input, button, [tabindex]:not([tabindex='-1'])");
      if (!focusables.length) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    window.addEventListener("keydown", onTab);
    return () => window.removeEventListener("keydown", onTab);
  }, [open]);

  const go = (href: string) => {
    setOpen(false);
    router.push(href);
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (!hits.length) return;
    if (e.key === "ArrowDown") { e.preventDefault(); setSel((x) => (x + 1) % hits.length); }
    if (e.key === "ArrowUp") { e.preventDefault(); setSel((x) => (x - 1 + hits.length) % hits.length); }
    if (e.key === "Enter") { e.preventDefault(); const h = hits[sel]; if (h) go(h.href); }
  };

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        aria-label="Search lessons and topics"
        title="Search (⌘K)"
        className="flex h-10 items-center gap-2 rounded-lg border border-line bg-fill-1 px-3 py-2 text-[0.82rem] text-faint transition-colors hover:border-line-strong hover:text-dim md:text-[0.82rem]"
      >
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><circle cx="11" cy="11" r="7" /><path d="M20 20l-3.5-3.5" /></svg>
        <span className="hidden md:inline">Search</span>
        <kbd className="hidden rounded border border-line bg-fill-2 px-1.5 py-0.5 font-mono text-[0.66rem] md:inline">⌘K</kbd>
      </button>

      {open && (
        <div
          className="fixed inset-0 z-[100] flex items-start justify-center bg-black/55 pt-[12vh] backdrop-blur-sm"
          onClick={() => setOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label="Search"
        >
          <div
            className="w-[min(620px,92vw)] overflow-hidden rounded-2xl border border-line-strong bg-bg-2 shadow-2xl animate-fade-up"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-3 border-b border-line px-4 py-3.5">
              <svg className="flex-none text-faint" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><circle cx="11" cy="11" r="7" /><path d="M20 20l-3.5-3.5" /></svg>
              <input
                ref={inputRef}
                value={q}
                onChange={(e) => { setQ(e.target.value); setSel(0); }}
                onKeyDown={onKeyDown}
                placeholder="Search lessons, tracks, quizzes…"
                aria-label="Search query"
                className="w-full bg-transparent text-[0.95rem] text-ink outline-none placeholder:text-faint"
              />
              <kbd className="flex-none rounded border border-line bg-fill-2 px-1.5 py-0.5 font-mono text-[0.66rem] text-faint">esc</kbd>
            </div>

            <ul ref={listRef} className="max-h-[52vh] overflow-y-auto p-2" role="listbox" aria-label="Results">
              {q.trim().length >= 2 && hits.length === 0 && (
                <li className="px-4 py-8 text-center text-[0.88rem] text-faint">
                  No results for “{q}”
                </li>
              )}
              {q.trim().length < 2 && (
                <li className="px-4 py-6 text-center text-[0.82rem] text-faint">
                  Type to search 51 lessons, 20 quiz topics…
                </li>
              )}
              {hits.map((h, i) => (
                <li key={h.id}>
                  <button
                    role="option"
                    aria-selected={i === sel}
                    onMouseEnter={() => setSel(i)}
                    onClick={() => go(h.href)}
                    className={`flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-left transition-colors ${
                      i === sel ? "bg-fill-1" : ""
                    }`}
                  >
                    <span className="grid h-8 w-8 flex-none place-items-center rounded-lg border border-line bg-fill-1 text-[0.95rem]">{h.icon}</span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[0.92rem] font-semibold text-ink">{h.title}</span>
                      <span className="block truncate text-[0.76rem] text-faint">{h.subtitle}</span>
                    </span>
                    <span className="flex-none rounded-md border border-line px-1.5 py-0.5 text-[0.62rem] uppercase tracking-wider text-faint">
                      {KIND_LABEL[h.kind]}
                    </span>
                  </button>
                </li>
              ))}
            </ul>

            <div className="flex items-center gap-4 border-t border-line px-4 py-2.5 text-[0.7rem] text-faint">
              <span className="flex items-center gap-1"><kbd className="rounded border border-line px-1 font-mono">↑↓</kbd> navigate</span>
              <span className="flex items-center gap-1"><kbd className="rounded border border-line px-1 font-mono">↵</kbd> open</span>
              <span className="ml-auto hidden sm:block">also opens with <kbd className="rounded border border-line px-1 font-mono">/</kbd></span>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
