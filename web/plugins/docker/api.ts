// Lesender Zugriff auf die Schnittstelle des Plugins. Es gibt bewusst nur GET.

export class PluginApiError extends Error {
  status: number;
  retryAfterMs?: number;
  constructor(status: number, message: string, retryAfterMs?: number) {
    super(message);
    this.status = status;
    this.retryAfterMs = retryAfterMs;
  }
}

// Ereignis, das das Element bei 401 an seinem Host sendet (bubbles, composed). PluginHost.svelte meldet dann ab.
export const UNAUTHORIZED_EVENT = 'nexos-unauthorized';

// Retry-After als Sekunden oder als HTTP-Datum. Ungültige Angaben ergeben undefined.
export function parseRetryAfter(v: string | null, now = Date.now()): number | undefined {
  if (!v) return undefined;
  const t = v.trim();
  if (/^\d+$/.test(t)) return Number(t) * 1000;
  const d = Date.parse(t);
  return Number.isNaN(d) ? undefined : Math.max(0, d - now);
}

function nice(msg: string): string {
  return msg ? msg.charAt(0).toUpperCase() + msg.slice(1) + (/[.!?]$/.test(msg) ? '' : '.') : '';
}

// Der Kern gibt apiBase vor. Alles außerhalb von /api/v1/plugins/ wird nicht angefragt.
const BASE = /^\/api\/v1\/plugins\/[a-z0-9][a-z0-9-]{0,31}$/;

export async function get<T>(apiBase: string, path: string, signal?: AbortSignal): Promise<T> {
  if (!BASE.test(apiBase) || !path.startsWith('/')) {
    throw new PluginApiError(0, 'Die Adresse der Schnittstelle ist ungültig.');
  }
  let res: Response;
  try {
    res = await fetch(apiBase + path, { method: 'GET', credentials: 'same-origin', signal });
  } catch (e) {
    if (signal?.aborted) throw e;
    throw new PluginApiError(0, 'Keine Verbindung zum Server.');
  }
  let data: any = null;
  try {
    data = await res.json();
  } catch {
    /* leere Antwort */
  }
  if (!res.ok) {
    const msg =
      res.status === 401
        ? 'Die Sitzung ist abgelaufen. Bitte neu anmelden.'
        : res.status === 429
          ? 'Zu viele Anfragen. Die Werte werden gleich erneut geladen.'
          : typeof data?.error === 'string' && data.error
          ? data.error
          : `Fehler ${res.status}`;
    const retry = res.status === 429 ? parseRetryAfter(res.headers.get('Retry-After')) : undefined;
    throw new PluginApiError(res.status, nice(msg), retry);
  }
  return data as T;
}
