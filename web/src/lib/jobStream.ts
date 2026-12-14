import { api, ApiError, type Job } from './api';

export type StreamState = 'live' | 'reconnecting' | 'denied';

// openJobStream hält eine SSE-Verbindung zu /api/v1/jobs/events offen.
// EventSource meldet keine Statuscodes: bei Fehlern wird per api() geprüft,
// ob 401/403 vorliegt; sonst Neuaufbau mit Backoff (1 s … 30 s).
export function openJobStream(opts: {
  onjob: (j: Job) => void;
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
    es = new EventSource('/api/v1/jobs/events');
    es.addEventListener('open', () => {
      delay = 1000;
      opts.onstate('live');
      opts.onresync().catch(() => {}); // verpasste Ereignisse nachholen
    });
    es.addEventListener('job', (ev) => {
      try {
        opts.onjob(JSON.parse((ev as MessageEvent).data));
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
        await api('GET', '/jobs?limit=1');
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
