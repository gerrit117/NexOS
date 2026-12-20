// Tests für H4, H5 und H6 (Quelltext). Lauf: node --test tests/*.test.ts
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const root = join(import.meta.dirname, '..', 'plugins', 'docker');
const list = readFileSync(join(root, 'Docker.svelte'), 'utf8');
const css = readFileSync(join(root, 'styles.css'), 'utf8');

test('H4: Die Liste nutzt h2, und die Übersicht wiederholt die Containertabelle nicht', () => {
  assert.doesNotMatch(list, /<h3>/);
  assert.match(list, /<h2>Docker auf diesem Server<\/h2>/);
  const overview = list.slice(list.indexOf("tab === 'overview' && info"), list.indexOf("{:else if tab === 'containers' || tab === 'backups'}"));
  assert.doesNotMatch(overview, /containerTable\(\)/);
  assert.match(overview, /tab = 'containers'/);
});

test('H5: Beim Aktualisieren bleibt der alte Inhalt sichtbar', () => {
  assert.match(list, /let refreshing = \$state\(false\)/);
  assert.match(list, /if \(!loaded\.has\(t\)\) phase = 'loading';/);
  assert.match(list, /aria-busy=\{refreshing\}/);
});

test('H6: .link ist mindestens 44 px hoch', () => {
  const m = /\.link\s*\{([^}]*)\}/.exec(css);
  assert.ok(m, '.link-Regel fehlt');
  assert.match(m[1], /min-height:\s*44px/);
});
