// Lader für Plugin-Oberflächen (ADR 0009, Punkt 5).
//
// Dieses Modul enthält nur Prüf- und Ladelogik ohne Svelte, damit sie sich ohne Browser testen lässt
// (web/tests/plugins.test.ts). Die Regeln, alle mit „Verbieten ist der Standard“:
//  (a) Ein Bundle wird nur geladen, wenn seine URL aus der Navigation stammt (setNavigation) und genau
//      die Form /plugins/<name>/ui/<datei>.js hat: keine andere Herkunft, kein „..“, keine Abfrage.
//  (b) Der Elementname muss ^nexos-plugin-[a-z0-9-]+$ erfüllen. Zusätzlich muss er mit dem Namen des
//      Plugins beginnen, damit ein Plugin nicht den Elementnamen eines anderen belegen kann.
//  (c) Das Element bekommt apiBase, username, permissions und optional view (pluginProps). Kein Token.
//  (d) Fehler werden als PluginLoadError mit deutscher Meldung gemeldet; die Oberfläche bietet „Erneut versuchen“.
//  (e) Titel und Beschriftung sind Text. Dieses Modul gibt sie nur als String zurück, die Oberfläche
//      gibt sie als Text aus (nie als HTML).

export type Route = { id: string; label: string; plugin?: NavItem };

export type NavItem = {
  state?: 'deaktiviert' | 'fehler' | 'inkompatibel';
  plugin: string;
  title: string;
  label: string;
  path: string;
  bundle: string;
  element: string;
};

export const PLUGIN_NAME = /^[a-z0-9][a-z0-9_-]{0,63}$/;
export const ELEMENT_NAME = /^nexos-plugin-[a-z0-9-]+$/;
const NAV_PATH = /^\/[a-z0-9][a-z0-9-]{0,63}$/;
// Pfadteile dürfen nicht mit „.“ beginnen. Damit sind „.“ und „..“ ausgeschlossen. „%“, „?“ und „#“ sind nicht erlaubt.
const BUNDLE_URL =
  /^\/plugins\/([a-z0-9][a-z0-9_-]{0,63})\/ui\/(?:[A-Za-z0-9_-][A-Za-z0-9._-]*\/)*[A-Za-z0-9_-][A-Za-z0-9._-]*\.js$/;
const MAX_TEXT = 80;

export class PluginLoadError extends Error {}

/** Ereignis, mit dem ein Plugin-Element eine abgelaufene Sitzung (401) meldet. Der Host meldet dann ab. */
export const PLUGIN_UNAUTHORIZED_EVENT = 'nexos-unauthorized';

function text(v: unknown): string | null {
  if (typeof v !== 'string') return null;
  const t = [...v.trim()].slice(0, MAX_TEXT).join('');
  return t === '' ? null : t;
}

/** Prüft einen Eintrag der Navigation. Gibt einen bereinigten Eintrag oder null zurück. */
export function validNavItem(x: unknown): NavItem | null {
  if (typeof x !== 'object' || x === null) return null;
  const o = x as Record<string, unknown>;
  const plugin = typeof o.plugin === 'string' ? o.plugin : '';
  const path = typeof o.path === 'string' ? o.path : '';
  const bundle = typeof o.bundle === 'string' ? o.bundle : '';
  const element = typeof o.element === 'string' ? o.element : '';
  if (o.state !== undefined) {
    if (plugin !== 'docker' || (path !== '/docker' && path !== '/settings') ||
        (o.state !== 'deaktiviert' && o.state !== 'fehler' && o.state !== 'inkompatibel')) return null;
    return { plugin, title: 'Docker', label: 'Docker', path, bundle: '', element: '', state: o.state };
  }
  if (!PLUGIN_NAME.test(plugin) || !NAV_PATH.test(path) || !ELEMENT_NAME.test(element)) return null;
  const m = BUNDLE_URL.exec(bundle);
  if (!m || m[1] !== plugin) return null;
  const prefix = 'nexos-plugin-' + plugin.replaceAll('_', '-');
  if (element !== prefix && !element.startsWith(prefix + '-')) return null;
  const title = text(o.title) ?? plugin;
  const label = text(o.label) ?? title;
  return { plugin, title, label, path, bundle, element };
}

