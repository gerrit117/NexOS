// Abfrage der Live-Werte (S1) ohne Svelte, damit sie sich mit falschen Timern prüfen lässt.
// Regeln: Die nächste Anfrage startet erst nach Abschluss der vorigen (setTimeout-Kette, kein setInterval).
// Jede Anfrage bekommt ein Zeitlimit. Bei verstecktem Tab pausiert die Abfrage (wie jobStream.ts).
// Bei 401 und 403 endet sie endgültig. Bei 429 wartet sie Retry-After ab und versucht es dann erneut.

export type PollerDeps = {
  setTimeout: (fn: () => void, ms: number) => unknown;
  clearTimeout: (id: unknown) => void;
  isHidden: () => boolean;
  onVisibility: (fn: () => void) => () => void;
};

export const browserPollerDeps = (): PollerDeps => ({
  setTimeout: (fn, ms) => globalThis.setTimeout(fn, ms),
  clearTimeout: (id) => globalThis.clearTimeout(id as ReturnType<typeof globalThis.setTimeout>),
  isHidden: () => document.hidden,
  onVisibility: (fn) => {
    document.addEventListener('visibilitychange', fn);
    return () => document.removeEventListener('visibilitychange', fn);
  },
});

export type PollerOptions = {
  intervalMs: number;
  timeoutMs: number;
  deps: PollerDeps;
  request: (signal: AbortSignal) => Promise<void>;
  onerror: (e: unknown) => void;
  onstop: (status: number) => void;
};

function statusOf(e: unknown): number {
  const s = (e as { status?: unknown } | null)?.status;
  return typeof s === 'number' ? s : 0;
}

function retryAfterOf(e: unknown): number | undefined {
  const r = (e as { retryAfterMs?: unknown } | null)?.retryAfterMs;
  return typeof r === 'number' && Number.isFinite(r) && r >= 0 ? r : undefined;
}

export function startPoller(o: PollerOptions): () => void {
  const d = o.deps;
  let stopped = false;
  let running = false;
  let timer: unknown = undefined;
  let ac: AbortController | null = null;

  const clear = () => {
    if (timer !== undefined) d.clearTimeout(timer);
    timer = undefined;
  };

  const schedule = (ms: number) => {
    clear();
    if (stopped || d.isHidden()) return;
    timer = d.setTimeout(() => {
      timer = undefined;
      void tick();
    }, ms);
  };

  const end = (status: number) => {
    stopped = true;
    clear();
    unlisten();
    o.onstop(status);
  };

  const tick = async () => {
    if (stopped || running || d.isHidden()) return;
    running = true;
    ac = new AbortController();
    const own = ac;
    const limit = d.setTimeout(() => own.abort(), o.timeoutMs);
    let next = o.intervalMs;
    try {
      await o.request(own.signal);
    } catch (e) {
      if (stopped) return;
      const s = statusOf(e);
      if (s === 401 || s === 403) {
        o.onerror(e);
        end(s);
        return;
      }
      if (s === 429) next = retryAfterOf(e) ?? o.intervalMs;
      o.onerror(e);
    } finally {
      d.clearTimeout(limit);
      running = false;
      if (ac === own) ac = null;
    }
    schedule(next);
  };

  const onVis = () => {
    if (stopped) return;
    if (d.isHidden()) {
      clear();
    } else if (!running && timer === undefined) {
      void tick();
    }
  };
  const unlisten = d.onVisibility(onVis);

  void tick();

  return () => {
    stopped = true;
    clear();
    ac?.abort();
    unlisten();
  };
}
