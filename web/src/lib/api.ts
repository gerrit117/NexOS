export class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

function nice(msg: string): string {
  return msg ? msg.charAt(0).toUpperCase() + msg.slice(1) + (/[.!?]$/.test(msg) ? '' : '.') : '';
}

export async function api<T = unknown>(method: string, path: string, body?: unknown): Promise<T> {
  const res = await fetch('/api/v1' + path, {
    method,
    credentials: 'same-origin',
    headers: body !== undefined ? { 'Content-Type': 'application/json' } : undefined,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
  let data: any = null;
  try {
    data = await res.json();
  } catch {
    /* leere Antwort */
  }
  if (!res.ok) {
    throw new ApiError(res.status, nice(data?.error ?? `Fehler ${res.status}`));
  }
  return data as T;
}

export type Me = {
  id: number;
  username: string;
  isAdmin: boolean;
  advanced: boolean;
  permissions: string[];
  twoFactor: boolean;
  recoveryCodesLeft: number;
};

export type LoginResult = { ok?: boolean; twoFactorRequired?: boolean; challenge?: string };

export type TwoFASetup = { secret: string; uri: string; qr: string };

export type BrokerState = { reachable: boolean; version?: string; error?: string };

export type Status = {
  broker?: BrokerState;
  hostname: string;
  os: string;
  kernel: string;
  uptimeSeconds: number;
  cpuCount: number;
  cpuPercent: number;
  load: [number, number, number];
  memTotal: number;
  memAvailable: number;
  diskTotal: number;
  diskFree: number;
  collectedAt: string;
  temps?: TempSensor[] | null; // leer = keine Sensoren erkannt
  net?: NetStatus | null;
};

export type AuditEntry = {
  id: number;
  time: string;
  username: string;
  action: string;
  target: string;
  result: string;
  ip: string;
  detail: string;
};

export type Perm = { id: string; label: string; description: string };

export type UserRow = {
  id: number;
  username: string;
  isAdmin: boolean;
  disabled: boolean;
  permissions: string[];
  createdAt: string;
  twoFactor: boolean;
};

export const PERM = {
  plugins: 'plugins.read',
  managePlugins: 'plugins.manage',
  storage: 'storage.read',
  status: 'system.status.read',
  audit: 'audit.read',
  services: 'system.services.manage',
  fritzbox: 'fritzbox.read',
  jobs: 'jobs.read',
  jobsManage: 'jobs.manage',
  notifications: 'notifications.read',
  notificationsManage: 'notifications.manage',
} as const;

export type NotificationSeverity = 'info' | 'warning' | 'critical';

// Meldung: Zeitfelder sind ISO-Strings; fehlt ein Feld, ist es leer (nicht bestätigt / nicht behoben).
export type Notification = {
  id: number;
  key: string;
  severity: NotificationSeverity;
  resource: string;
  title: string;
  diagnosis: string;
  recommendation: string;
  count: number;
  first_seen: string;
  last_seen: string;
  acked_at?: string;
  acked_by?: string;
  resolved_at?: string;
};

export type NotificationSummary = { active: number; unacked_critical: number; warnings: number };

// Schweregrad nie nur über Farbe: immer Text und Symbol.
export const SEVERITY: Record<string, { label: string; icon: string; badge: string; rank: number }> = {
  info: { label: 'Hinweis', icon: 'ⓘ', badge: '', rank: 1 },
  warning: { label: 'Warnung', icon: '▲', badge: 'warn', rank: 2 },
  critical: { label: 'Kritisch', icon: '✖', badge: 'bad', rank: 3 },
};

// Ein Zeitfeld gilt nur als gesetzt, wenn es nicht leer und kein Null-Datum ist.
export const hasTime = (s?: string | null) => !!s && !s.startsWith('0001-');

// Aktiv: Ursache besteht noch, oder kritisch und noch unbestätigt (bleibt sichtbar, siehe ADR 0003).
export const notifIsActive = (n: Notification) =>
  !hasTime(n.resolved_at) || (n.severity === 'critical' && !hasTime(n.acked_at));

export function celsius(n: number): string {
  if (!Number.isFinite(n)) return 'nicht verfügbar';
  return `${n.toLocaleString('de-DE', { minimumFractionDigits: 1, maximumFractionDigits: 1 })} °C`;
}

export type TempSensor = { name: string; celsius: number };
export type NetIface = { name: string; rx_rate: number; tx_rate: number; rx_total: number; tx_total: number };
export type NetStatus = { rates_known: boolean; ifaces: NetIface[] };

export type JobState = 'paused' | 'pausing' | 'canceling' | 'queued' | 'running' | 'done' | 'failed' | 'canceled';

// Job: progress 0..100; started_at/finished_at fehlen, solange nicht gesetzt (omitzero).
export type Job = {
  id: number;
  kind: string;
  state: JobState;
  waitingRelease?: boolean;
  scheduled?: boolean;
  resumable?: boolean;
  needs_decision?: boolean;
  progress: number;
  message: string;
  error?: string;
  user_id?: number;
  created_at: string;
  started_at?: string;
  finished_at?: string;
};

export const JOB_STATE: Record<string, { label: string; badge: string }> = {
  paused: { label: 'Pausiert', badge: 'warn' },
  pausing: { label: 'Pausiert gleich', badge: '' },
  canceling: { label: 'Wird abgebrochen', badge: '' },
  queued: { label: 'Wartet', badge: '' },
  running: { label: 'Läuft', badge: 'good' },
  done: { label: 'Fertig', badge: 'good' },
  failed: { label: 'Fehlgeschlagen', badge: 'bad' },
  canceled: { label: 'Abgebrochen', badge: 'warn' },
};

export const jobDone = (j: Job) => j.state === 'done' || j.state === 'failed' || j.state === 'canceled';
export const jobPct = (j: Job) => Math.max(0, Math.min(100, Math.round(j.progress)));

// Sicherung: sources = "system", "tls", "packages" oder "data/<Ordner>"; exclude = "<Ordner>/<Muster>".
export type BackupProfile = { name: string; sources: string[]; exclude: string[]; target: string };
// free: freie Bytes, 0 = unbekannt; onSystemDisk: liegt auf dem Systemdatenträger;
// marked: ein Admin hat das Ziel (Datei .nexos-target) für neue Archive freigegeben. Ein vorhandenes Archiv geht auch ohne.
export type BackupTarget = { name: string; hasArchive: boolean; marked: boolean; free: number; onSystemDisk: boolean };
export type BackupOptions = { data: string[]; targets: BackupTarget[]; available: boolean };
// So kommt es vom Server: exclude (und sources) können null sein, die Seite macht beim Laden Listen daraus.
export type BackupProfileWire = Omit<BackupProfile, 'sources' | 'exclude'> & { sources: string[] | null; exclude: string[] | null };
export type BackupOverview = { profiles: BackupProfileWire[] | null; options: BackupOptions };
export type BackupRun = { id: number };

export type RouterStatus = {
  model: string;
  firmware: string;
  uptime: number;
  access_type: string;
  link_status: string;
  connected: boolean;
  external_ipv4: string;
  external_ipv6: string;
  ipv6_prefix: string;
  up_max_kbit: number;
  down_max_kbit: number;
};

export type RouterHost = {
  name: string;
  ip: string;
  mac?: string;
  link?: 'lan' | 'wlan' | '';
  active: boolean;
  prev_ip?: string;
  ip_changed_at?: number;
};

export type RouterTraffic = {
  send_rate: number;
  receive_rate: number;
  total_sent: number;
  total_received: number;
  rates_known: boolean; // false: noch keine verlässliche Rate (z. B. erste Messung)
  totals: boolean; // false: keine verlässlichen Gesamtzähler
};

export type RouterPort = {
  description: string;
  protocol: string;
  external_port: number;
  internal_port: number;
  internal_host: string;
  remote_host?: string;
  enabled: boolean;
};

export type RouterProbe = { pin_sha256: string; subject: string; not_after: number };

export function fingerprint(hex: string): string {
  return (hex.toUpperCase().match(/../g) ?? []).join(':');
}

export function kbit(n: number): string {
  return n >= 1000 ? `${(n / 1000).toLocaleString('de-DE', { maximumFractionDigits: 1 })} Mbit/s` : `${n} kbit/s`;
}

export function can(me: Me | null, perm: string): boolean {
  return !!me && (me.isAdmin || me.permissions.includes(perm));
}

export function bytes(n: number): string {
  const u = ['B', 'KB', 'MB', 'GB', 'TB', 'PB'];
  let i = 0;
  while (n >= 1024 && i < u.length - 1) {
    n /= 1024;
    i++;
  }
  const digits = i === 0 ? 0 : n < 10 ? 1 : 0;
  return `${n.toLocaleString('de-DE', { minimumFractionDigits: digits, maximumFractionDigits: digits })} ${u[i]}`;
}

export function duration(sec: number): string {
  const d = Math.floor(sec / 86400);
  const h = Math.floor((sec % 86400) / 3600);
  const m = Math.floor((sec % 3600) / 60);
  if (d > 0) return `${d} T ${h} Std`;
  if (h > 0) return `${h} Std ${m} Min`;
  return `${m} Min`;
}

export function dateTime(iso: string): string {
  return new Date(iso).toLocaleString('de-DE', { dateStyle: 'short', timeStyle: 'medium' });
}
