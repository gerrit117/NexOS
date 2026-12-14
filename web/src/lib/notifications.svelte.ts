import { api, ApiError, type Notification, type NotificationSummary } from './api';
import { openNotificationStream, type StreamState } from './notificationStream';

// Gemeinsamer Zustand für Glocke, Meldungsseite und Hinweisband im Cockpit.
// Wird von der Shell gestartet (nur mit Recht notifications.read) und beim Verlassen beendet.
class NotificationStore {
  items = $state<Record<number, Notification>>({});
  summary = $state<NotificationSummary | null>(null);
  loaded = $state(false);
  error = $state('');
  live = $state<StreamState>('reconnecting');

  private unauth: () => void = () => {};
  private summaryBusy = false;
  private summaryAgain = false;

  private reset() {
    this.items = {};
    this.summary = null;
    this.loaded = false;
    this.error = '';
    this.live = 'reconnecting';
  }

  private fail(e: unknown) {
    if (e instanceof ApiError && e.status === 401) this.unauth();
    else if (e instanceof ApiError && e.status === 403) this.error = 'Dir fehlt das Recht, Meldungen zu sehen.';
    else this.error = (e as Error).message;
  }

  // Liste und Zähler komplett neu holen (beim Start und nach jedem Wiederverbinden).
  async reload() {
    try {
      const [arr, sum] = await Promise.all([
        api<Notification[]>('GET', '/notifications?' + new URLSearchParams({ state: 'all', limit: '200' })),
        api<NotificationSummary>('GET', '/notifications/summary'),
      ]);
      this.items = Object.fromEntries((arr ?? []).map((n) => [n.id, n]));
      this.summary = sum;
      this.error = '';
    } catch (e) {
      this.fail(e);
    } finally {
      this.loaded = true;
    }
  }

  // Nur den Zähler; gleichzeitige Aufrufe werden zusammengefasst.
  async loadSummary() {
    if (this.summaryBusy) {
      this.summaryAgain = true;
      return;
    }
    this.summaryBusy = true;
    try {
      do {
        this.summaryAgain = false;
        this.summary = await api<NotificationSummary>('GET', '/notifications/summary');
      } while (this.summaryAgain);
    } catch (e) {
      if (e instanceof ApiError && e.status === 401) this.unauth();
    } finally {
      this.summaryBusy = false;
    }
  }

  // Nach erfolgreichem Bestätigen sofort anzeigen; das SSE-Ereignis überschreibt es danach.
  applyAck(id: number, by: string) {
    const n = this.items[id];
    if (n) this.items = { ...this.items, [id]: { ...n, acked_at: new Date().toISOString(), acked_by: by } };
    void this.loadSummary();
  }

  start(onunauthorized: () => void): () => void {
    this.reset();
    this.unauth = onunauthorized;
    void this.reload();
    const stop = openNotificationStream({
      onnotification: (n) => {
        this.items = { ...this.items, [n.id]: n };
        void this.loadSummary();
      },
      onstate: (s) => (this.live = s),
      onresync: () => this.reload(),
      onunauthorized,
    });
    // Sicherheitsnetz, falls ein Ereignis verloren geht.
    const t = setInterval(() => void this.loadSummary(), 30000);
    return () => {
      clearInterval(t);
      stop();
      this.reset();
    };
  }
}

export const notifications = new NotificationStore();
