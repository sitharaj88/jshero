import type { Track } from "@/lib/types";
import { CORE_MODULES, CORE_RUNNABLES } from "./core";
import { ENGINE_MODULES, ENGINE_RUNNABLES } from "./engine";

export { CORE_RUNNABLES, ENGINE_RUNNABLES };
export { ALL_QUIZZES } from "./quiz-index";

export const TRACKS: Track[] = [
  {
    id: "core",
    title: "Core JavaScript",
    subtitle: "Zero → Hero. Every fundamental, fully interactive.",
    icon: "⚡",
    color: "#f7df1e",
    modules: CORE_MODULES,
  },
  {
    id: "engine",
    title: "Engine In-Depth",
    subtitle: "V8 internals: memory, tiers, prototypes, the event loop, GC.",
    icon: "⚙️",
    color: "#4da6ff",
    modules: ENGINE_MODULES,
  },
];

export function getTrack(id: string | undefined) {
  return TRACKS.find((t) => t.id === id);
}

/** flattened lesson list with module/track context */
export interface FlatLesson {
  id: string;
  title: string;
  minutes: number;
  html: string;
  moduleId: string;
  moduleTitle: string;
  moduleIcon: string;
  trackId: string;
  trackTitle: string;
  runnables: string[];
}

const RUNNABLES: Record<string, string[]> = {
  core: CORE_RUNNABLES,
  engine: ENGINE_RUNNABLES,
};

export function flatten(trackId: string): FlatLesson[] {
  const track = getTrack(trackId);
  if (!track) return [];
  const pool = RUNNABLES[trackId] ?? [];
  return track.modules.flatMap((m) =>
    m.lessons.map((l) => ({
      ...l,
      moduleId: m.id,
      moduleTitle: m.title,
      moduleIcon: m.icon,
      trackId: track.id,
      trackTitle: track.title,
      runnables: pool,
    })),
  );
}

export function findLesson(trackId: string, lessonId: string) {
  const flat = flatten(trackId);
  const i = flat.findIndex((l) => l.id === lessonId);
  return { lesson: flat[i], prev: flat[i - 1], next: flat[i + 1], index: i, total: flat.length };
}
