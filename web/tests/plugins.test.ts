// Tests für den Plugin-Lader. Lauf: npm test (node --test, Node 22.6 oder neuer mit Typ-Entfernung).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import {
  ELEMENT_NAME,
  PluginLoadError,
  loadPlugin,
  parseNavigation,
  parseSettings,
  pluginProps,
  pluginRouteId,
  setNavigation,
  validNavItem,
  type LoaderDeps,
} from '../src/lib/plugins.ts';

const good = {
  plugin: 'docker',
  title: 'Docker',
  label: 'Docker',
  path: '/docker',
  bundle: '/plugins/docker/ui/index.js',
  element: 'nexos-plugin-docker',
};

function deps(over: Partial<LoaderDeps> = {}) {
  const calls: string[] = [];
  let defined = false;
  const d: LoaderDeps = {
    importModule: async (url) => {
      calls.push(url);
      defined = true;
    },
    isDefined: () => defined,
    whenDefined: async () => undefined,
    timeoutMs: 50,
    ...over,
  };
  return { d, calls };
}

test('Gültiger Eintrag der Navigation wird angenommen', () => {
  assert.deepEqual(validNavItem(good), good);
});

test('Regel a: Bundle-URLs außerhalb von /plugins/<name>/ui/ werden abgelehnt', () => {
  const bad = [
    'https://evil.example/plugins/docker/ui/index.js',
    '//evil.example/plugins/docker/ui/index.js',
    'plugins/docker/ui/index.js',
    '/api/v1/plugins/docker/ui/index.js',
    '/plugins/docker/ui/../../../api/v1/me.js',
    '/plugins/docker/ui/./index.js',
    '/plugins/docker/ui/%2e%2e/x.js',
    '/plugins/docker/ui/index.js?x=1',
    '/plugins/docker/ui/index.js#x',
    '/plugins/docker/ui/index.mjs',
    '/plugins/docker/ui/',
    '/plugins/docker/index.js',
    '/plugins/other/ui/index.js', // fremder Ordner
    '/plugins/docker/ui/.hidden.js',
    'javascript:alert(1)',
    'data:text/javascript,alert(1)',
    '/plugins/docker/ui/a\\b.js',
    '',
  ];
  for (const bundle of bad) assert.equal(validNavItem({ ...good, bundle }), null, bundle);
  assert.notEqual(validNavItem({ ...good, bundle: '/plugins/docker/ui/js/app-1.min.js' }), null);
});

test('Regel b: Elementname muss zum Muster und zum Plugin passen', () => {
  assert.ok(ELEMENT_NAME.test('nexos-plugin-docker'));
  const bad = ['div', 'nexos-plugin-', 'Nexos-plugin-docker', 'nexos-plugin-docker_x', 'nexos-plugin-docker<script>', 'nexos-plugin-docker ', 'my-element', ''];
  for (const element of bad) assert.equal(validNavItem({ ...good, element }), null, element);
  // Ein Plugin darf den Elementnamen eines anderen nicht belegen.
  const proxy = { ...good, plugin: 'proxy', path: '/proxy', bundle: '/plugins/proxy/ui/index.js' };
  assert.equal(validNavItem({ ...proxy, element: 'nexos-plugin-docker' }), null);
  assert.notEqual(validNavItem({ ...proxy, element: 'nexos-plugin-proxy' }), null);
  assert.notEqual(validNavItem({ ...proxy, element: 'nexos-plugin-proxy-liste' }), null);
  assert.equal(validNavItem({ ...proxy, element: 'nexos-plugin-proxyx' }), null);
});

test('Ungültige Einträge und Formen entfallen aus der Navigation', () => {
  assert.deepEqual(parseNavigation(null), []);
  assert.deepEqual(parseNavigation({}), []);
  assert.deepEqual(parseNavigation({ items: 'x' }), []);
  assert.deepEqual(parseNavigation({ items: [null, 1, 'x', { ...good, bundle: 'https://x/y.js' }, good, good] }), [good]);
});

test('Regel e: Titel und Beschriftung bleiben Text und sind begrenzt', () => {
  const it = validNavItem({ ...good, label: '<img src=x onerror=alert(1)>', title: 'x'.repeat(500) });
  assert.equal(it?.label, '<img src=x onerror=alert(1)>'); // unverändert als Zeichenkette; die Oberfläche gibt sie nur als Text aus
  assert.equal([...(it?.title ?? '')].length, 80);
  assert.equal(validNavItem({ ...good, label: 42, title: undefined })?.label, 'docker');
});

test('Regel a: ohne Eintrag in der Navigation wird nichts geladen', async () => {
  setNavigation([]);
  const { d, calls } = deps();
  await assert.rejects(loadPlugin(good, 0, d), (e) => e instanceof PluginLoadError && /nicht aus der Navigation/.test(e.message));
  assert.deepEqual(calls, []);
  setNavigation([good]);
  await assert.rejects(loadPlugin({ ...good, bundle: '/plugins/docker/ui/anders.js' }, 0, d), PluginLoadError);
  assert.deepEqual(calls, []);
});

