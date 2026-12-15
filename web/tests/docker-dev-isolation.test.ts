import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

// Die Entwicklungsseite darf nie ins Release-Bundle gelangen.
test('Release-Bundle enthält nichts aus der Entwicklungsseite', () => {
  const bundle = readFileSync(new URL('../../packaging/plugins/docker/ui/index.js', import.meta.url), 'utf8');
  for (const s of ['Entwicklungsseite', 'zustand', 'Nur Entwicklung', 'data-bereit']) assert.ok(!bundle.includes(s), s);
});

test('main.ts importiert nichts aus dev/', () => {
  const main = readFileSync(new URL('../plugins/docker/main.ts', import.meta.url), 'utf8');
  assert.ok(!/from ['\"][^'\"]*dev\//.test(main));
});

test('Entwicklungsseite nutzt dieselbe CSP ohne unsafe-inline', () => {
  const cfg = readFileSync(new URL('../vite.docker-dev.config.ts', import.meta.url), 'utf8');
  assert.ok(cfg.includes("style-src 'self'"));
  assert.ok(!cfg.includes('unsafe-inline'));
});
