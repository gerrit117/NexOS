// Hilfsfunktion für Plugin-Oberflächen: window.nexos.pluginFetch(name, path, init).
//
// Ein Plugin-Bundle ruft damit sein eigenes Backend unter /api/v1/p/<name>/… auf. Die Funktion arbeitet wie fetch und gibt
// eine Response zurück, übernimmt aber die Regeln der Oberfläche:
//  - Sitzung per Cookie (credentials 'same-origin'), nur gleicher Ursprung; das Plugin sieht kein Sitzungstoken.
//  - CSRF: nexos-web lehnt verändernde Anfragen ab, die nicht vom gleichen Ursprung kommen oder bei vorhandenem Body kein
//    application/json senden. Der Browser setzt Origin und Sec-Fetch-Site selbst; ein String-Body bekommt hier automatisch
//    Content-Type: application/json, sofern das Plugin keinen anderen Typ setzt (der Server lehnt andere Typen ab).
//  - Der Pfad wird geprüft (beginnt mit /, keine „..“-Segmente, kein Wechsel in andere API-Bereiche).
//  - Antwort 401: Die Oberfläche meldet den Nutzer ab (Ereignis „nexos:unauthorized“).
//
// Beispiel im Plugin:
//   const res = await window.nexos.pluginFetch('docker', '/containers?all=1');
//   const liste = await res.json();

import { validPluginName } from './plugins.svelte';

export type NexosHost = {
  /** Version dieser Hilfsschnittstelle. Innerhalb einer Hauptversion nur additive Änderungen. */
  apiVersion: 1;
  pluginFetch(name: string, path: string, init?: RequestInit): Promise<Response>;
};

declare global {
  interface Window {
    nexos: NexosHost;
  }
}

export const UNAUTHORIZED_EVENT = 'nexos:unauthorized';

const SEGMENT_RE = /^[A-Za-z0-9._~%@:+-]+$/;

function buildUrl(name: string, path: string): string {
  if (!validPluginName(name)) throw new TypeError('Ungültiger Plugin-Name.');
  const q = path.indexOf('?');
  const pathname = q < 0 ? path : path.slice(0, q);
  const query = q < 0 ? '' : path.slice(q);
  if (!pathname.startsWith('/') || /[\s#\\]/.test(path) || /%2[ef]/i.test(pathname)) throw new TypeError('Ungültiger Plugin-Pfad.');
  const segments = pathname.slice(1).split('/');
  const last = segments.length - 1;
  for (const [i, s] of segments.entries()) {
    if (s === '' && i === last) continue; // abschließender Schrägstrich oder reiner Wurzelpfad
    if (!SEGMENT_RE.test(s) || s === '.' || s === '..') throw new TypeError('Ungültiger Plugin-Pfad.');
  }
  return `/api/v1/p/${name}${pathname}${query}`;
}

export async function pluginFetch(name: string, path: string, init: RequestInit = {}): Promise<Response> {
  const url = buildUrl(name, path);
  const headers = new Headers(init.headers);
  if (typeof init.body === 'string' && !headers.has('Content-Type')) headers.set('Content-Type', 'application/json');
  const res = await fetch(url, { ...init, headers, credentials: 'same-origin', mode: 'same-origin' });
  if (res.status === 401) window.dispatchEvent(new CustomEvent(UNAUTHORIZED_EVENT));
  return res;
}

export function installNexosHost() {
  const host: NexosHost = Object.freeze({ apiVersion: 1 as const, pluginFetch });
  Object.defineProperty(window, 'nexos', { value: host, writable: false, configurable: false });
}
