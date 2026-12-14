import { api, ApiError, type Notification } from './api';

export type StreamState = 'live' | 'reconnecting' | 'denied';

// openNotificationStream hält eine SSE-Verbindung zu /api/v1/notifications/events offen
// (gleiches Muster wie jobStream.ts). EventSource meldet keine Statuscodes: Bei Fehlern wird
// per api() geprüft, ob 401/403 vorliegt; sonst Neuaufbau mit Backoff (1 s … 30 s).
export function openNotificationStream(opts: {
  onnotification: (n: Notification) => void;
  onstate: (s: StreamState) => void;
  onresync: () => Promise<void>;
  onunauthorized: () => void;
}): () => void {
  let es: EventSource | null = null;
  let timer: ReturnType<typeof setTimeout> | undefined;
  let delay = 1000;
  let stopped = false;

  const connect = () => {
    if (stopped) return;
    es = new EventSource('/api/v1/notifications/events');
    es.addEventListener('open', () => {
      delay = 1000;
      opts.onstate('live');
      opts.onresync().catch(() => {}); // verpasste Ereignisse nachholen
    });
    es.addEventListener('notification', (ev) => {
      try {
        opts.onnotification(JSON.parse((ev as MessageEvent).data));
      } catch {
        /* kaputtes Ereignis ignorieren */
      }
    });
    es.addEventListener('error', async () => {
      es?.close();
      es = null;
      if (stopped) return;
      opts.onstate('reconnecting');
      try {
        await api('GET', '/notifications/summary');
      } catch (e) {
        if (e instanceof ApiError && e.status === 401) {
          stopped = true;
          opts.onunauthorized();
          return;
        }
        if (e instanceof ApiError && e.status === 403) {
          stopped = true;
          opts.onstate('denied');
          return;
        }
      }
      if (stopped) return;
      clearTimeout(timer);
      timer = setTimeout(connect, delay);
      delay = Math.min(delay * 2, 30000);
    });
  };

  const onVis = () => {
    if (document.visibilityState === 'visible' && !es && !stopped) {
      clearTimeout(timer);
      delay = 1000;
      connect();
    }
  };
  document.addEventListener('visibilitychange', onVis);
  connect();

  return () => {
    stopped = true;
    clearTimeout(timer);
    es?.close();
    es = null;
    document.removeEventListener('visibilitychange', onVis);
  };
}
