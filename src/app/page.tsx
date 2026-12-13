import Link from "next/link";
import Reveal from "@/components/Reveal";
import PersonalHome from "@/components/PersonalHome";
import { TRACKS } from "@/content";
import { highlightJS } from "@/lib/highlight";

const HERO_CODE = highlightJS(`// Welcome to the deep end
const you = { level: 'zero', goal: 'hero' };

async function levelUp(dev) {
  dev.level = 'engine-aware';
  return dev.level;
}

levelUp(you).then(console.log);`);

const FEATURES = [
  {
    title: "Runnable everywhere",
    body: "Every example runs on the page — no setup, no accounts. 170+ interactive snippets across both tracks.",
    icon: "play",
  },
  {
    title: "True zero start",
    body: "The Core Track begins at “what is a variable” and ends with you shipping real apps.",
    icon: "sprout",
  },
  {
    title: "Engine in-depth",
    body: "V8 tiers, hidden classes, the event loop, GC generations — with live benchmarks you run yourself.",
    icon: "gear",
  },
  {
    title: "Quizzes that teach",
    body: "104 questions with explanations — why the answer is right, not just right or wrong.",
    icon: "brain",
  },
  {
    title: "Learn by building",
    body: "Todo app, memory game, live search — built inside lessons with state-driven patterns.",
    icon: "blocks",
  },
  {
    title: "Progress that sticks",
    body: "Saved in your browser. Come back anytime; the roadmap remembers where you were.",
    icon: "chart",
  },
] as const;

