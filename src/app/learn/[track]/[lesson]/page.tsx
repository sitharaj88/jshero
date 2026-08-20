import { notFound } from "next/navigation";
import type { Metadata } from "next";
import LessonSidebar from "@/components/LessonSidebar";
import LessonBody from "@/components/LessonBody";
import CompleteButton from "@/components/CompleteButton";
import LessonMeta from "@/components/LessonMeta";
import Reveal from "@/components/Reveal";
import Link from "next/link";
import { flatten, findLesson, getTrack, CORE_RUNNABLES, ENGINE_RUNNABLES } from "@/content";
import { hydrateDiagrams } from "@/lib/diagrams";

const BASE = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

/** JSON-LD Course schema for rich search results */
function LessonSchema({
  trackId,
  lesson,
  index,
  total,
}: {
  trackId: string;
  lesson: { id: string; title: string; minutes: number; moduleTitle: string; html: string };
  index: number;
  total: number;
}) {
  const excerpt = lesson.html
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 220);
  const json = {
    "@context": "https://schema.org",
    "@type": "LearningResource",
    name: lesson.title,
    description: excerpt || `Lesson ${index + 1} of ${total} — interactive JavaScript lesson with runnable examples.`,
    url: `${BASE}/learn/${trackId}/${lesson.id}`,
    educationalLevel: trackId === "engine" ? "advanced" : "beginner",
    timeRequired: `PT${lesson.minutes}M`,
    isPartOf: {
      "@type": "Course",
      name: trackId === "engine" ? "JavaScript Engine In-Depth" : "Zero → Hero JavaScript",
      url: `${BASE}/learn/${trackId}`,
    },
    inLanguage: "en",
    learningResourceType: "Lesson",
    isAccessibleForFree: true,
    interactionStatistic: {
      "@type": "InteractionCounter",
      interactionType: "https://schema.org/CompleteAction",
      userInteractionCount: 0,
    },
  };
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(json).replace(/</g, "\\u003c"),
      }}
    />
  );
}

export function generateStaticParams() {
  const out: { track: string; lesson: string }[] = [];
  for (const t of ["core", "engine"]) {
    for (const l of flatten(t)) out.push({ track: t, lesson: l.id });
  }
  return out;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ track: string; lesson: string }>;
}): Promise<Metadata> {
  const { track, lesson } = await params;
  const found = findLesson(track, lesson);
  return { title: found.lesson ? found.lesson.title : "Lesson" };
}

function ArrowIcon({ dir }: { dir: "left" | "right" }) {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={dir === "left" ? "" : "transition-transform group-hover:translate-x-0.5"}
    >
      {dir === "left" ? <path d="M19 12H5M11 18l-6-6 6-6" /> : <path d="M5 12h14M13 6l6 6-6 6" />}
    </svg>
  );
}

export default async function LessonPage({
  params,
}: {
  params: Promise<{ track: string; lesson: string }>;
}) {
  const { track: trackId, lesson: lessonId } = await params;
  const track = getTrack(trackId);
  if (!track) notFound();

  const { lesson, prev, next, index, total } = findLesson(trackId, lessonId);
  if (!lesson) notFound();

  const runnables = trackId === "core" ? CORE_RUNNABLES : ENGINE_RUNNABLES;

  return (
    <div className="mx-auto grid w-[min(1180px,92vw)] items-start gap-8 py-10 lg:grid-cols-[300px_1fr]">
      <LessonSidebar track={track} currentLessonId={lesson.id} />

      <main className="min-w-0">
        <nav aria-label="Breadcrumb" className="mb-5 flex flex-wrap items-center gap-2 text-[0.8rem] text-faint">
          <Link href="/" className="transition-colors hover:text-ink">Home</Link>
          <span aria-hidden>/</span>
          <Link href={`/learn/${trackId}`} className="transition-colors hover:text-ink">{track.title}</Link>
          <span aria-hidden>/</span>
          <span className="text-dim">{lesson.moduleTitle}</span>
        </nav>

        <Reveal>
          <article className="lesson-article rounded-2xl border border-line bg-card px-6 py-10 sm:px-11">
            <div className="mb-6 flex flex-wrap items-center gap-x-4 gap-y-2 font-mono text-[0.76rem] text-faint">
              <span className="flex items-center gap-1.5">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></svg>
                ~{lesson.minutes} min
              </span>
              <span className="text-line-strong">|</span>
              <span>{lesson.moduleIcon} {lesson.moduleTitle}</span>
              <span className="text-line-strong">|</span>
              <span>Lesson {index + 1} of {total}</span>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="min-w-0 flex-1 text-[clamp(1.7rem,3vw,2.3rem)] font-bold leading-tight tracking-[-0.02em]">{lesson.title}</h1>
              <LessonMeta
                lessonId={lesson.id}
                prevHref={prev ? `/learn/${trackId}/${prev.id}` : null}
                nextHref={next ? `/learn/${trackId}/${next.id}` : null}
              />
            </div>
            <div className="divider mt-6 mb-2" />
            <LessonBody html={hydrateDiagrams(lesson.html)} runnables={runnables} />
          </article>
          <LessonSchema trackId={trackId} lesson={lesson} index={index} total={total} />
        </Reveal>

        <div className="mt-6 flex flex-wrap items-center gap-3">
          <CompleteButton lessonId={lesson.id} />
          <Link href="/playground" className="btn btn-ghost btn-sm">
            Practice in the Playground
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M7 17L17 7M9 7h8v8" /></svg>
          </Link>
        </div>

        <div className="mt-8 grid gap-3.5 sm:grid-cols-2">
          {prev ? (
            <Link href={`/learn/${trackId}/${prev.id}`} className="card card-hover group p-5">
              <span className="flex items-center gap-1.5 text-[0.72rem] font-semibold uppercase tracking-[0.12em] text-faint">
                <ArrowIcon dir="left" /> Previous
              </span>
              <div className="mt-1.5 font-semibold tracking-tight">{prev.title}</div>
            </Link>
          ) : (
            <span className="hidden sm:block" />
          )}
          {next ? (
            <Link href={`/learn/${trackId}/${next.id}`} className="card card-hover group p-5 text-right">
              <span className="flex items-center justify-end gap-1.5 text-[0.72rem] font-semibold uppercase tracking-[0.12em] text-faint">
                Next <ArrowIcon dir="right" />
              </span>
              <div className="mt-1.5 font-semibold tracking-tight">{next.title}</div>
            </Link>
          ) : (
            <Link href="/quiz" className="card card-hover group border-mint/30 bg-mint/[0.05] p-5 text-right hover:border-mint/50">
              <span className="flex items-center justify-end gap-1.5 text-[0.72rem] font-semibold uppercase tracking-[0.12em] text-mint">
                Finish <ArrowIcon dir="right" />
              </span>
              <div className="mt-1.5 font-semibold tracking-tight text-mint">Take the Quiz</div>
            </Link>
          )}
        </div>
      </main>
    </div>
  );
}
