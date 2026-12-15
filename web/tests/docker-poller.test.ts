// Tests für die Abfrage der Live-Werte (S1). Lauf: node --test tests/*.test.ts
import test from 'node:test';
import assert from 'node:assert/strict';
import { startPoller, type PollerDeps } from '../plugins/docker/poller.ts';

type Timer = { at: number; fn: () => void; id: number };

function fakeEnv() {
  let now = 0;
  let nextId = 1;
  let timers: Timer[] = [];
  const listeners = new Set<() => void>();
  const doc = { hidden: false };
  const deps: PollerDeps = {
    setTimeout: (fn, ms) => {
      const id = nextId++;
      timers.push({ at: now + ms, fn, id });
      return id;
    },
    clearTimeout: (id) => {
      timers = timers.filter((t) => t.id !== id);
    },
    isHidden: () => doc.hidden,
    onVisibility: (fn) => {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },
  };
  // Lässt die Zeit laufen und arbeitet dazwischen alle Mikroaufgaben ab.
  const advance = async (ms: number) => {
    const end = now + ms;
    for (;;) {
      await new Promise((r) => setImmediate(r));
      timers.sort((a, b) => a.at - b.at);
      const t = timers[0];
      if (!t || t.at > end) break;
      timers.shift();
      now = t.at;
      t.fn();
    }
    now = end;
    await new Promise((r) => setImmediate(r));
  };
  const setHidden = (h: boolean) => {
    doc.hidden = h;
    for (const l of listeners) l();
  };
  return { deps, advance, setHidden, pending: () => timers.length, now: () => now };
}

class HttpError extends Error {
  status: number;
  retryAfterMs?: number;
  constructor(status: number, retryAfterMs?: number) {
    super('Fehler ' + status);
    this.status = status;
    this.retryAfterMs = retryAfterMs;
  }
}

test('S1: Anfragen überlappen sich nie, die nächste startet erst nach Abschluss der vorigen', async () => {
  const env = fakeEnv();
  let active = 0;
  let maxActive = 0;
  let calls = 0;
  const stop = startPoller({
    intervalMs: 5000,
    timeoutMs: 10000,
    deps: env.deps,
    request: async () => {
      calls++;
      active++;
      maxActive = Math.max(maxActive, active);
      // Langsame Antwort: 12 s, länger als der Abstand von 5 s. Das Zeitlimit (10 s) bricht ab.
      await new Promise<void>((res) => env.deps.setTimeout(res, 12000));
      active--;
    },
    onerror: () => {},
    onstop: () => {},
  });
  await env.advance(60000);
  stop();
  assert.equal(maxActive, 1);
  assert.ok(calls >= 2 && calls <= 5, 'Anzahl ' + calls);
});

test('S1: Jede Anfrage bekommt ein Zeitlimit und wird danach abgebrochen', async () => {
  const env = fakeEnv();
  const signals: AbortSignal[] = [];
  const errors: unknown[] = [];
  const stop = startPoller({
    intervalMs: 5000,
    timeoutMs: 3000,
    deps: env.deps,
    request: (signal) =>
      new Promise<void>((_, rej) => {
        signals.push(signal);
        signal.addEventListener('abort', () => rej(new Error('abgebrochen')));
      }),
    onerror: (e) => errors.push(e),
    onstop: () => {},
  });
  await env.advance(3001);
  assert.equal(signals[0].aborted, true);
  assert.equal(errors.length, 1);
  stop();
});

test('S1: Bei verstecktem Tab pausiert die Abfrage und läuft beim Zurückkehren weiter', async () => {
  const env = fakeEnv();
  let calls = 0;
  const stop = startPoller({
    intervalMs: 5000,
    timeoutMs: 3000,
    deps: env.deps,
    request: async () => {
      calls++;
    },
    onerror: () => {},
    onstop: () => {},
  });
  await env.advance(1);
  assert.equal(calls, 1);
  env.setHidden(true);
  await env.advance(60000);
  assert.equal(calls, 1, 'keine Anfrage bei verstecktem Tab');
  assert.equal(env.pending(), 0, 'kein Timer bei verstecktem Tab');
  env.setHidden(false);
  await env.advance(1);
  assert.equal(calls, 2, 'sofortige Anfrage beim Zurückkehren');
  stop();
});

for (const status of [401, 403]) {
  test(`S1: Bei ${status} endet die Abfrage endgültig`, async () => {
    const env = fakeEnv();
    let calls = 0;
    const stopped: number[] = [];
    startPoller({
      intervalMs: 5000,
      timeoutMs: 3000,
      deps: env.deps,
      request: async () => {
        calls++;
        throw new HttpError(status);
      },
      onerror: () => {},
      onstop: (s) => stopped.push(s),
    });
    await env.advance(60000);
    assert.equal(calls, 1);
    assert.deepEqual(stopped, [status]);
    assert.equal(env.pending(), 0);
    env.setHidden(true);
    env.setHidden(false);
    await env.advance(60000);
    assert.equal(calls, 1, 'auch nach Sichtbarkeitswechsel keine Anfrage');
  });
}

test('S1: Bei 429 wartet die Abfrage Retry-After ab und versucht es dann erneut', async () => {
  const env = fakeEnv();
  const times: number[] = [];
  let first = true;
  const stop = startPoller({
    intervalMs: 5000,
    timeoutMs: 3000,
    deps: env.deps,
    request: async () => {
      times.push(env.now());
      if (first) {
        first = false;
        throw new HttpError(429, 20000);
      }
    },
    onerror: () => {},
    onstop: () => {},
  });
  await env.advance(19999);
  assert.deepEqual(times, [0]);
  await env.advance(2);
  assert.deepEqual(times, [0, 20000]);
  stop();
});

test('S1: Nach stop() gibt es keine Timer und keine Anfragen mehr', async () => {
  const env = fakeEnv();
  let calls = 0;
  const stop = startPoller({
    intervalMs: 5000,
    timeoutMs: 3000,
    deps: env.deps,
    request: async () => {
      calls++;
    },
    onerror: () => {},
    onstop: () => {},
  });
  await env.advance(1);
  stop();
  await env.advance(60000);
  assert.equal(calls, 1);
  assert.equal(env.pending(), 0);
});
