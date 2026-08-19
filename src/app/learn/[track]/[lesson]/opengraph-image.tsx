import { ImageResponse } from "next/og";

export const runtime = "edge";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OgImage({ params }: { params: Promise<{ track: string; lesson: string }> }) {
  const { track: trackId, lesson: lessonId } = await params;
  const { findLesson } = await import("@/content");
  const { lesson, index, total } = findLesson(trackId, lessonId);

  const title = lesson?.title ?? "Lesson";
  const moduleTitle = lesson?.moduleTitle ?? "";
  const accent = trackId === "engine" ? "#61a8ff" : "#f5d90a";

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 72,
          background: trackId === "engine"
            ? "linear-gradient(135deg, #0a0d14 0%, #0d1626 60%, #0a0f18 100%)"
            : "linear-gradient(135deg, #0a0d14 0%, #15130a 60%, #0d111a 100%)",
          color: "#eceff5",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 16, fontSize: 24, opacity: 0.8 }}>
          <span style={{ color: accent, fontWeight: 700 }}>
            {trackId === "engine" ? "⚙️ Engine In-Depth" : "⚡ Core Track"}
          </span>
          <span>·</span>
          <span>{moduleTitle}</span>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          <div style={{ fontSize: 60, fontWeight: 800, lineHeight: 1.15, maxWidth: 980 }}>
            {title.length > 70 ? title.slice(0, 68) + "…" : title}
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 14, fontSize: 24, color: "#a6afc2" }}>
            <span style={{ color: accent }}>Lesson {index + 1} of {total}</span>
            {lesson?.minutes ? <span>· ~{lesson.minutes} min</span> : null}
            <span>· runs in your browser</span>
          </div>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <div
            style={{
              width: 44, height: 44, borderRadius: 12,
              border: "2px solid rgba(245,217,10,0.4)",
              background: "rgba(245,217,10,0.12)",
              display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: 20, fontWeight: 700, color: "#f5d90a",
            }}
          >
            JS
          </div>
          <span style={{ fontSize: 22, opacity: 0.75 }}>Zero → Hero JavaScript</span>
        </div>
      </div>
    ),
    size,
  );
}
