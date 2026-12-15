// Tests für den Zugriff auf die Plugin-Schnittstelle (S2). Lauf: node --test tests/*.test.ts
import test from 'node:test';
import assert from 'node:assert/strict';
import { get, PluginApiError, UNAUTHORIZED_EVENT } from '../plugins/docker/api.ts';
import { PLUGIN_UNAUTHORIZED_EVENT } from '../src/lib/plugins.ts';

const BASE = '/api/v1/plugins/docker';

function fakeFetch(status: number, body: unknown, headers: Record<string, string> = {}) {
  globalThis.fetch = (async () => new Response(JSON.stringify(body), { status, headers })) as typeof fetch;
}

test('S2: Bei 429 gibt es einen eigenen deutschen Text und Retry-After wird übernommen', async () => {
  fakeFetch(429, { error: 'too many requests' }, { 'Retry-After': '7' });
  await assert.rejects(get(BASE, '/info'), (e: unknown) => {
    assert.ok(e instanceof PluginApiError);
    assert.equal(e.status, 429);
    assert.equal(e.message, 'Zu viele Anfragen. Die Werte werden gleich erneut geladen.');
    assert.equal(e.retryAfterMs, 7000);
    return true;
  });
});

test('S2: Der Name des Ereignisses für eine abgelaufene Sitzung steht fest', () => {
  assert.equal(UNAUTHORIZED_EVENT, 'nexos-unauthorized');
  assert.equal(PLUGIN_UNAUTHORIZED_EVENT, UNAUTHORIZED_EVENT, 'Kern und Plugin nutzen denselben Namen');
});

test('S2: Bei 401 bleibt der Text zur abgelaufenen Sitzung', async () => {
  fakeFetch(401, {});
  await assert.rejects(get(BASE, '/info'), (e: unknown) => e instanceof PluginApiError && e.status === 401 && e.message === 'Die Sitzung ist abgelaufen. Bitte neu anmelden.');
});

test('S2: Element sendet bei 401 das Ereignis, PluginHost reagiert mit onlogout (Quelltext)', async () => {
  const { readFileSync } = await import('node:fs');
  const { join } = await import('node:path');
  const root = join(import.meta.dirname, '..');
  const docker = readFileSync(join(root, 'plugins/docker/Docker.svelte'), 'utf8');
  const host = readFileSync(join(root, 'src/lib/PluginHost.svelte'), 'utf8');
  const shell = readFileSync(join(root, 'src/lib/Shell.svelte'), 'utf8');
  assert.match(docker, /dispatchEvent\(new CustomEvent\(UNAUTHORIZED_EVENT, \{ bubbles: true, composed: true \}\)\)/);
  assert.match(host, /addEventListener\(PLUGIN_UNAUTHORIZED_EVENT/);
  assert.match(host, /onlogout\(\)/);
  assert.match(shell, /<PluginHost [^>]*\{onlogout\}/);
});