test('Laden: Bundle wird aus der Navigation importiert, danach wird auf das Element gewartet', async () => {
  setNavigation([good]);
  const { d, calls } = deps();
  await loadPlugin(good, 0, d);
  assert.deepEqual(calls, ['/plugins/docker/ui/index.js']);
});

test('Regel d: Fehler beim Laden haben eine deutsche Meldung, der zweite Versuch nutzt eine neue URL', async () => {
  setNavigation([good]);
  const urls: string[] = [];
  let fail = true;
  let defined = false;
  const { d } = deps({
    importModule: async (u) => {
      urls.push(u);
      if (fail) throw new Error('Failed to fetch dynamically imported module');
      defined = true;
    },
    isDefined: () => defined,
  });
  await assert.rejects(loadPlugin(good, 0, d), (e) => e instanceof PluginLoadError && e.message === 'Das Oberflächenpaket konnte nicht geladen werden.');
  fail = false;
  await loadPlugin(good, 1, d);
  assert.deepEqual(urls, ['/plugins/docker/ui/index.js', '/plugins/docker/ui/index.js?neu=1']);
});

test('Regel d: Bundle, das das Element nicht definiert, läuft in eine Zeitüberschreitung', async () => {
  setNavigation([good]);
  const { d } = deps({ isDefined: () => false, whenDefined: () => new Promise(() => {}) });
  await assert.rejects(loadPlugin(good, 0, d), (e) => e instanceof PluginLoadError && /nexos-plugin-docker/.test(e.message));
});

test('Regel c: das Element bekommt genau apiBase, username und permissions', () => {
  const p = pluginProps(good, { username: 'anna', permissions: ['docker.read', 'jobs.read', 'dockerx.read'] });
  assert.deepEqual(Object.keys(p).sort(), ['apiBase', 'permissions', 'username']);
  assert.deepEqual(p, { apiBase: '/api/v1/plugins/docker', username: 'anna', permissions: ['docker.read'] });
});

test('Adresse der Plugin-Seite kollidiert nicht mit Kernseiten', () => {
  assert.equal(pluginRouteId(good), 'plugin/docker/docker');
});

// Regel e im Quelltext: nirgends HTML aus Daten einfügen oder Code aus Text ausführen.
test('Quelltext von web/src und web/plugins enthält kein innerHTML, {@html, eval, new Function oder document.write', () => {
  const bad = /innerHTML|outerHTML|insertAdjacentHTML|\{@html|\beval\s*\(|new\s+Function|document\s*\.\s*write/;
  const hits: string[] = [];
  const walk = (dir: string) => {
    for (const name of readdirSync(dir)) {
      const p = join(dir, name);
      if (statSync(p).isDirectory()) walk(p);
      else if (/\.(ts|svelte)$/.test(name) && bad.test(readFileSync(p, 'utf8'))) hits.push(p);
    }
  };
  walk(join(import.meta.dirname, '..', 'src'));
  walk(join(import.meta.dirname, '..', 'plugins'));
  assert.deepEqual(hits, []);
});

test('Einstellungen sind optional, geprüft, eindeutig und nach Plugin sortiert', async () => {
  assert.deepEqual(parseSettings({ items: [good] }), []);
  assert.deepEqual(parseSettings({ settings: {} }), []);
  const a = { plugin: 'abc', bundle: '/plugins/abc/ui/index.js', element: 'nexos-plugin-abc' };
  const items = parseSettings({ settings: [
    null, { ...good, bundle: 'https://example.org/ui.js' }, { ...good, element: 'nexos-plugin-other' },
    { ...good, path: '/ignored' }, good, a,
  ] });
  assert.deepEqual(items.map(i => i.plugin), ['abc', 'docker']);
  assert.equal(items[1].path, '/settings');
  setNavigation(items);
  const { d } = deps();
  await loadPlugin(items[0], 0, d);
  await assert.rejects(loadPlugin({ ...items[0], element: 'nexos-plugin-abc-other' }, 0, d), PluginLoadError);
});

test('Inaktives Docker zeigt nur den Kernhinweis und lädt auch mit Bundle-Angabe keinen Code', async () => {
  for (const state of ['deaktiviert', 'inkompatibel', 'fehler']) {
    const raw = { ...good, state, title: 'Fremder Text' };
    const [item] = parseNavigation({ items: [raw] });
    const [section] = parseSettings({ settings: [raw] });
    const { d, calls } = deps();
    setNavigation([item, section]);
    for (const entry of [item, section]) {
      assert.equal(entry.title, 'Docker');
      assert.equal(entry.bundle, '');
      await assert.rejects(loadPlugin(entry, 0, d), PluginLoadError);
    }
    assert.deepEqual(calls, []);
  }
});
