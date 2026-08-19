import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Zero → Hero JavaScript",
    short_name: "Zero→Hero JS",
    description:
      "Two interactive tracks: Core JavaScript from zero to hero, and Engine In-Depth — V8 internals, memory, the event loop, GC. Every example runs on the page.",
    start_url: "/",
    display: "standalone",
    background_color: "#0a0d14",
    theme_color: "#0a0d14",
    icons: [
      { src: "/favicon.ico", sizes: "any", type: "image/x-icon" },
    ],
  };
}
