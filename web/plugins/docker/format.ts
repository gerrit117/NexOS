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

// Geheimnisse maskiert allein der Server (MaskEnv in internal/dockerplugin/read.go) mit ***.
// Die Oberfläche gibt jeden Wert unverändert aus und markiert nur, was der Server als *** liefert.
const SERVER_MASK = '***';

export type EnvEntry = { name: string; value: string; secret: boolean };

export function maskEnv(entry: string): EnvEntry {
  const i = entry.indexOf("=");
  const name = i < 0 ? entry : entry.slice(0, i);
  const value = i < 0 ? "" : entry.slice(i + 1);
  return { name, value, secret: value === SERVER_MASK };
}

export function clampPercent(p: number | null | undefined): number {
  return p == null || !Number.isFinite(p) ? 0 : Math.max(0, Math.min(100, p));
}

export function appKind(image:string) {
  const name=image.split('@')[0].split('/').pop()?.split(':')[0] || '';
  if (['nginx','httpd','caddy','traefik'].includes(name)) return 'web';
  if (['redis','postgres','mysql','mariadb','mongo'].includes(name)) return 'database';
  if (['jellyfin','plex','emby'].includes(name)) return 'media';
  return 'box';
}

export function webTarget(ports:Port[]|null, preference:string|undefined, hostname:string) {
  const available=(ports??[]).filter(p=>p.type==='tcp' && p.publicPort && Number.isInteger(p.publicPort) && p.publicPort>0 && p.publicPort<=65535);
  const explicit=/^(https?):([1-9][0-9]{0,4})$/.exec(preference||'');
  if(preference&&!explicit)return;
  const port=explicit?available.find(p=>p.publicPort===Number(explicit[2])):
    [443,80,8443,8080,3000,8096].map(n=>available.find(p=>p.privatePort===n)).find(Boolean);
  if(!port)return;
  const scheme=explicit?.[1]??([443,8443].includes(port.privatePort)?'https':'http');
  const local=port.ip==='127.0.0.1'||port.ip==='::1';
  if(!local && !['0.0.0.0','::',hostname].includes(port.ip||''))return;
  return {local,url:scheme+'://'+(local?'127.0.0.1':hostname)+':'+port.publicPort+'/'};
}
