"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { markVisited, toggleBookmark, getBookmarks } from "@/lib/progress-ext";

/** Keyboard nav (←/→), bookmark star, and last-visited tracking for a lesson. */
export default function LessonMeta({
  lessonId,
  prevHref,
  nextHref,
}: {
  lessonId: string;
  prevHref: string | null;
  nextHref: string | null;
}) {
  const router = useRouter();
  const [bookmarked, setBookmarked] = useState(false);

  // track visit + load bookmark state
  useEffect(() => {
    const t = window.setTimeout(() => {
      markVisited(lessonId);
      setBookmarked(getBookmarks().includes(lessonId));
    }, 0);
    return () => window.clearTimeout(t);
  }, [lessonId]);

  // ← → keyboard navigation (skip when typing)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.isContentEditable) return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === "ArrowLeft" && prevHref) router.push(prevHref);
      if (e.key === "ArrowRight" && nextHref) router.push(nextHref);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [prevHref, nextHref, router]);

  const onBookmark = () => {
    setBookmarked(toggleBookmark(lessonId).includes(lessonId));
  };

  return (
    <button
      onClick={onBookmark}
      aria-pressed={bookmarked}
      aria-label={bookmarked ? "Remove bookmark" : "Bookmark this lesson"}
      title={bookmarked ? "Remove bookmark" : "Bookmark this lesson"}
      className={`grid h-9 w-9 place-items-center rounded-lg border transition-colors ${
        bookmarked
          ? "border-js/40 bg-js/10 text-js"
          : "border-line-strong text-dim hover:text-ink"
      }`}
    >
      <svg width="15" height="15" viewBox="0 0 24 24" fill={bookmarked ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
        <path d="M6 3.5h12a1 1 0 0 1 1 1V21l-7-4.2L5 21V4.5a1 1 0 0 1 1-1z" />
      </svg>
    </button>
  );
}
