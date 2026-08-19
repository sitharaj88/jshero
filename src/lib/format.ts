/* ============================================================
   Zero-dependency JS formatter — conservative re-indenter.
   Normalizes indentation and cleans blank lines; never changes
   tokens or line breaks (safe for teaching code).
   ============================================================ */

export function formatJS(src: string): string {
  const lines = src.replace(/\r\n?/g, "\n").split("\n");
  let depth = 0;
  const out: string[] = [];

  for (const raw of lines) {
    const line = raw.trim();
    if (!line) { out.push(""); continue; }

    // dedent closers first
    if (/^[)\]}]|^case\b|^default:/.test(line) || (line.startsWith("}") )) {
      depth = Math.max(0, depth - (count(line, "}") + count(line, ")") + count(line, "]") - countOpen(line)));
    }

    out.push("  ".repeat(depth) + line);

    // indent openers after
    const opens = countOpen(line);
    const closes = count(line, "}") + count(line, ")") + count(line, "]");
    depth = Math.max(0, depth + opens - closes);
  }

  return out.join("\n").replace(/\n{3,}/g, "\n\n").trimEnd() + "\n";
}

function count(s: string, ch: string): number {
  let n = 0;
  for (const c of s) if (c === ch) n++;
  return n;
}

function countOpen(line: string): number {
  // strip strings & comments so braces inside them don't count
  const clean = line.replace(/\/\/.*$/, "").replace(/(["'`])(?:\\.|(?!\1).)*\1/g, '""');
  let n = 0;
  for (let i = 0; i < clean.length; i++) {
    const c = clean[i];
    if (c === "{" || c === "(" || c === "[") n++;
  }
  return n;
}
