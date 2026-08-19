import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-[60vh] w-[min(780px,92vw)] flex-col items-center justify-center py-24 text-center">
      <span className="font-mono text-[clamp(4rem,14vw,7rem)] font-bold leading-none text-grad">
        404
      </span>
      <p className="mt-4 max-w-md text-[1.02rem] leading-relaxed text-dim">
        <code className="rounded bg-fill-1 px-1.5 py-0.5 font-mono text-[0.9em] text-ink">
          ReferenceError
        </code>{" "}
        — this page is not defined. Not even <code className="rounded bg-fill-1 px-1.5 py-0.5 font-mono text-[0.9em] text-ink">typeof</code> could save it.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link href="/" className="btn btn-primary">Back to home</Link>
        <Link href="/learn/core" className="btn btn-secondary">Core Track</Link>
        <Link href="/learn/engine" className="btn btn-secondary">Engine Track</Link>
      </div>
    </div>
  );
}
