import type { Metadata } from "next";
import Quiz from "@/components/Quiz";
import { ALL_QUIZZES } from "@/content";
import type { QuizSet } from "@/lib/types";

export const metadata: Metadata = { title: "Quiz Arena" };

export default function QuizPage() {
  const bank = ALL_QUIZZES as Record<string, QuizSet>;
  const total = Object.values(bank).reduce((n, q) => n + q.questions.length, 0);
  return (
    <div className="py-16">
      <div className="mx-auto mb-10 w-[min(780px,92vw)] max-w-2xl">
        <span className="kicker">Test yourself</span>
        <h1 className="mt-3 text-[clamp(2rem,4vw,2.9rem)] font-bold leading-tight tracking-[-0.02em]">Quiz Arena</h1>
        <p className="mt-4 text-[1.05rem] leading-relaxed text-dim">
          {Object.keys(bank).length} topics · {total} questions. Shuffled every round,
          every answer explained.
        </p>
      </div>
      <Quiz bank={bank} />
    </div>
  );
}
