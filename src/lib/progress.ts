"use client";

/* ============================================================
   Progress tracking — localStorage + subscription
   ============================================================ */

import { useEffect, useState, useCallback } from "react";

const KEY = "jshero_progress_v2";
type ProgressMap = Record<string, number>; // lessonId -> timestamp

function read(): ProgressMap {
  if (typeof window === "undefined") return {};
  try {
    return JSON.parse(localStorage.getItem(KEY) || "{}");
  } catch {
    return {};
  }
}

const listeners = new Set<() => void>();
function notify() {
  listeners.forEach((l) => l());
}

export function useProgress() {
  const [map, setMap] = useState<ProgressMap>({});

  useEffect(() => {
    // read localStorage lazily after mount (SSR-safe) without sync setState
    const onChange = () => setMap(read());
    const initial = read();
    // defer to avoid the sync-setState-in-effect lint (cascading renders)
    const t = window.setTimeout(() => setMap(initial), 0);
    listeners.add(onChange);
    return () => {
      window.clearTimeout(t);
      listeners.delete(onChange);
    };
  }, []);

  const isDone = useCallback((id: string) => !!map[id], [map]);
  const mark = useCallback((id: string, done = true) => {
    const p = read();
    if (done) p[id] = Date.now();
    else delete p[id];
    try {
      localStorage.setItem(KEY, JSON.stringify(p));
    } catch { /* quota exceeded / private mode — keep in-memory value */ }
    notify();
  }, []);
  const count = Object.keys(map).length;

  return { isDone, mark, count, map };
}

/** percent helpers (pure — work on any module list) */
import type { Module } from "./types";

export function modulePercent(mod: Module, done: (id: string) => boolean): number {
  if (!mod.lessons.length) return 0;
  const d = mod.lessons.filter((l) => done(l.id)).length;
  return Math.round((d / mod.lessons.length) * 100);
}

export function trackPercent(mods: Module[], done: (id: string) => boolean): number {
  const all = mods.flatMap((m) => m.lessons);
  if (!all.length) return 0;
  return Math.round((all.filter((l) => done(l.id)).length / all.length) * 100);
}

/** fire confetti 🎉 */
export function confetti(n = 90) {
  if (typeof document === "undefined") return;
  const colors = ["#f7df1e", "#4da6ff", "#b380ff", "#3ddc97", "#ff6ec7", "#ffb727"];
  for (let i = 0; i < n; i++) {
    const c = document.createElement("div");
    c.className = "confetti-piece";
    c.style.left = Math.random() * 100 + "vw";
    c.style.background = colors[(Math.random() * colors.length) | 0];
    c.style.animationDuration = 2.2 + Math.random() * 1.6 + "s";
    c.style.animationDelay = Math.random() * 0.5 + "s";
    c.style.borderRadius = Math.random() > 0.5 ? "50%" : "2px";
    document.body.appendChild(c);
    setTimeout(() => c.remove(), 4200);
  }
}
