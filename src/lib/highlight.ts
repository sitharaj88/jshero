/* ============================================================
   Tiny zero-dependency syntax highlighter.
   Stashes strings & comments in ONE combined pass first, so a
   "//" inside a string (e.g. "https://…") can never be treated
   as a comment — and later regexes can't corrupt the stash (or
   the HTML we emit).
   ============================================================ */

const KW = /\b(const|let|var|function|return|if|else|for|while|do|switch|case|break|continue|new|class|extends|super|this|typeof|instanceof|in|of|try|catch|finally|throw|async|await|static|get|set|delete|void|yield|default|null|undefined|true|false|NaN)\b/g;

/** strings (template, single, double) and comments (line, block), leftmost-first */
const STRING_OR_COMMENT = /`(?:[^`\\]|\\[\s\S])*`|'(?:[^'\\\n]|\\[\s\S])*'|"(?:[^"\\\n]|\\[\s\S])*"|\/\/[^\n]*|\/\*[\s\S]*?\*\//g;

export function highlightJS(code: string): string {
  let out = code
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");

  const stash: string[] = [];
  const keep = (cls: string, s: string) => {
    stash.push(`<span class="${cls}">${s}</span>`);
    return String.fromCharCode(0xe000 + stash.length - 1);
  };

  out = out.replace(STRING_OR_COMMENT, (m) => {
    const startsComment = m.startsWith("//") || m.startsWith("/*");
    return keep(startsComment ? "tk-cm" : "tk-str", m);
  });

  out = out.replace(KW, '<span class="tk-kw">$1</span>');
  out = out.replace(/\b(\d+(?:\.\d+)?)\b/g, '<span class="tk-num">$1</span>');
  out = out.replace(
    /\b([A-Za-z_$][\w$]*)(\s*\()/g,
    '<span class="tk-fn">$1</span>$2',
  );

  return out.replace(/[\ue000-\uf8ff]/g, (ch) => stash[ch.charCodeAt(0) - 0xe000] ?? ch);
}

/** highlight and return as React-safe HTML string */
export function highlightToHtml(code: string): string {
  return highlightJS(code);
}
