"use client";

import Link from "next/link";
import Reveal from "@/components/Reveal";
import { useProgress, modulePercent } from "@/lib/progress";
import type { Track } from "@/lib/types";

export default function TrackGrid({ track }: { track: Track }) {
  const { isDone } = useProgress();

  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {track.modules.map((mod, i) => {
        const pct = modulePercent(mod, isDone);
        const doneCount = mod.lessons.filter((l) => isDone(l.id)).length;
        return (
          <Reveal key={mod.id} delay={i * 50}>
            <Link
              href={`/learn/${track.id}/${mod.lessons[0].id}`}
              className="card card-hover group flex h-full flex-col p-6"
            >
              <div className="flex items-start justify-between">
                <span className="grid h-11 w-11 place-items-center rounded-xl border border-line bg-fill-1 text-xl">
                  {mod.icon}
                </span>
                {pct === 100 ? (
                  <span className="flex items-center gap-1.5 rounded-full border border-mint/25 bg-mint/10 px-2.5 py-1 text-[0.7rem] font-semibold text-mint">
                    <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M20 6L9 17l-5-5" /></svg>
                    Complete
                  </span>
                ) : (
                  <span className="font-mono text-[0.72rem] font-semibold tracking-wider text-faint">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                )}
              </div>
              <h3 className="mt-4 text-[1.05rem] font-semibold tracking-tight">{mod.title}</h3>
              <p className="mt-1.5 flex-1 text-[0.9rem] leading-relaxed text-dim">{mod.desc}</p>
              <div className="mt-4 flex flex-wrap gap-1.5">
                {mod.tags.map((t) => (
                  <span key={t} className="chip font-mono text-[0.7rem]">{t}</span>
                ))}
              </div>
              <div className="mt-5 h-1 overflow-hidden rounded-full bg-fill-2">
                <div
                  className="h-full rounded-full transition-all duration-700"
                  style={{ width: `${pct}%`, background: track.color }}
                />
              </div>
              <div className="mt-2.5 flex items-center justify-between text-[0.78rem] text-faint">
                <span>{doneCount}/{mod.lessons.length} lessons</span>
                <span className="inline-flex items-center gap-1 font-semibold text-faint transition-colors group-hover:text-ink">
                  Open
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" className="transition-transform group-hover:translate-x-0.5"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
                </span>
              </div>
            </Link>
          </Reveal>
        );
      })}
    </div>
  );
}
