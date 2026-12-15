// Lesender Zugriff auf die Schnittstelle des Plugins. Es gibt bewusst nur GET.

export class PluginApiError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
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
        : typeof data?.error === 'string' && data.error
          ? data.error
          : `Fehler ${res.status}`;
    throw new PluginApiError(res.status, nice(msg));
  }
  return data as T;
}
