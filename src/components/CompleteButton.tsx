"use client";

import { useProgress, confetti } from "@/lib/progress";

export default function CompleteButton({ lessonId }: { lessonId: string }) {
  const { isDone, mark } = useProgress();
  const done = isDone(lessonId);

  return (
    <button
      onClick={() => {
        mark(lessonId, !done);
        if (!done) confetti(50);
      }}
      aria-pressed={done}
      className={`btn btn-sm font-semibold ${
        done
          ? "border-mint/50 bg-mint/15 text-mint"
          : "border-mint/30 bg-mint/[0.07] text-mint hover:bg-mint/15"
      }`}
    >
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="M20 6L9 17l-5-5" /></svg>
      {done ? "Completed" : "Mark as complete"}
    </button>
  );
}
