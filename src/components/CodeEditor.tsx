"use client";

import {
  useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode,
} from "react";
import { highlightJS } from "@/lib/highlight";
import { getSuggestions, type Suggest } from "@/lib/autocomplete";

const HINT_STYLE: Record<Suggest["hint"], string> = {
  kw: "text-[#c792ea]",
  global: "text-[#82aaff]",
  method: "text-[#82aaff]",
  prop: "text-[#f78c6c]",
  snippet: "text-[#c3e88d]",
  doc: "text-[#d6deeb]",
};

const HINT_TAG: Record<Suggest["hint"], string> = {
  kw: "kw",
  global: "obj",
  method: "fn",
  prop: "prop",
  snippet: "snip",
  doc: "you",
};

/** highlight each line; wrap the error line in a marker */
function withLineDecor(code: string, errLine: number | null): string {
  const lines = code.split("\n");
  return lines
    .map((line, i) => {
      const hl = highlightJS(line);
      return errLine === i + 1
        ? `<span class="err-line" data-line="${i + 1}">${hl || " "}</span>`
        : hl;
    })
    .join("\n");
}

function applySuggest(
  code: string,
  caret: number,
  s: Suggest,
  prefixStart: number,
): { code: string; caret: number } {
  const insert = s.insert ?? s.label;
  const next = code.slice(0, prefixStart) + insert + code.slice(caret);
  return { code: next, caret: prefixStart + insert.length - (s.back ?? 0) };
}

