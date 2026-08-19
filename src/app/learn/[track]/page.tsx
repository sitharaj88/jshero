import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import TrackGrid from "@/components/TrackGrid";
import { getTrack } from "@/content";

export function generateStaticParams() {
  return [{ track: "core" }, { track: "engine" }];
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ track: string }>;
}): Promise<Metadata> {
  const { track: id } = await params;
  const t = getTrack(id);
  return { title: t ? `${t.title} Track` : "Track" };
}

export default async function TrackPage({
  params,
}: {
  params: Promise<{ track: string }>;
}) {
  const { track: id } = await params;
  const track = getTrack(id);
  if (!track) notFound();

  const first = track.modules[0].lessons[0];
  const totalLessons = track.modules.reduce((n, m) => n + m.lessons.length, 0);
  const totalMinutes = track.modules.reduce(
    (n, m) => n + m.lessons.reduce((x, l) => x + l.minutes, 0),
    0,
  );

  return (
    <div className="mx-auto w-[min(1180px,92vw)] py-16">
      <div className="max-w-2xl">
        <span className="kicker" style={{ color: track.color }}>
          {track.icon} Track · {track.modules.length} modules · {totalLessons} lessons · ~{Math.round(totalMinutes / 60)}h
        </span>
        <h1 className="mt-4 text-[clamp(2.1rem,4.5vw,3.1rem)] font-bold leading-[1.1] tracking-[-0.02em]">
          {track.title}
        </h1>
        <p className="mt-4 text-[1.08rem] leading-relaxed text-dim">{track.subtitle}</p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link href={`/learn/${track.id}/${first.id}`} className="btn btn-primary max-w-full">
            <span className="min-w-0 flex-1 text-left sm:text-inherit">Start with “{first.title}”</span>
            <svg className="flex-none" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
          </Link>
          <Link href="/quiz" className="btn btn-secondary">Test yourself</Link>
        </div>
      </div>

      <div className="mt-14">
        <TrackGrid track={track} />
      </div>
    </div>
  );
}
