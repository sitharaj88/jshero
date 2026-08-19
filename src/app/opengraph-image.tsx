import { ImageResponse } from "next/og";

export const runtime = "edge";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "Zero → Hero JavaScript";

export default function OgImage() {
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
          background: "linear-gradient(135deg, #0a0d14 0%, #10151f 60%, #0d111a 100%)",
          color: "#eceff5",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
          <div
            style={{
              width: 64, height: 64, borderRadius: 16,
              border: "2px solid rgba(245,217,10,0.4)",
              background: "rgba(245,217,10,0.12)",
              display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: 30, fontWeight: 700, color: "#f5d90a",
            }}
          >
            JS
          </div>
          <div style={{ fontSize: 26, opacity: 0.75 }}>Zero → Hero JavaScript</div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          <div style={{ fontSize: 68, fontWeight: 800, lineHeight: 1.1, maxWidth: 960 }}>
            Learn JavaScript from zero to engine.
          </div>
          <div style={{ fontSize: 28, color: "#a6afc2", maxWidth: 900 }}>
            2 deep tracks · 51 interactive lessons · 170+ runnable examples · 104 quiz questions
          </div>
        </div>

        <div style={{ display: "flex", gap: 28, fontSize: 22, color: "#6d7688" }}>
          <span style={{ color: "#f5d90a" }}>⚡ Core Track</span>
          <span style={{ color: "#61a8ff" }}>⚙️ Engine In-Depth</span>
          <span>🧠 Quiz Arena</span>
        </div>
      </div>
    ),
    size,
  );
}
