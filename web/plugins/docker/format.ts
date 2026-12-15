// Reine Hilfsfunktionen ohne Abhängigkeit zu Svelte, damit sie sich mit node --test prüfen lassen.
import type { Port } from './types';

const nf = new Intl.NumberFormat('de-DE', { maximumFractionDigits: 1 });

export function formatBytes(n: number | null | undefined): string {
  if (n == null || !Number.isFinite(n) || n < 0) return '–';
  const units = ['B', 'KiB', 'MiB', 'GiB', 'TiB'];
  let v = n;
  let i = 0;
  while (v >= 1024 && i < units.length - 1) {
    v /= 1024;
    i++;
  }
  return `${i === 0 ? String(Math.round(v)) : nf.format(v)} ${units[i]}`;
}

export function formatPercent(p: number | null | undefined): string {
  return p == null || !Number.isFinite(p) ? '–' : `${nf.format(p)} %`;
}

export function formatDate(iso: string | null | undefined): string {
  if (!iso) return '–';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '–';
  return d.toLocaleString('de-DE', { dateStyle: 'medium', timeStyle: 'short' });
}

export type Tone = 'ok' | 'warn' | 'bad' | 'muted';

export function stateInfo(state: string): { label: string; tone: Tone } {
  switch (state) {
    case 'running':
      return { label: 'Läuft', tone: 'ok' };
    case 'paused':
      return { label: 'Pausiert', tone: 'warn' };
    case 'restarting':
      return { label: 'Startet neu', tone: 'warn' };
    case 'removing':
      return { label: 'Wird entfernt', tone: 'warn' };
    case 'created':
      return { label: 'Erstellt', tone: 'muted' };
    case 'exited':
      return { label: 'Beendet', tone: 'muted' };
    case 'dead':
      return { label: 'Defekt', tone: 'bad' };
    default:
      return { label: state || 'Unbekannt', tone: 'muted' };
  }
}

export function portText(p: Port): string {
  if (!p.publicPort) return `${p.privatePort}/${p.type}`;
  return `${p.ip ? p.ip + ':' : ''}${p.publicPort} → ${p.privatePort}/${p.type}`;
}

// Umgebungsvariablen können Geheimnisse enthalten. Deren Wert wird nie angezeigt, auch nicht auf Klick.
// Lieber zu viel maskieren als zu wenig: Der Name entscheidet, bei URLs mit Zugangsdaten auch der Wert.
const SECRET_NAME = /(PASS|SECRET|TOKEN|KEY|CRED|AUTH|PRIVATE|COOKIE|SESSION|SIGNATURE|SALT|CERT)/i;
const URL_WITH_CREDENTIALS = /:\/\/[^/\s:@]+:[^/\s@]*@/;
export const MASK = '••••••••';

export type EnvEntry = { name: string; value: string; secret: boolean };

export function maskEnv(entry: string): EnvEntry {
  const i = entry.indexOf('=');
  const name = i < 0 ? entry : entry.slice(0, i);
  const value = i < 0 ? '' : entry.slice(i + 1);
  const secret = SECRET_NAME.test(name) || URL_WITH_CREDENTIALS.test(value);
  return { name, value: secret && value !== '' ? MASK : value, secret };
}

export function clampPercent(p: number | null | undefined): number {
  return p == null || !Number.isFinite(p) ? 0 : Math.max(0, Math.min(100, p));
}
