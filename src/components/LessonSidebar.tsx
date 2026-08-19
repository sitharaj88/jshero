"use client";

import Link from "next/link";
import { useProgress } from "@/lib/progress";
import type { Module, Track } from "@/lib/types";

function BackLink({ track }: { track: Track }) {
  return (
    <Link
      href={`/learn/${track.id}`}
      className="flex items-center gap-2 text-[0.78rem] font-semibold uppercase tracking-wider text-faint transition-colors hover:text-ink"
    >
      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="M19 12H5M11 18l-6-6 6-6" /></svg>
      {track.title} Track
    </Link>
  );
}

function ModuleList({
  track,
  currentLessonId,
  isDone,
}: {
  track: Track;
  currentLessonId?: string;
  isDone: (id: string) => boolean;
}) {
  return (
    <>
      {track.modules.map((mod: Module) => {
        const current = mod.lessons.some((l) => l.id === currentLessonId);
        const doneCount = mod.lessons.filter((l) => isDone(l.id)).length;
        const minutesLeft = mod.lessons
          .filter((l) => !isDone(l.id))
          .reduce((n, l) => n + l.minutes, 0);
        return (
          <div key={mod.id} className="mb-1">
            <details open={current} className="group">
              <summary className="flex cursor-pointer list-none items-center gap-2.5 rounded-lg px-2 py-2 text-[0.87rem] font-semibold text-dim transition-colors hover:bg-fill-1 hover:text-ink [&::-webkit-details-marker]:hidden">
                <span className="text-[0.95rem]">{mod.icon}</span>
                <span className="flex-1">{mod.title}</span>
                {doneCount === mod.lessons.length ? (
                  <span className="text-[0.68rem] text-mint" title="Complete">✓</span>
                ) : minutesLeft > 0 && doneCount > 0 ? (
                  <span className="font-mono text-[0.64rem] text-faint" title="~time remaining">
                    ~{minutesLeft >= 60 ? `${Math.floor(minutesLeft / 60)}h${minutesLeft % 60 ? `${minutesLeft % 60}m` : ""}` : `${minutesLeft}m`}
                  </span>
                ) : null}
                <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" className="text-faint transition-transform group-open:rotate-90"><path d="M9 6l6 6-6 6" /></svg>
              </summary>
              <ul className="mt-0.5 space-y-px border-l border-line pl-2.5 ml-[1.05rem]">
                {mod.lessons.map((l) => {
                  const done = isDone(l.id);
                  const active = l.id === currentLessonId;
                  return (
                    <li key={l.id}>
                      <Link
                        href={`/learn/${track.id}/${l.id}`}
                        aria-current={active ? "page" : undefined}
                        className={`flex items-center gap-2.5 rounded-md px-2.5 py-[0.45rem] text-[0.84rem] transition-colors ${
                          active
                            ? "bg-js/10 font-semibold text-js"
                            : "text-dim hover:bg-fill-1 hover:text-ink"
                        }`}
                      >
                        <span
                          className={`grid h-[15px] w-[15px] flex-none place-items-center rounded-full border ${
                            done
                              ? "border-mint bg-mint text-bg"
                              : "border-line-strong text-transparent"
                          }`}
                        >
                          <svg width="8" height="8" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round"><path d="M20 6L9 17l-5-5" /></svg>
                        </span>
                        <span>{l.title}</span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </details>
          </div>
        );
      })}
    </>
  );
}

export default function LessonSidebar({
  track,
  currentLessonId,
}: {
  track: Track;
  currentLessonId?: string;
}) {
  const { isDone } = useProgress();
  const list = (
    <ModuleList track={track} currentLessonId={currentLessonId} isDone={isDone} />
  );

  return (
    <>
      {/* Mobile: collapsed course index — no sticky, so it never overlays the lesson.
          A closed <details> also keeps 50+ links from pushing the content down. */}
      <details className="group rounded-xl border border-line bg-card lg:hidden">
        <summary className="flex cursor-pointer list-none items-center justify-between rounded-xl px-4 py-3 text-[0.8rem] font-semibold uppercase tracking-wider text-faint transition-colors hover:text-ink [&::-webkit-details-marker]:hidden">
          <span className="flex items-center gap-2">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 6h16M4 12h10M4 18h7" /></svg>
            Course index
          </span>
          <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" className="text-faint transition-transform group-open:rotate-90"><path d="M9 6l6 6-6 6" /></svg>
        </summary>
        <div className="max-h-[60vh] overflow-y-auto px-4 pb-4">
          <div className="mb-3 px-2 pt-1">
            <BackLink track={track} />
          </div>
          {list}
        </div>
      </details>

      {/* Desktop: sticky rail beside the lesson */}
      <aside className="sticky top-24 max-h-[calc(100vh-7.5rem)] overflow-y-auto rounded-xl border border-line bg-card p-4 hidden lg:block">
        <div className="mb-3 px-2 pt-1">
          <BackLink track={track} />
        </div>
        {list}
      </aside>
    </>
  );
}
