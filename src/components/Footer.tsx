import Link from "next/link";

export default function Footer() {
  return (
    <footer className="mt-20 border-t border-line">
      <div className="mx-auto flex w-[min(1180px,92vw)] flex-col gap-8 py-12 sm:flex-row sm:items-start sm:justify-between">
        <div className="max-w-sm">
          <div className="flex items-center gap-2.5">
            <span className="grid h-8 w-8 place-items-center rounded-lg border border-line bg-js/10 font-mono text-[0.8rem] font-bold text-js">
              JS
            </span>
            <span className="font-bold tracking-tight">Zero → Hero JavaScript</span>
          </div>
          <p className="mt-3 text-[0.9rem] leading-relaxed text-dim">
            Two interactive tracks — every fundamental, then inside the engine itself.
            Progress is saved locally in your browser.
          </p>
        </div>

        <nav className="grid grid-cols-2 gap-x-14 gap-y-2 text-[0.9rem] sm:grid-cols-2">
          <div className="flex flex-col gap-2">
            <span className="kicker mb-1">Learn</span>
            <Link href="/learn/core" className="text-dim transition-colors hover:text-ink">Core Track</Link>
            <Link href="/learn/engine" className="text-dim transition-colors hover:text-ink">Engine Track</Link>
            <Link href="/playground" className="text-dim transition-colors hover:text-ink">Playground</Link>
          </div>
          <div className="flex flex-col gap-2">
            <span className="kicker mb-1">Practice</span>
            <Link href="/quiz" className="text-dim transition-colors hover:text-ink">Quiz Arena</Link>
            <Link href="/learn/core/welcome" className="text-dim transition-colors hover:text-ink">Start from zero</Link>
          </div>
        </nav>
      </div>
      <div className="border-t border-line">
        <div className="mx-auto flex w-[min(1180px,92vw)] flex-col gap-2 py-5 text-[0.8rem] text-faint sm:flex-row sm:items-center sm:justify-between">
          <span>Built with Next.js · React · Tailwind CSS — zero runtime dependencies.</span>
          <span className="font-mono">console.log(&apos;happy hacking&apos;)</span>
        </div>
      </div>
    </footer>
  );
}
