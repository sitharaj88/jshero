"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useProgress } from "@/lib/progress";
import {
  computeAchievements, downloadProgress, getLastVisited,
  importProgress, quizStats, type Achievement,
} from "@/lib/progress-ext";
import { flatten } from "@/content";
import { usePathname } from "next/navigation";

export default function PersonalHome() {
  const { count } = useProgress();
  const pathname = usePathname();
  const [resume, setResume] = useState<{ lessonId: string; title: string; href: string; track: string } | null>(null);
  const [achievements, setAchievements] = useState<Achievement[]>([]);
  const [importMsg, setImportMsg] = useState<string | null>(null);

  useEffect(() => {
    const t = window.setTimeout(() => {
      const last = getLastVisited();
      if (last) {
        for (const track of ["core", "engine"]) {
          const l = flatten(track).find((x) => x.id === last.lessonId);
          if (l) {
            setResume({ lessonId: l.id, title: l.title, href: `/learn/${track}/${l.id}`, track: l.trackTitle });
            break;
          }
        }
      }
      const { rounds, best } = quizStats();
      const bestPct = Math.max(0, ...best.values());
      setAchievements(computeAchievements(count, rounds, bestPct));
    }, 0);
    return () => window.clearTimeout(t);
  }, [count, pathname]);

  const earned = achievements.filter((a) => a.earned);

  const onImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    const ok = importProgress(text);
    setImportMsg(ok ? "Progress imported ✓" : "That file didn't look right ✗");
    window.setTimeout(() => setImportMsg(null), 2500);
    if (ok) window.location.reload();
  };

  if (count === 0 && earned.length === 0 && !resume) return null;

  return (
    <section className="mx-auto w-[min(1180px,92vw)] pb-16">
      <div className="grid gap-5 lg:grid-cols-[1.4fr_1fr]">
        {/* Resume + bookmarks */}
        <div className="card p-6">
          <span className="kicker">Your journey</span>
          {resume ? (
            <Link href={resume.href} className="group mt-3 flex items-center gap-4 rounded-xl border border-line bg-fill-1 p-4 transition-colors hover:border-js/40">
              <span className="grid h-11 w-11 flex-none place-items-center rounded-xl border border-js/30 bg-js/10 text-[1.1rem]">▶</span>
              <span className="min-w-0 flex-1">
                <span className="block text-[0.72rem] font-semibold uppercase tracking-wider text-faint">Continue where you left off</span>
                <span className="mt-0.5 block truncate text-[1.02rem] font-semibold text-ink group-hover:text-js">{resume.title}</span>
                <span className="block text-[0.78rem] text-faint">{resume.track} Track</span>
              </span>
              <svg className="flex-none text-faint transition-transform group-hover:translate-x-0.5" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
            </Link>
          ) : (
            <p className="mt-3 text-[0.92rem] text-dim">Start any lesson — the site will remember your place.</p>
          )}

          <div className="mt-4 flex flex-wrap items-center gap-3 border-t border-line pt-4">
            <span className="text-[0.8rem] text-dim">
              <b className="text-ink">{count}</b> lessons complete
            </span>
            <button onClick={downloadProgress} className="btn btn-ghost btn-sm">Export progress</button>
            <label className="btn btn-ghost btn-sm cursor-pointer">
              Import…
              <input type="file" accept="application/json" className="hidden" onChange={onImport} />
            </label>
            {importMsg && <span className="text-[0.78rem] text-mint">{importMsg}</span>}
          </div>
        </div>

        {/* Achievements */}
        <div className="card p-6">
          <span className="kicker">Achievements</span>
          <div className="mt-3 flex items-baseline gap-2">
            <b className="text-[1.6rem] font-bold text-ink">{earned.length}</b>
            <span className="text-[0.82rem] text-faint">of {achievements.length} unlocked</span>
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            {achievements.map((a) => (
              <span
                key={a.id}
                title={`${a.title} — ${a.desc}`}
                className={`grid h-10 w-10 place-items-center rounded-xl border text-[1.05rem] transition-all ${
                  a.earned
                    ? "border-js/35 bg-js/10"
                    : "border-line bg-fill-0 opacity-35 grayscale"
                }`}
              >
                {a.icon}
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
