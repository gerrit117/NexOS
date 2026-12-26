// Tests für H4, H5 und H6 (Quelltext). Lauf: node --test tests/*.test.ts
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const root = join(import.meta.dirname, '..', 'plugins', 'docker');
const list = readFileSync(join(root, 'Docker.svelte'), 'utf8');
const css = readFileSync(join(root, 'styles.css'), 'utf8');

test('H4: Container starten als Kartenansicht, Serverdaten gehören zu den Einstellungen', () => {
  const settings = list.slice(list.indexOf("{#if view === 'settings'}"), list.indexOf("{:else if selected}"));
  assert.match(settings, /<h2>Docker auf diesem Server<\/h2>/);
  assert.doesNotMatch(list.slice(list.indexOf("{:else if selected}")), /Docker auf diesem Server/);
  assert.ok(list.includes("$state<Tab>('containers')"));
  assert.ok(list.includes('class="tiles"'));
  assert.ok(list.includes('class="submenu"'));
  assert.doesNotMatch(list, /tab === 'overview'/);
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
