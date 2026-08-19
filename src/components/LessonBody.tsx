"use client";

import { useEffect, useMemo, useRef, type ReactNode } from "react";
import { createRoot, type Root } from "react-dom/client";
import Runnable from "./Runnable";
import CopyButton from "./CopyButton";

/**
 * Renders trusted lesson HTML (authored in our content files) and
 * hydrates <!--RUN:n--> / <!--ERUN:n--> placeholders into interactive
 * <Runnable> components.
 */
export default function LessonBody({
  html,
  runnables,
}: {
  html: string;
  runnables: string[];
}) {
  // add heading ids (TOC anchors) + data-raw on pre>code (copy source)
  const prepared = useMemo(() => withHeadingIds(html), [html]);

  const parts = useMemo(() => {
    const out: ReactNode[] = [];
    const re = /<!--(?:E)?RUN:(\d+)-->/g;
    let last = 0;
    let m: RegExpExecArray | null;
    let key = 0;

    while ((m = re.exec(prepared))) {
      if (m.index > last) {
        out.push(
          <span
            key={key++}
            dangerouslySetInnerHTML={{ __html: prepared.slice(last, m.index) }}
          />,
        );
      }
      const code = runnables[Number(m[1])];
      if (code) out.push(<Runnable key={key++} code={code} />);
      last = re.lastIndex;
    }
    if (last < prepared.length) {
      out.push(
        <span key={key++} dangerouslySetInnerHTML={{ __html: prepared.slice(last) }} />,
      );
    }
    return out;
  }, [prepared, runnables]);

  const ref = useRef<HTMLDivElement>(null);

  // decorate plain <pre> blocks with copy buttons (Runnable windows have their own)
  useEffect(() => {
    const scope = ref.current;
    if (!scope) return;
    const mounts: Root[] = [];
    scope.querySelectorAll("pre").forEach((pre) => {
      if (pre.closest(".code-window")) return; // runnables/quiz already covered
      const host = document.createElement("span");
      host.className = "absolute right-3 top-3 z-10";
      pre.classList.add("group/pre", "relative");
      pre.appendChild(host);
      const root = createRoot(host);
      root.render(
        <span className="inline-block opacity-0 transition-opacity group-hover/pre:opacity-100 focus-within:opacity-100">
          <CopyButton text={pre.textContent ?? ""} />
        </span>,
      );
      mounts.push(root);
    });
    return () => mounts.forEach((r) => r.unmount());
  }, [prepared]);

  return <div ref={ref} className="lesson-prose">{parts}</div>;
}

/** slugify a heading; ensure uniqueness across the lesson */
function withHeadingIds(html: string): string {
  const used = new Set<string>();
  return html.replace(/<h([23])>([\s\S]*?)<\/h\1>/g, (_m, level: string, inner: string) => {
    const text = inner.replace(/<[^>]+>/g, "").trim();
    const base = text
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, "")
      .trim()
      .replace(/\s+/g, "-")
      .slice(0, 48) || "section";
    let slug = base;
    let n = 2;
    while (used.has(slug)) slug = `${base}-${n++}`;
    used.add(slug);
    return `<h${level} id="${slug}">${inner}</h${level}>`;
  });
}
