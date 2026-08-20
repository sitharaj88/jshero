/* ============================================================
   Sandboxed code runner — captures console, handles async,
   late timer output, and unhandled rejections.
   ============================================================ */

export interface RunResult {
  lines: string[];
  error: boolean;
  /** 1-based user-code line that threw, when determinable */
  line?: number;
}

/**
 * V8 reports line numbers relative to the generated Function wrapper.
 * Probe once to learn how many wrapper lines precede body line 1,
 * so user code line N is reported as N + offset.
 */
function wrapperOffset(): number {
  try {
    const probe = new Function("throw new Error('probe')");
    probe();
  } catch (e) {
    const m = (e as Error).stack?.match(/<anonymous>:(\d+):/);
    if (m) return Math.max(0, Number(m[1]) - 1);
  }
  return 2; // typical V8 fallback
}

/** extract the user-code line from an error stack, or null */
export function errorLineFromStack(stack: string | undefined, offset: number, codeLines: number): number | undefined {
  if (!stack) return undefined;
  const m = [...stack.matchAll(/<anonymous>:(\d+):/g)];
  if (!m.length) return undefined;
  const line = Number(m[0][1]) - offset;
  return line >= 1 && line <= codeLines ? line : undefined;
}

export function createRunner() {
  let lastOutput: ((r: RunResult) => void) | null = null;

  const onUnhandled = (e: PromiseRejectionEvent) => {
    const msg = e.reason instanceof Error ? e.reason.message : String(e.reason);
    lastOutput?.({ lines: ["❌ " + msg], error: true });
    e.preventDefault?.();
  };
  if (typeof window !== "undefined") {
    window.addEventListener("unhandledrejection", onUnhandled);
  }

  function fmt(v: unknown): string {
    if (typeof v === "string") return v;
    if (typeof v === "function") return "[Function " + (v.name || "anonymous") + "]";
    if (v instanceof Error) return v.stack || v.message;
    if (v === undefined) return "undefined";
    if (v === null) return "null";
    try {
      return JSON.stringify(v, (_k, val) =>
        typeof val === "function" ? "[Function]" : val, 2);
    } catch {
      return String(v);
    }
  }

  function run(code: string, onUpdate: (r: RunResult) => void): () => void {
    const lines: string[] = [];
    let error = false;
    let errLine: number | undefined;
    const offset = wrapperOffset();
    const codeLines = code.split("\n").length;

    const push = (...args: unknown[]) => lines.push(args.map(fmt).join(" "));
    const sandboxConsole = {
      log: push,
      info: push,
      warn: push,
      error: push,
      debug: push,
      table: (data: unknown) => {
        if (Array.isArray(data)) {
          lines.push(
            data
              .map((row, i) => `${i} | ` + Object.values(row as object).join(" | "))
              .join("\n"),
          );
        } else lines.push(fmt(data));
      },
    };

    const emit = () => onUpdate({ lines: [...lines], error, line: errLine });

    // late-output watcher: keep console in sync with timer/promise logs.
    // Stays alive while output keeps arriving (extended 12s at a time),
    // so long timers (e.g. setTimeout(..., 15000)) are not dropped.
    let lastCount = -1;
    const WATCH_WINDOW_TICKS = 60; // 60 × 200ms = 12s extension window
    let ticks = WATCH_WINDOW_TICKS;
    const watcher = window.setInterval(() => {
      ticks--;
      if (lines.length !== lastCount) {
        lastCount = lines.length;
        ticks = WATCH_WINDOW_TICKS; // new output → extend the window
        emit();
      }
      if (ticks <= 0) {
        window.clearInterval(watcher);
        window.clearInterval(quiet); // nothing new for 12s — stop both
      }
    }, 200);
    const quiet = window.setInterval(() => {
      if (lines.length === lastCount && ticks > 10) {
        window.clearInterval(watcher);
        window.clearInterval(quiet);
      }
    }, 400);

    lastOutput = (r) => {
      lines.push(...r.lines);
      error = error || r.error;
      emit();
    };

    try {
      const fn = new Function(
        "sandboxConsole",
        "const console=sandboxConsole;return (async()=>{" + code + "\n})()",
      );
      const result = fn(sandboxConsole);
      if (result && typeof result.then === "function") {
        result.then(() => emit()).catch((err: unknown) => {
          lines.push("❌ " + ((err as Error)?.message ?? String(err)));
          error = true;
          errLine = errorLineFromStack((err as Error)?.stack, offset, codeLines);
          emit();
        });
      } else {
        emit();
      }
    } catch (err) {
      lines.push("❌ " + ((err as Error)?.message ?? String(err)));
      error = true;
      errLine = errorLineFromStack((err as Error)?.stack, offset, codeLines);
      emit();
    }

    return () => {
      window.clearInterval(watcher);
      window.clearInterval(quiet);
    };
  }

  return { run };
}