function FeatureIcon({ name }: { name: string }) {
  const common = { width: 18, height: 18, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.7, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  switch (name) {
    case "play":
      return <svg {...common}><path d="M6 4.5l14 7.5-14 7.5z" /></svg>;
    case "sprout":
      return <svg {...common}><path d="M12 22v-8" /><path d="M12 14c0-4-3-7-8-7 0 5 3 7 8 7z" /><path d="M12 14c0-4 3-7 8-7 0 5-3 7-8 7z" /></svg>;
    case "gear":
      return <svg {...common}><circle cx="12" cy="12" r="3.2" /><path d="M12 2.8v2.4M12 18.8v2.4M4.2 4.2l1.7 1.7M18.1 18.1l1.7 1.7M2.8 12h2.4M18.8 12h2.4M4.2 19.8l1.7-1.7M18.1 5.9l1.7-1.7" /></svg>;
    case "brain":
      return <svg {...common}><path d="M9.5 3a2.5 2.5 0 0 0-2.5 2.5c-1.4.3-2.5 1.5-2.5 3 0 .8.3 1.5.8 2-.5.5-.8 1.2-.8 2 0 1.5 1.1 2.7 2.5 3A2.5 2.5 0 0 0 9.5 18c1 0 2-.6 2.5-1.5V4.5C11.5 3.6 10.5 3 9.5 3z" /><path d="M14.5 3a2.5 2.5 0 0 1 2.5 2.5c1.4.3 2.5 1.5 2.5 3 0 .8-.3 1.5-.8 2 .5.5.8 1.2.8 2 0 1.5-1.1 2.7-2.5 3a2.5 2.5 0 0 1-2.5 2.5" /></svg>;
    case "blocks":
      return <svg {...common}><rect x="3" y="3" width="7" height="7" rx="1.5" /><rect x="14" y="3" width="7" height="7" rx="1.5" /><rect x="3" y="14" width="7" height="7" rx="1.5" /><path d="M17.5 14v7M14 17.5h7" /></svg>;
    case "chart":
      return <svg {...common}><path d="M3 3v18h18" /><path d="M7 15l4-5 3 3 5-7" /></svg>;
    default:
      return null;
  }
}

export default function Home() {
  const totals = TRACKS.map((t) => ({
    ...t,
    lessons: t.modules.reduce((n, m) => n + m.lessons.length, 0),
  }));
  const allLessons = totals.reduce((n, t) => n + t.lessons, 0);

  return (
    <>
      {/* HERO */}
      <header className="relative overflow-x-clip">
        <div className="hero-grid" aria-hidden />
        <div className="relative mx-auto grid w-[min(1180px,92vw)] items-center gap-14 pb-24 pt-14 sm:pt-20 lg:grid-cols-[1.05fr_.95fr]">
          <div className="min-w-0 animate-fade-up">
            <span className="pill">
              <span className="pill-dot" aria-hidden />
              Free · Interactive · Deep
            </span>
            <h1 className="mt-6 text-[clamp(2.4rem,4.9vw,3.7rem)] font-bold leading-[1.06] tracking-[-0.035em]">
              Learn JavaScript
              <br />
              <span className="text-grad">from zero to </span>
              <span className="whitespace-nowrap">
                <span className="text-grad">engine.</span>
                <span className="ml-1.5 inline-block h-[0.9em] w-[3px] translate-y-[0.08em] animate-blink rounded-full bg-js align-baseline" aria-hidden />
              </span>
            </h1>
            <p className="mt-6 max-w-[540px] text-[1.13rem] leading-relaxed text-dim">
              Two full tracks: master every fundamental, then go where few developers
              go — inside the engine itself. Tiers, shapes, queues, collectors. All
              runnable in your browser.
            </p>
            <div className="mt-9 flex flex-wrap gap-3">
              <Link href="/learn/core/welcome" className="btn btn-primary btn-lg">
                Start the Core Track
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
              </Link>
              <Link href="/learn/engine" className="btn btn-secondary btn-lg">
                Explore the Engine Track
              </Link>
            </div>
            <dl className="stat-strip mt-12">
              {[
                ["2", "deep tracks"],
                [String(allLessons), "interactive lessons"],
                ["170+", "runnable examples"],
                ["104", "quiz questions"],
              ].map(([b, s]) => (
                <div key={s} className="stat">
                  <dt className="sr-only">{s}</dt>
                  <dd>
                    <b className="block text-[1.7rem] font-bold leading-none tracking-tight text-ink tabular-nums">{b}</b>
                    <span className="mt-1.5 block text-[0.8rem] text-faint">{s}</span>
                  </dd>
                </div>
              ))}
            </dl>
          </div>

          <Reveal delay={120} className="hero-window min-w-0">
            <div className="hero-window-glow" aria-hidden />
            <div className="relative overflow-hidden rounded-2xl border border-line-strong bg-code-bg shadow-2xl">
              <div className="code-titlebar">
                <span className="code-dot code-dot-r" />
                <span className="code-dot code-dot-y" />
                <span className="code-dot code-dot-g" />
                <span className="ml-2">hello.js</span>
                <Link href="/playground" className="ml-auto rounded-md border border-line px-2 py-0.5 text-[0.68rem] text-faint transition-colors hover:border-line-strong hover:text-ink">▶ Try it</Link>
              </div>
              <pre className="code-surface overflow-x-auto p-6 font-mono text-[0.88rem] leading-[1.8] text-code-ink">
                <code dangerouslySetInnerHTML={{ __html: HERO_CODE }} />
              </pre>
              <div className="flex items-center gap-2 border-t border-line bg-mint/[0.05] px-6 py-3 font-mono text-[0.8rem] text-mint">
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 6L9 17l-5-5" /></svg>
                engine-aware — every lesson runs like this
              </div>
            </div>
          </Reveal>
        </div>
      </header>

      {/* PERSONAL: resume + achievements */}
      <PersonalHome />

      {/* TRACKS */}
      <section className="mx-auto w-[min(1180px,92vw)] pb-24">
        <div className="mb-10 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <span className="kicker">Curriculum</span>
            <h2 className="mt-3 text-[clamp(1.6rem,3.2vw,2.3rem)] font-bold tracking-tight">Pick your depth</h2>
          </div>
          <p className="max-w-sm text-[0.95rem] leading-relaxed text-dim">
            Start with the fundamentals or jump straight into the engine. Both tracks
            stand alone; together they cover the whole language.
          </p>
        </div>
        <div className="grid gap-6 lg:grid-cols-2">
          {totals.map((t, i) => (
            <Reveal key={t.id} delay={i * 90}>
              <Link
                href={`/learn/${t.id}`}
                className="card card-hover group flex h-full flex-col p-8"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <span className="grid h-12 w-12 place-items-center rounded-xl border border-line bg-fill-1 text-2xl">{t.icon}</span>
                    <div>
                      <h3 className="text-[1.15rem] font-bold tracking-tight">{t.title}</h3>
                      <span className="font-mono text-[0.74rem] text-faint">
                        {t.modules.length} modules · {t.lessons} lessons
                      </span>
                    </div>
                  </div>
                  <span
                    className="grid h-9 w-9 place-items-center rounded-full border border-line text-dim transition-all group-hover:border-line-strong group-hover:text-ink"
                    aria-hidden
                  >
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="transition-transform group-hover:translate-x-0.5"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
                  </span>
                </div>
                <p className="mt-5 leading-relaxed text-dim">{t.subtitle}</p>
                <div className="mt-5 flex flex-wrap gap-2">
                  {t.modules.slice(0, 6).map((m) => (
                    <span key={m.id} className="chip">{m.icon} {m.title}</span>
                  ))}
                  {t.modules.length > 6 && (
                    <span className="chip text-faint">+{t.modules.length - 6} more</span>
                  )}
                </div>
              </Link>
            </Reveal>
          ))}
        </div>
      </section>

      {/* FEATURES */}
      <section className="mx-auto w-[min(1180px,92vw)] pb-24">
        <div className="mb-10 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <span className="kicker">Why this course</span>
            <h2 className="mt-3 text-[clamp(1.6rem,3.2vw,2.3rem)] font-bold tracking-tight">
              Built for humans, powered by the engine
            </h2>
          </div>
        </div>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((f, i) => (
            <Reveal key={f.title} delay={i * 60}>
              <div className="card card-hover h-full p-6">
                <span className={`feature-icon feature-icon-${i % 3}`}>
                  <FeatureIcon name={f.icon} />
                </span>
                <h3 className="mt-4 font-semibold tracking-tight">{f.title}</h3>
                <p className="mt-2 text-[0.93rem] leading-relaxed text-dim">{f.body}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto w-[min(1180px,92vw)] pb-24">
        <div className="card relative overflow-hidden p-14 text-center">
          <div
            className="pointer-events-none absolute inset-0"
            style={{ background: "radial-gradient(640px 280px at 50% -10%, color-mix(in srgb, var(--color-js) 14%, transparent), transparent 70%)" }}
          />
          <h2 className="relative text-[clamp(1.6rem,3vw,2.2rem)] font-bold tracking-tight">
            Ready to write your first line?
          </h2>
          <p className="relative mx-auto mt-3 max-w-md leading-relaxed text-dim">
            It takes ten seconds to start. No account, no setup — just you and the console.
          </p>
          <Link href="/learn/core/welcome" className="btn btn-primary relative mt-7">
            Begin Lesson 1 — Hello, World!
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
          </Link>
        </div>
      </section>
    </>
  );
}