export default function CodeEditor({
  value,
  onChange,
  onRun,
  ariaLabel = "Code editor",
  minHeightClass = "min-h-[420px]",
  errorLine,
  children,
}: {
  value: string;
  onChange: (v: string) => void;
  onRun?: () => void;
  ariaLabel?: string;
  minHeightClass?: string;
  errorLine?: number | null;
  children?: ReactNode;
}) {
  const taRef = useRef<HTMLTextAreaElement>(null);
  const preRef = useRef<HTMLPreElement>(null);
  const boxRef = useRef<HTMLDivElement>(null);

  const [caret, setCaret] = useState(0);
  const [sel, setSel] = useState(0);
  const [focus, setFocus] = useState(false);

  const html = useMemo(() => withLineDecor(value, errorLine ?? null), [value, errorLine]);

  const lineCount = useMemo(() => value.split("\n").length, [value]);

  // keep the highlight layer scrolled with the textarea
  useEffect(() => {
    const ta = taRef.current, pre = preRef.current;
    if (!ta || !pre) return;
    const sync = () => { pre.scrollTop = ta.scrollTop; pre.scrollLeft = ta.scrollLeft; };
    ta.addEventListener("scroll", sync);
    return () => ta.removeEventListener("scroll", sync);
  }, []);

  // pure suggestion computation — no state needed
  const suggestions = useMemo(
    () => (focus ? getSuggestions(value, caret) : null),
    [value, caret, focus],
  );

  // position the popup under the caret (DOM measurement only)
  const posRef = useRef<{ top: number; left: number }>({ top: 0, left: 0 });
  const [pos, setPos] = useState<{ top: number; left: number } | null>(null);
  useLayoutEffect(() => {
    if (!suggestions) return;
    const ta = taRef.current;
    if (!ta) return;

    const cs = getComputedStyle(ta);
    const mirror = document.createElement("div");
    Object.assign(mirror.style, {
      position: "absolute", visibility: "hidden", width: ta.clientWidth + "px",
      font: cs.font, lineHeight: cs.lineHeight, letterSpacing: cs.letterSpacing,
      padding: cs.padding, boxSizing: cs.boxSizing, whiteSpace: "pre-wrap",
      wordBreak: cs.wordBreak, wrap: "soft", tabSize: cs.tabSize,
    });
    const marker = document.createElement("span");
    marker.textContent = "|";
    mirror.append(document.createTextNode(value.slice(0, caret)), marker);
    document.body.appendChild(mirror);
    const caretTop = marker.offsetTop - ta.scrollTop;
    const caretLeft = marker.offsetLeft - ta.scrollLeft;
    mirror.remove();

    const next = {
      top: 20 + Math.min(caretTop + 18, ta.clientHeight - 8),
      left: Math.min(caretLeft, ta.clientWidth - 220),
    };
    posRef.current = next;
    const t = window.setTimeout(() => setPos(next), 0);
    return () => window.clearTimeout(t);
  }, [suggestions, value, caret]);

  const ac = suggestions && pos ? { ...suggestions, ...pos } : null;

  // dismiss on Escape / typing — reset whenever the caret context changes
  const [dismissedAt, setDismissedAt] = useState(-1);
  const visible = ac && caret !== dismissedAt ? ac : null;

  const closeAc = () => { setCaret((c) => c); setDismissedAt(caret); };

  const commit = (i: number) => {
    if (!ac) return;
    const s = ac.items[i] ?? ac.items[0];
    const { code: next, caret: nc } = applySuggest(value, caret, s, ac.prefixStart);
    onChange(next);
    requestAnimationFrame(() => {
      taRef.current?.focus();
      taRef.current?.setSelectionRange(nc, nc);
      setCaret(nc);
    });
    closeAc();
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    const ta = e.currentTarget;

    if (visible) {
      const n = visible.items.length;
      if (e.key === "ArrowDown") { e.preventDefault(); setSel((s) => (s + 1) % n); return; }
      if (e.key === "ArrowUp") { e.preventDefault(); setSel((s) => (s - 1 + n) % n); return; }
      if (e.key === "Enter" || e.key === "Tab") { e.preventDefault(); commit(sel); return; }
      if (e.key === "Escape") { e.preventDefault(); closeAc(); return; }
    }

    if (e.key === "Tab") {
      e.preventDefault();
      if (e.shiftKey) {
        // outdent: remove up to 2 leading spaces
        const before = value.slice(0, ta.selectionStart);
        const m = before.match(/ {1,2}$/);
        if (m) {
          const cut = ta.selectionStart - m[0].length;
          const next = value.slice(0, cut) + value.slice(ta.selectionStart);
          onChange(next);
          requestAnimationFrame(() => ta.setSelectionRange(cut, cut));
        }
      } else {
        ta.setRangeText("  ", ta.selectionStart, ta.selectionEnd, "end");
        onChange(ta.value);
      }
      setCaret(ta.selectionStart);
      return;
    }

    // auto-close pairs
    const pairs: Record<string, string> = { "(": ")", "[": "]", "{": "}", "'": "'", '"': '"', "`": "`" };
    if (pairs[e.key] && ta.selectionStart === ta.selectionEnd) {
      e.preventDefault();
      const close = pairs[e.key];
      ta.setRangeText(e.key + close, ta.selectionStart, ta.selectionEnd, "end");
      ta.setSelectionRange(ta.selectionStart - 1, ta.selectionStart - 1);
      onChange(ta.value);
      setCaret(ta.selectionStart);
      return;
    }
    // wrap selection in pair
    if (pairs[e.key] && ta.selectionStart !== ta.selectionEnd) {
      e.preventDefault();
      const { selectionStart: a, selectionEnd: b } = ta;
      const next = value.slice(0, a) + e.key + value.slice(a, b) + pairs[e.key] + value.slice(b);
      onChange(next);
      requestAnimationFrame(() => ta.setSelectionRange(a + 1, b + 1));
      return;
    }
    // type-over a closing char
    const closers = [")", "]", "}", "'", '"', "`"];
    if (closers.includes(e.key) && ta.selectionStart === ta.selectionEnd && value[ta.selectionStart] === e.key) {
      e.preventDefault();
      ta.setSelectionRange(ta.selectionStart + 1, ta.selectionStart + 1);
      setCaret(ta.selectionStart);
      return;
    }

    if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
      e.preventDefault();
      onRun?.();
    }
  };

  const onScrollSync = () => {
    const pre = preRef.current, ta = taRef.current;
    if (pre && ta) { pre.scrollTop = ta.scrollTop; pre.scrollLeft = ta.scrollLeft; }
  };

  return (
    <div ref={boxRef} className={`relative flex flex-col ${minHeightClass}`}>
      {/* highlighted layer (behind) — one row per line, aligned with line numbers */}
      <div aria-hidden className="pointer-events-none absolute inset-0 flex">
        {/* gutter */}
        <div className="pre-scroll-gutter flex-none select-none overflow-hidden border-r border-line/50 py-5 pl-3 pr-2 text-right font-mono text-[0.78rem] leading-[1.7] text-faint/50">
          {Array.from({ length: lineCount }, (_, i) => (
            <div key={i} className={errorLine === i + 1 ? "text-rose" : undefined}>{i + 1}</div>
          ))}
        </div>
        {/* code */}
        <pre
          ref={preRef}
          className="editor-area flex-1 overflow-hidden whitespace-pre-wrap p-5 text-code-ink"
          dangerouslySetInnerHTML={{ __html: html }}
        />
      </div>
      {/* input layer (transparent text) */}
      <textarea
        ref={taRef}
        value={value}
        onChange={(e) => { onChange(e.target.value); setCaret(e.target.selectionStart); closeAc(); }}
        onKeyDown={onKeyDown}
        onKeyUp={(e) => setCaret(e.currentTarget.selectionStart)}
        onClick={(e) => setCaret(e.currentTarget.selectionStart)}
        onSelect={(e) => setCaret((e.target as HTMLTextAreaElement).selectionStart)}
        onScroll={onScrollSync}
        onFocus={() => setFocus(true)}
        onBlur={() => setTimeout(() => setFocus(false), 120)}
        spellCheck={false}
        autoCapitalize="off"
        autoCorrect="off"
        autoComplete="off"
        aria-label={ariaLabel}
        className="editor-area relative z-10 flex-1 resize-none overflow-auto bg-transparent p-5 text-transparent caret-js outline-none"
      />

      {visible && (
        <div
          className="absolute z-30 w-56 overflow-hidden rounded-lg border border-line-strong bg-code-bg shadow-2xl"
          style={{ top: visible.top, left: visible.left }}
          role="listbox"
          aria-label="Suggestions"
        >
          {visible.items.map((s, i) => (
            <button
              key={s.label + i}
              role="option"
              aria-selected={i === sel}
              onMouseDown={(e) => { e.preventDefault(); commit(i); }}
              onMouseEnter={() => setSel(i)}
              className={`flex w-full items-center justify-between gap-3 px-3 py-1.5 text-left font-mono text-[0.78rem] ${
                i === sel ? "bg-fill-1 text-ink" : "text-dim"
              }`}
            >
              <span className={HINT_STYLE[s.hint]}>{s.insert ?? s.label}</span>
              <span className="text-[0.62rem] uppercase tracking-wider text-faint">{HINT_TAG[s.hint]}</span>
            </button>
          ))}
        </div>
      )}

      {children}
    </div>
  );
}
