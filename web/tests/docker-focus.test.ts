// Tests für die Fokusführung (S4). Lauf: node --test tests/*.test.ts
// Ohne Browser wird der Quelltext geprüft: Das Detail fokussiert beim Öffnen „Zurück“,
// die Liste fokussiert nach „Zurück“ den Zeilen-Button des zuvor geöffneten Containers.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const root = join(import.meta.dirname, '..', 'plugins', 'docker');
const detail = readFileSync(join(root, 'ContainerDetail.svelte'), 'utf8');
const list = readFileSync(join(root, 'Docker.svelte'), 'utf8');

test('S4: Nach dem Öffnen liegt der Fokus auf „Zurück“', () => {
  assert.match(detail, /bind:this=\{backButton\}/);
  assert.match(detail, /backButton\?\.focus\(\)/);
});

test('S4: Nach „Zurück“ liegt der Fokus wieder auf dem Zeilen-Button', () => {
  assert.match(list, /data-id=\{c\.idFull \|\| c\.id\}/);
  assert.match(list, /lastOpened/);
  assert.match(list, /\.focus\(\)/);
});
