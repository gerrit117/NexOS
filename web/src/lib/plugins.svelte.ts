// Erweiterungen (ADR 0009, Stufe 3a-1): Typen, Prüfregeln und der gemeinsame Zustand für Navigation und Seite.
import { api, ApiError } from './api';

export type PluginPermission = { id: string; title: string };
export type PluginNavItem = { label: string; path: string };
export type PluginUi = { nav: PluginNavItem[]; bundle: string; element: string };
export type PluginStateName = 'aktiv' | 'deaktiviert' | 'fehler' | 'inkompatibel';

export type PluginInfo = {
  name: string;
  title: string;
  version: string;
  apiVersion: number;
  verified: boolean;
  state: PluginStateName;
  message: string;
  permissions: PluginPermission[];
  ui: PluginUi | null;
};

// So kommt es vom Server: Listen können null sein, die Oberfläche macht daraus beim Laden leere Listen.
type PluginWire = Omit<PluginInfo, 'permissions' | 'ui' | 'message'> & {
  message?: string | null;
  permissions: PluginPermission[] | null;
  ui: { nav: PluginNavItem[] | null; bundle: string; element: string } | null;
};

// Zustand nie nur über Farbe: immer Text und Symbol.
export const PLUGIN_STATE: Record<string, { label: string; icon: string; badge: string }> = {
  aktiv: { label: 'Aktiv', icon: '●', badge: 'good' },
  deaktiviert: { label: 'Deaktiviert', icon: '○', badge: '' },
  fehler: { label: 'Fehler', icon: '✖', badge: 'bad' },
  inkompatibel: { label: 'Inkompatibel', icon: '▲', badge: 'warn' },
};

// Strenge Formen: Aus der Antwort wird eine URL und ein Elementname gebaut, deshalb wird alles vorher geprüft.
const NAME_RE = /^[a-z0-9][a-z0-9-]{0,62}$/;
const BUNDLE_RE = /^[A-Za-z0-9][A-Za-z0-9._-]*(\/[A-Za-z0-9][A-Za-z0-9._-]*)*$/;
const ELEMENT_RE = /^[a-z][a-z0-9]*(-[a-z0-9]+)+$/;
const NAV_PATH_RE = /^\/([A-Za-z0-9._~-]+(\/[A-Za-z0-9._~-]+)*)?$/;

export const validPluginName = (name: string) => NAME_RE.test(name);

/** Bundle-URL und Elementname eines aktiven Plugins, sonst null. Der Pfad stammt nur aus der Serverantwort. */
export function pluginUi(p: PluginInfo): { url: string; element: string } | null {
  const ui = p.ui;
  if (p.state !== 'aktiv' || !ui) return null;
  if (!NAME_RE.test(p.name) || !BUNDLE_RE.test(ui.bundle) || !ELEMENT_RE.test(ui.element)) return null;
  return { url: `/plugins/${p.name}/ui/${ui.bundle}`, element: ui.element };
}

/** Hash-Kennung einer Plugin-Seite: p/<name><pfad>. */
export const pluginRouteId = (name: string, path: string) => (path === '/' ? `p/${name}` : `p/${name}${path}`);

/** Navigationseinträge aller aktiven Plugins mit gültiger Oberfläche. */
export function pluginNavRoutes(list: PluginInfo[] | null): { id: string; label: string; plugin: PluginInfo }[] {
  const out: { id: string; label: string; plugin: PluginInfo }[] = [];
  for (const plugin of list ?? []) {
    if (!pluginUi(plugin)) continue;
    for (const item of plugin.ui?.nav ?? []) {
      if (typeof item.label !== 'string' || !item.label.trim() || !NAV_PATH_RE.test(item.path)) continue;
      out.push({ id: pluginRouteId(plugin.name, item.path), label: item.label, plugin });
    }
  }
  return out;
}

function normalize(w: PluginWire): PluginInfo {
  return {
    ...w,
    message: w.message ?? '',
    permissions: w.permissions ?? [],
    ui: w.ui ? { ...w.ui, nav: w.ui.nav ?? [] } : null,
  };
}

class PluginStore {
  list = $state.raw<PluginInfo[] | null>(null);
  error = $state('');
  loading = $state(false);

  async load(onunauthorized: () => void) {
    this.loading = true;
    try {
      const res = await api<PluginWire[] | null>('GET', '/plugins');
      this.list = (res ?? []).map(normalize);
      this.error = '';
    } catch (e) {
      if (e instanceof ApiError && e.status === 401) onunauthorized();
      else this.error = (e as Error).message;
    } finally {
      this.loading = false;
    }
  }
}

export const plugins = new PluginStore();
