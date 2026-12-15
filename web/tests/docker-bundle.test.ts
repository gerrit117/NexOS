// Prüft das eingecheckte Bundle der Docker-Oberfläche. Lauf: node --test tests/*.test.ts
// Die Oberfläche läuft unter style-src 'self' (internal/api/server.go). Ein <style>-Element im
// Shadow-Root würde blockiert. Die Stile kommen deshalb über adoptedStyleSheets.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const bundle = readFileSync(join(import.meta.dirname, '..', '..', 'packaging', 'plugins', 'docker', 'ui', 'index.js'), 'utf8');

test('B1: Das Bundle erzeugt kein <style>-Element', () => {
  // Symbol("style") ist ein interner Schlüssel von Svelte, kein Element. Alles andere mit ("style") wäre ein createElement.
  const hits = bundle.match(/(?<!Symbol)\(\s*["'`]style["'`]\s*\)/g) ?? [];
  assert.deepEqual(hits, []);
  assert.ok(!/<style[\s>]/.test(bundle), 'kein <style> als Text im Bundle');
});

test('B1: Das Bundle setzt seine Stile über adoptedStyleSheets und replaceSync', () => {
  assert.ok(bundle.includes('adoptedStyleSheets'));
  assert.ok(bundle.includes('replaceSync'));
});
