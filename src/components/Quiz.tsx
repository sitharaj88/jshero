"use client";

import { useEffect, useState } from "react";
import { confetti } from "@/lib/progress";
import CopyButton from "./CopyButton";
import { recordQuiz, quizStats } from "@/lib/progress-ext";
import type { QuizSet } from "@/lib/types";

interface Shuffled {
  q: string;
  code?: string;
  opts: string[];
  a: number;
  explain: string;
}

function shuffleSet(set: QuizSet): Shuffled[] {
  return set.questions
    .map((q) => ({ q, sort: Math.random() }))
    .sort((a, b) => a.sort - b.sort)
    .map(({ q }) => {
      const correct = q.opts[q.a];
      const opts = q.opts
        .map((o) => ({ o, sort: Math.random() }))
        .sort((a, b) => a.sort - b.sort)
        .map(({ o }) => o);
      return { ...q, opts, a: opts.indexOf(correct) };
    });
}

export default function Quiz({
  bank,
  onExit,
}: {
  bank: Record<string, QuizSet>;
  onExit?: () => void;
}) {
  const topics = Object.entries(bank);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [order, setOrder] = useState<Shuffled[]>([]);
  const [idx, setIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [finished, setFinished] = useState(false);
  const [missed, setMissed] = useState<Shuffled[]>([]);
  const [retryMode, setRetryMode] = useState(false);
  const [bestScores, setBestScores] = useState<Map<string, number>>(new Map());
  const [tick, setTick] = useState(0);

  // refresh best scores on mount + after each recorded round
  useEffect(() => {
    const t = window.setTimeout(() => setBestScores(quizStats().best), 0);
    return () => window.clearTimeout(t);
  }, [tick]);

  const q = order[idx];

  const start = (id: string) => {
    setActiveId(id);
    setOrder(shuffleSet(bank[id]));
    setIdx(0);
    setScore(0);
    setPicked(null);
    setFinished(false);
    setMissed([]);
    setRetryMode(false);
  };

  const startRetryMissed = () => {
    if (!missed.length) return;
    setOrder(missed.map((m) => ({ ...m })));
    setIdx(0);
    setScore(0);
    setPicked(null);
    setFinished(false);
    setRetryMode(true);
  };

  const answer = (i: number) => {
    if (picked !== null) return;
    setPicked(i);
    if (i === q.a) setScore((s) => s + 1);
    else setMissed((m) => [...m, q]);
  };

  const next = () => {
    if (idx < order.length - 1) {
      setIdx(idx + 1);
      setPicked(null);
    } else {
      setFinished(true);
      if (!retryMode && activeId) {
        recordQuiz(activeId, score, order.length);
        setTick((t) => t + 1);
      }
      if ((score + 0) / order.length >= 0.8) confetti(100);
    }
  };

  if (!activeId) {
    return (
      <div className="mx-auto grid w-[min(900px,92vw)] gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {topics.map(([id, set]) => {
          const best = bestScores.get(id);
          return (
          <button
            key={id}
            id={id}
            onClick={() => start(id)}
            className="card card-hover group p-6 text-left"
          >
            <div className="flex items-start justify-between">
              <span className="grid h-10 w-10 place-items-center rounded-lg border border-line bg-fill-1 text-lg">
                {set.icon}
              </span>
              {best !== undefined && (
                <span
                  className={`rounded-full border px-2.5 py-1 text-[0.68rem] font-semibold ${
                    best >= 80
                      ? "border-mint/30 bg-mint/10 text-mint"
                      : best >= 50
                        ? "border-js/30 bg-js/10 text-js"
                        : "border-rose/30 bg-rose/10 text-rose"
                  }`}
                  title="Your best score on this topic"
                >
                  best {best}%
                </span>
              )}
            </div>
            <h3 className="mt-4 font-semibold tracking-tight">{set.title}</h3>
            <div className="mt-2 flex items-center justify-between text-[0.78rem]">
              <span className="font-mono text-faint">{set.questions.length} questions</span>
              <span className="inline-flex items-center gap-1 font-semibold text-dim transition-colors group-hover:text-js">
                Start
                <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" className="transition-transform group-hover:translate-x-0.5"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
              </span>
            </div>
          </button>
          );
        })}
      </div>
    );
  }

  if (finished) {
    const pct = Math.round((score / order.length) * 100);
    const grade = pct === 100 ? "Perfect score" : pct >= 80 ? "Excellent" : pct >= 60 ? "Solid effort" : "Keep practicing";
    return (
      <div className="card mx-auto w-[min(780px,92vw)] animate-fade-up p-10 text-center">
        <h2 className="text-xl font-bold tracking-tight">{bank[activeId].title}</h2>
        <p className="mt-1 text-[0.9rem] text-dim">Round complete</p>
        <div
          className="relative mx-auto mt-8 grid h-[140px] w-[140px] place-items-center rounded-full"
          style={{ background: `conic-gradient(var(--color-js) ${pct}%, var(--color-fill-1) 0)` }}
          role="img"
          aria-label={`Score ${pct} percent`}
        >
          <div className="absolute inset-[10px] rounded-full bg-bg-2" />
          <b className="relative font-mono text-[1.9rem] tracking-tight">{pct}%</b>
        </div>
        <p className="mt-6 font-mono text-[0.95rem] text-dim">{score} / {order.length} correct · {grade}</p>
        <p className="mx-auto mt-2 max-w-md text-[0.92rem] leading-relaxed text-dim">
          {pct >= 80
            ? "One more round for perfection?"
            : "Review the module, then retry — repetition is learning."}
        </p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <button onClick={() => start(activeId)} className="btn btn-primary btn-sm">Try again</button>
          {missed.length > 0 && (
            <button onClick={startRetryMissed} className="btn btn-secondary btn-sm">
              Retry {missed.length} missed
            </button>
          )}
          <button onClick={() => setActiveId(null)} className="btn btn-secondary btn-sm">All topics</button>
        </div>
        {!retryMode && bestScores.get(activeId) !== undefined && (
          <p className="mt-4 font-mono text-[0.75rem] text-faint">
            best on this topic: {Math.max(bestScores.get(activeId)!, pct)}%
          </p>
        )}
      </div>
    );
  }

  return (
    <div className="card mx-auto w-[min(780px,92vw)] p-8">
      <div className="flex items-center justify-between font-mono text-[0.8rem] text-faint">
        <span><b className="text-js">{idx + 1}</b> / {order.length}</span>
        <span>score {score}</span>
      </div>
      <div className="mt-2.5 mb-7 h-1 overflow-hidden rounded-full bg-fill-2">
        <div
          className="h-full rounded-full bg-js transition-all duration-500"
          style={{ width: `${(idx / order.length) * 100}%` }}
        />
      </div>

      <div className="mb-5 text-[1.12rem] font-semibold leading-snug">{q.q}</div>
      {q.code && (
        <pre className="relative mb-5 overflow-x-auto rounded-xl border border-line bg-[var(--color-code-bg)] p-4 font-mono text-[0.84rem] leading-[1.65] text-[var(--color-code-ink)]">
          {q.code}
          <span className="absolute right-3 top-3">
            <CopyButton text={q.code ?? ""} />
          </span>
        </pre>
      )}

      <div className="grid gap-2.5" role="group" aria-label="Answer options">
        {q.opts.map((opt, i) => {
          const isRight = i === q.a;
          const isPicked = i === picked;
          const revealed = picked !== null;
          return (
            <button
              key={i}
              disabled={revealed}
              onClick={() => answer(i)}
              className={`flex items-center gap-3.5 rounded-xl border px-4 py-3 text-left font-medium transition-all ${
                revealed && isRight
                  ? "border-mint/50 bg-mint/10 text-mint"
                  : revealed && isPicked
                    ? "border-rose/50 bg-rose/[0.08] text-rose"
                    : "border-line bg-fill-0 text-dim hover:border-line-strong hover:bg-fill-1 hover:text-ink"
              } ${revealed ? "cursor-default" : ""}`}
            >
              <span className={`grid h-[28px] w-[28px] flex-none place-items-center rounded-md border font-mono text-[0.75rem] font-semibold ${
                revealed && isRight ? "border-mint/60 bg-mint/20"
                  : revealed && isPicked ? "border-rose/60 bg-rose/15"
                  : "border-line bg-fill-1"
              }`}>
                {"ABCD"[i]}
              </span>
              <span>{opt}</span>
            </button>
          );
        })}
      </div>

      {picked !== null && (
        <div className="callout callout-note mt-5 animate-fade-up">
          <span className={`ico font-mono font-bold ${picked === q.a ? "text-mint" : "text-rose"}`}>
            {picked === q.a ? "✓" : "✗"}
          </span>
          <div>
            <strong>{picked === q.a ? "Correct" : "Not quite"}</strong>
            {q.explain}
          </div>
        </div>
      )}

      <div className="mt-7 flex items-center justify-between">
        <button onClick={() => (onExit ? onExit() : setActiveId(null))} className="btn btn-ghost btn-sm">All topics</button>
        <button
          onClick={next}
          disabled={picked === null}
          className={`btn btn-primary btn-sm transition-opacity ${picked === null ? "invisible" : ""}`}
        >
          {idx === order.length - 1 ? "See results" : "Next question"}
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
        </button>
      </div>
    </div>
  );
}
