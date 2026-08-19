/* ============================================================
   Course content types
   ============================================================ */

export type TrackId = "core" | "engine";

export interface Lesson {
  id: string;
  title: string;
  minutes: number;
  /** HTML string, produced from TS template literals — trusted content */
  html: string;
}

export interface Module {
  id: string;
  title: string;
  icon: string;
  desc: string;
  tags: string[];
  lessons: Lesson[];
}

export interface Track {
  id: TrackId;
  title: string;
  subtitle: string;
  icon: string;
  color: string;
  modules: Module[];
}

/* ---------- quizzes ---------- */

export interface QuizQuestion {
  q: string;
  code?: string;
  opts: string[];
  a: number;
  explain: string;
}

export interface QuizSet {
  title: string;
  icon: string;
  questions: QuizQuestion[];
}

export type QuizBank = Record<string, QuizSet>;
