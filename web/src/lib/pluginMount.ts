// Einhängen einer Plugin-Oberfläche. Der Rest der Oberfläche kennt nur PluginView und mountPluginView.
// Heute: Custom Element im selben Ursprung (ADR 0009, Punkt 5). Soll später ein iframe mit sandbox für nicht verifizierte
// Plugins dazukommen (offene Frage im ADR), wird hier nach plugin.verified verzweigt, ohne dass PluginHost sich ändert.
import { pluginUi, type PluginInfo } from './plugins.svelte';

export interface PluginView {
  /** Neue Unterseite innerhalb des Plugins (z. B. „/containers“). */
  update(route: string): void;
  /** Entfernt die Oberfläche wieder. */
  destroy(): void;
}

export async function mountPluginView(plugin: PluginInfo, target: HTMLElement, route: string): Promise<PluginView> {
  return mountCustomElement(plugin, target, route);
}

// Jedes Bundle wird nur einmal geladen. Ein Fehlschlag wird nicht gemerkt, damit „Erneut versuchen“ wirkt.
const loaded = new Map<string, Promise<void>>();
const REGISTER_TIMEOUT_MS = 3000;

function loadBundle(url: string, element: string): Promise<void> {
  let p = loaded.get(url);
  if (!p) {
    p = (async () => {
      await import(/* @vite-ignore */ url);
      if (customElements.get(element)) return;
      await Promise.race([
        customElements.whenDefined(element),
        new Promise<never>((_, reject) =>
          setTimeout(() => reject(new Error(`Die Erweiterung hat ihr Element „${element}“ nicht angemeldet.`)), REGISTER_TIMEOUT_MS),
        ),
      ]);
    })();
    p.catch(() => loaded.delete(url));
    loaded.set(url, p);
  }
  return p;
}

async function mountCustomElement(plugin: PluginInfo, target: HTMLElement, route: string): Promise<PluginView> {
  const ui = pluginUi(plugin);
  if (!ui) throw new Error('Die Erweiterung ist nicht aktiv oder liefert keine gültige Oberfläche.');
  try {
    await loadBundle(ui.url, ui.element);
  } catch (e) {
    if (e instanceof Error && e.message.startsWith('Die Erweiterung')) throw e;
    throw new Error('Die Oberfläche der Erweiterung konnte nicht geladen werden.');
  }
  const el = document.createElement(ui.element);
  el.setAttribute('route', route);
  target.replaceChildren(el);
  return {
    update: (r) => el.setAttribute('route', r),
    destroy: () => el.remove(),
  };
}
