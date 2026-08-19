"use client";

/* ============================================================
   Extended progress — quiz history, bookmarks, achievements,
   last-visited, export/import. Same localStorage + listener
   pattern as useProgress.
   ============================================================ */

import { useEffect, useState, useCallback } from "react";
import { modulePercent, trackPercent } from "./progress";
import { TRACKS } from "@/content";
import type { Module } from "./types";

const K = {
  quiz: "jshero_quiz_history_v1",
  bookmarks: "jshero_bookmarks_v1",
  last: "jshero_last_visited_v1",
  seen: "jshero_achievements_seen_v1",
} as const;

function read<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function write(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch { /* private mode */ }
}

/* ---------------- quiz history ---------------- */

export interface QuizResult {
  topic: string;
  score: number;
  total: number;
  at: number;
}

export function recordQuiz(topic: string, score: number, total: number) {
  const h = read<QuizResult[]>(K.quiz, []);
  h.push({ topic, score, total, at: Date.now() });
  write(K.quiz, h.slice(-200));
}

export function quizStats() {
  const h = read<QuizResult[]>(K.quiz, []);
  const best = new Map<string, number>();
  for (const r of h) {
    const pct = total0(r.total) ? Math.round((r.score / r.total) * 100) : 0;
    best.set(r.topic, Math.max(best.get(r.topic) ?? 0, pct));
  }
  return { rounds: h.length, best, history: h };
}

const total0 = (n: number) => n > 0;

/* ---------------- bookmarks ---------------- */

export function toggleBookmark(lessonId: string) {
  const b = read<string[]>(K.bookmarks, []);
  const next = b.includes(lessonId) ? b.filter((x) => x !== lessonId) : [...b, lessonId];
  write(K.bookmarks, next);
  return next;
}

export function getBookmarks(): string[] {
  return read<string[]>(K.bookmarks, []);
}

/* ---------------- last visited ---------------- */

export function markVisited(lessonId: string) {
  write(K.last, { lessonId, at: Date.now() });
}

export function getLastVisited(): { lessonId: string; at: number } | null {
  return read<{ lessonId: string; at: number } | null>(K.last, null);
}

/* ---------------- achievements ---------------- */

export interface Achievement {
  id: string;
  icon: string;
  title: string;
  desc: string;
  earned: boolean;
}

export function computeAchievements(doneCount: number, quizRounds: number, quizBestPct: number): Achievement[] {
  const A: Omit<Achievement, "earned">[] & { threshold: (ctx: { done: number; rounds: number; best: number }) => boolean }[] = [] as never;
  void A;
  const defs: Array<Omit<Achievement, "earned"> & { when: (c: { done: number; rounds: number; best: number }) => boolean }> = [
    { id: "first-step", icon: "🌱", title: "First Step", desc: "Complete your first lesson", when: (c) => c.done >= 1 },
    { id: "getting-going", icon: "🚶", title: "Getting Going", desc: "Complete 5 lessons", when: (c) => c.done >= 5 },
    { id: "committed", icon: "🏃", title: "Committed", desc: "Complete 15 lessons", when: (c) => c.done >= 15 },
    { id: "quiz-starter", icon: "🧠", title: "Quiz Starter", desc: "Finish a quiz round", when: (c) => c.rounds >= 1 },
    { id: "quiz-sharp", icon: "🎯", title: "Quiz Sharp", desc: "Score 80%+ on any topic", when: (c) => c.best >= 80 },
    { id: "perfect-round", icon: "💯", title: "Perfect Round", desc: "Score 100% on any topic", when: (c) => c.best >= 100 },
    { id: "half-way", icon: "⛰️", title: "Half Way", desc: "Complete half of all lessons", when: (c) => c.done >= 26 },
    { id: "engine-curious", icon: "⚙️", title: "Engine Curious", desc: "Complete 5 Engine Track lessons", when: () => engineDone() >= 5 },
    { id: "hero", icon: "🏆", title: "Hero", desc: "Complete every lesson in both tracks", when: (c) => c.done >= 51 },
  ];
  return defs.map((d) => ({
    id: d.id, icon: d.icon, title: d.title, desc: d.desc,
    earned: d.when({ done: doneCount, rounds: quizRounds, best: quizBestPct }),
  }));
}

function engineDone(): number {
  const done = read<Record<string, number>>("jshero_progress_v2", {});
  const engine = TRACKS.find((t) => t.id === "engine");
  if (!engine) return 0;
  return engine.modules
    .flatMap((m) => m.lessons)
    .filter((l) => done[l.id]).length;
}

/** returns ids of achievements newly earned since last call */
export function popNewAchievements(current: Achievement[]): string[] {
  const seen = read<string[]>(K.seen, []);
  const fresh = current.filter((a) => a.earned && !seen.includes(a.id)).map((a) => a.id);
  if (fresh.length) {
    write(K.seen, [...seen, ...fresh]);
  }
  return fresh;
}

/* ---------------- export / import ---------------- */

export function exportProgress(): string {
  const dump: Record<string, unknown> = {};
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (key && key.startsWith("jshero_")) {
      try { dump[key] = JSON.parse(localStorage.getItem(key) || "null"); } catch { /* skip */ }
    }
  }
  return JSON.stringify(dump, null, 2);
}

export function importProgress(json: string): boolean {
  try {
    const data = JSON.parse(json) as Record<string, unknown>;
    if (typeof data !== "object" || data === null) return false;
    let n = 0;
    for (const [key, value] of Object.entries(data)) {
      if (key.startsWith("jshero_")) {
        write(key, value);
        n++;
      }
    }
    return n > 0;
  } catch {
    return false;
  }
}

export function downloadProgress() {
  const blob = new Blob([exportProgress()], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `jshero-progress-${new Date().toISOString().slice(0, 10)}.json`;
  a.click();
  URL.revokeObjectURL(url);
}

/* ---------------- hooks ---------------- */

const listeners = new Set<() => void>();
function notify() { listeners.forEach((l) => l()); }

/** re-render on any jshero_* storage change (also other tabs) */
export function useExtendedProgress() {
  const [, setTick] = useState(0);

  useEffect(() => {
    const onChange = () => setTick((t) => t + 1);
    const onStorage = (e: StorageEvent) => {
      if (e.key?.startsWith("jshero_")) onChange();
    };
    listeners.add(onChange);
    window.addEventListener("storage", onStorage);
    return () => {
      listeners.delete(onChange);
      window.removeEventListener("storage", onStorage);
    };
  }, []);

  const refresh = useCallback(() => notify(), []);

  return { refresh };
}

export { modulePercent, trackPercent };
export type { Module };
