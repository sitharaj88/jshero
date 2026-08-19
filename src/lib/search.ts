import { TRACKS, flatten } from "@/content";
import { ALL_QUIZZES } from "@/content";

export interface SearchDoc {
  id: string;
  title: string;
  subtitle: string;
  href: string;
  icon: string;
  kind: "lesson" | "track" | "topic" | "page";
  /** lowercased haystack */
  text: string;
}

let cache: SearchDoc[] | null = null;

/** all searchable docs — built once per session */
export function searchIndex(): SearchDoc[] {
  if (cache) return cache;
  const docs: SearchDoc[] = [];

  for (const t of TRACKS) {
    docs.push({
      id: `track:${t.id}`,
      title: `${t.title} Track`,
      subtitle: t.subtitle,
      href: `/learn/${t.id}`,
      icon: t.icon,
      kind: "track",
      text: `${t.title} ${t.subtitle} track`.toLowerCase(),
    });
  }

  for (const t of TRACKS) {
    for (const l of flatten(t.id)) {
      docs.push({
        id: `lesson:${l.id}`,
        title: l.title,
        subtitle: `${l.moduleIcon} ${l.moduleTitle} · ${l.trackTitle} · ~${l.minutes} min`,
        href: `/learn/${t.id}/${l.id}`,
        icon: l.moduleIcon,
        kind: "lesson",
        // include body text so content words find lessons
        text: `${l.title} ${l.moduleTitle} ${stripHtml(l.html)}`.toLowerCase().slice(0, 6000),
      });
    }
  }

  for (const [id, set] of Object.entries(ALL_QUIZZES)) {
    docs.push({
      id: `quiz:${id}`,
      title: set.title,
      subtitle: `${set.questions.length} questions · Quiz`,
      href: `/quiz#${id}`,
      icon: set.icon,
      kind: "topic",
      text: `${set.title} quiz ${set.questions.map((q) => q.q).join(" ")}`.toLowerCase().slice(0, 3000),
    });
  }

  docs.push(
    { id: "page:playground", title: "Playground", subtitle: "Write & run JavaScript", href: "/playground", icon: "🎮", kind: "page", text: "playground scratchpad editor run console" },
    { id: "page:quiz", title: "Quiz Arena", subtitle: "All topics", href: "/quiz", icon: "🧠", kind: "page", text: "quiz arena test questions topics" },
  );

  cache = docs;
  return docs;
}

function stripHtml(html: string): string {
  return html
    .replace(/<[^>]+>/g, " ")
    .replace(/&[a-z]+;/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

const KIND_WEIGHT: Record<SearchDoc["kind"], number> = { page: 0, track: 1, lesson: 2, topic: 3 };

export interface SearchHit extends SearchDoc {
  score: number;
}

/** prefix + substring match, title matches boosted */
export function search(query: string, limit = 10): SearchHit[] {
  const q = query.trim().toLowerCase();
  if (q.length < 2) return [];
  const terms = q.split(/\s+/).slice(0, 4);

  const hits: SearchHit[] = [];
  for (const doc of searchIndex()) {
    let score = 0;
    let all = true;
    for (const term of terms) {
      const inTitle = doc.title.toLowerCase().includes(term);
      const inSub = doc.subtitle.toLowerCase().includes(term);
      const inText = doc.text.includes(term);
      if (!inTitle && !inSub && !inText) { all = false; break; }
      if (inTitle) score += term === doc.title.toLowerCase().split(" ")[0] ? 12 : 6;
      else if (inSub) score += 3;
      else score += 1;
    }
    if (all) hits.push({ ...doc, score: score - KIND_WEIGHT[doc.kind] * 0.1 });
  }

  return hits.sort((a, b) => b.score - a.score).slice(0, limit);
}