/** Macht aus der Antwort von GET /api/v1/navigation eine Liste gültiger Einträge. Ungültige entfallen. */
export function parseNavigation(data: unknown): NavItem[] {
  const items = (data as { items?: unknown } | null)?.items;
  if (!Array.isArray(items)) return [];
  const out: NavItem[] = [];
  const seen = new Set<string>();
  for (const raw of items) {
    const it = validNavItem(raw);
    if (!it) continue;
    const key = it.plugin + it.path;
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(it);
  }
  return out;
}

/** Einstellungen nutzen dieselben Prüfungen. Der Pfad wird vom Kern festgelegt. */
export function parseSettings(data: unknown): NavItem[] {
  const settings = (data as { settings?: unknown } | null)?.settings;
  if (!Array.isArray(settings)) return [];
  const items = settings.map((entry) => ({ ...entry, path: '/settings' }));
  return parseNavigation({ items }).sort((a, b) => a.plugin.localeCompare(b.plugin));
}

/** Kennung der Seite im Adressteil (#/plugin/<name><pfad>). Fester Präfix, damit sie nie mit einer Kernseite kollidiert. */
export const pluginRouteId = (it: NavItem) => `plugin/${it.plugin}${it.path}`;

// Nur Bundles aus der letzten Navigation dürfen geladen werden (Regel a).
const allowed = new Map<string, NavItem>();

export function setNavigation(items: NavItem[]): void {
  allowed.clear();
  for (const it of items) if (!it.state) allowed.set(it.bundle, it);
}

export type LoaderDeps = {
  importModule: (url: string) => Promise<unknown>;
  isDefined: (name: string) => boolean;
  whenDefined: (name: string) => Promise<unknown>;
  timeoutMs: number;
};

const browserDeps: LoaderDeps = {
  importModule: (url) => import(/* @vite-ignore */ url),
  isDefined: (name) => customElements.get(name) !== undefined,
  whenDefined: (name) => customElements.whenDefined(name),
  timeoutMs: 8000,
};

/**
 * Lädt das Bundle des Eintrags und wartet, bis das Element definiert ist.
 * attempt > 0 hängt eine Abfrage an die URL: Ein fehlgeschlagener Modulabruf wird vom Browser
 * für dieselbe URL gemerkt, ohne Änderung gäbe es beim erneuten Versuch keinen neuen Abruf.
 * Die Abfrage setzt nur dieser Code, nie die Navigation (die darf keine haben).
 */
export async function loadPlugin(item: NavItem, attempt = 0, deps: LoaderDeps = browserDeps): Promise<void> {
  const it = validNavItem(item);
  if (!it || it.state || allowed.get(it.bundle)?.element !== it.element) {
    throw new PluginLoadError('Das Oberflächenpaket stammt nicht aus der Navigation und wird nicht geladen.');
  }
  if (!deps.isDefined(it.element)) {
    const url = attempt > 0 ? `${it.bundle}?neu=${Math.floor(attempt)}` : it.bundle;
    try {
      await deps.importModule(url);
    } catch {
      throw new PluginLoadError('Das Oberflächenpaket konnte nicht geladen werden.');
    }
  }
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeout = new Promise<never>((_, reject) => {
    timer = setTimeout(
      () => reject(new PluginLoadError(`Das Paket hat das erwartete Element „${it.element}“ nicht bereitgestellt.`)),
      deps.timeoutMs,
    );
  });
  try {
    await Promise.race([deps.whenDefined(it.element), timeout]);
  } finally {
    clearTimeout(timer);
  }
}

/** Das sind die einzigen Eigenschaften, die ein Plugin-Element bekommt (Regel c). */
export type PluginProps = { apiBase: string; username: string; permissions: string[] };

export function pluginProps(it: NavItem, me: { username: string; permissions: string[] }): PluginProps {
  const own = it.plugin + '.';
  return {
    apiBase: `/api/v1/plugins/${it.plugin}`,
    username: me.username,
    permissions: me.permissions.filter((p) => p.startsWith(own)),
  };
}
