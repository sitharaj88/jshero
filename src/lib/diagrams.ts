/* ============================================================
   Diagram slots → asset hydration (server-side).
   Lesson HTML may contain token divs:
     <div class="diagram" data-diagram="engine-pipeline" data-alt="…">
       <p class="dg-cap">caption…</p>
     </div>
   hydrateDiagrams() replaces each token with dark + light <img>
   variants from /public/diagrams/. CSS (globals.css) shows exactly
   one variant per theme. Runs on the server, so no diagram markup
   ships inside the client content bundle.
   ============================================================ */

/** intrinsic size per diagram (prevents layout shift) */
const DIAGRAMS: Record<string, { w: number; h: number }> = {
  "engine-pipeline": { w: 800, h: 250 },
  "engine-hosts": { w: 800, h: 400 },
};

const escapeAttr = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");

export function hydrateDiagrams(html: string): string {
  return html.replace(
    /<div class="diagram" data-diagram="([\w-]+)"(?: data-alt="([^"]*)")?>/g,
    (match, name: string, alt?: string) => {
      const size = DIAGRAMS[name];
      if (!size) return match; // unknown diagram → leave token visible
      const { w, h } = size;
      const a = alt ? escapeAttr(alt) : "";
      return (
        `<div class="diagram">` +
        `<img class="diagram-img diagram-art--dark" src="/diagrams/${name}.dark.svg" alt="${a}" width="${w}" height="${h}" decoding="async">` +
        `<img class="diagram-img diagram-art--light" src="/diagrams/${name}.light.svg" alt="" aria-hidden="true" width="${w}" height="${h}" fetchpriority="low">`
      );
    },
  );
}
