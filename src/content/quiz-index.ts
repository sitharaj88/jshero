import type { QuizBank } from "@/lib/types";
import { CORE_QUIZZES } from "./quiz-core";
import { ENGINE_QUIZZES } from "./quiz-engine";

export const ALL_QUIZZES: QuizBank = { ...CORE_QUIZZES, ...ENGINE_QUIZZES };

export function quizForTrack(trackId: string): QuizBank {
  if (trackId === "engine") return ENGINE_QUIZZES;
  return CORE_QUIZZES;
}
