"use client";

import { useEffect } from "react";
import { createRoot, type Root } from "react-dom/client";
import CopyButton from "./CopyButton";

const roots = new WeakMap<Element, Root>();

/**
 * Adds a floating copy button to every plain <pre> in a lesson body
 * (Runnable code windows have their own in the titlebar).
 */
export default function PreCopyButtons({ scopeRef }: { scopeRef: React.RefObject<HTMLElement | null> }) {
  useEffect(() => {
    const scope = scopeRef.current;
    if (!scope) return;

    const mounts: { host: HTMLElement; root: Root }[] = [];
    scope.querySelectorAll("pre:not(.has-copy)").forEach((pre) => {
      pre.classList.add("has-copy");
      const host = document.createElement("span");
      host.className = "pre-copy absolute right-3 top-3 z-10 opacity-0 transition-opacity focus-within:opacity-100 group-hover/pre:opacity-100";
      pre.classList.add("relative", "group/pre");
      pre.appendChild(host);
      const root = createRoot(host);
      root.render(<CopyButton text={pre.textContent ?? ""} />);
      roots.set(host, root);
      mounts.push({ host, root });
    });

    return () => {
      mounts.forEach(({ host, root }) => {
        root.unmount();
        host.remove();
      });
    };
  }, [scopeRef]);

  return null;
}
