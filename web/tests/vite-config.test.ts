// Test für S6: vite build darf die in git verfolgte web/dist/.gitkeep nicht dauerhaft löschen.
// Lauf: node --test tests/*.test.ts
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const cfg = readFileSync(join(import.meta.dirname, '..', 'vite.config.ts'), 'utf8');

test('S6: vite.config.ts legt dist/.gitkeep nach dem Build wieder an', () => {
  assert.match(cfg, /emptyOutDir: true/);
  assert.match(cfg, /closeBundle\(\)/);
  assert.match(cfg, /'dist', '\.gitkeep'/);
  assert.match(cfg, /plugins: \[svelte\(\), keepGitkeep\(\)\]/);
});
