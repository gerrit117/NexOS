// Entwicklungsseite für die Docker-Oberfläche. Nur für vite dev mit vite.docker-dev.config.ts,
// nie Teil des Release-Bundles (main.ts importiert diese Datei nicht).
// Zustand per Adresse: ?zustand=403|503|429|leer|lang|log1000, ?ansicht=containers|detail|logs.
import '../main';

const params = new URLSearchParams(location.search);
const zustand = params.get('zustand') ?? '';
const ansicht = params.get('ansicht') ?? '';

const lang = zustand === 'lang';
const nameOf = (n: string) => (lang ? n + '-mit-einem-wirklich-sehr-sehr-langen-namen-der-nicht-umbricht-' + 'x'.repeat(60) : n);
const jetzt = '2026-12-15T09:00:00Z';

const containers = [
  { name: nameOf('web'), id: 'a1b2c3d4e5f6', idFull: 'a1b2c3d4e5f6'.repeat(5).slice(0, 64), image: 'nginx:1.27', state: 'running', status: 'Up 3 hours', ports: [{ ip: '0.0.0.0', privatePort: 80, publicPort: 8080, type: 'tcp' }], networks: [{ name: 'bridge', ip: '172.17.0.2' }], mounts: [], created: jetzt, restartPolicy: 'unless-stopped' },
  { name: nameOf('datenbank'), id: 'b2c3d4e5f6a1', idFull: 'b2c3d4e5f6a1'.repeat(5).slice(0, 64), image: 'postgres:17', state: 'running', status: 'Up 3 hours', ports: [{ privatePort: 5432, type: 'tcp' }], networks: [{ name: 'bridge', ip: '172.17.0.3' }], mounts: [{ type: 'volume', name: 'pgdata', source: '/var/lib/docker/volumes/pgdata/_data', destination: '/var/lib/postgresql/data', rw: true }], created: jetzt },
  { name: nameOf('sicherung'), id: 'c3d4e5f6a1b2', idFull: 'c3d4e5f6a1b2'.repeat(5).slice(0, 64), image: 'alpine:3.21', state: 'exited', status: 'Exited (0) 2 days ago', ports: null, networks: null, mounts: null, created: jetzt },
];

const logText = (n: number) => Array.from({ length: n }, (_, i) => `2026-12-15T09:${String(Math.floor(i / 60) % 60).padStart(2, '0')}:${String(i % 60).padStart(2, '0')}Z Zeile ${i + 1}: Anfrage bearbeitet`).join('\n');

function daten(path: string): unknown {
  const leer = zustand === 'leer';
  if (path === '/info') return { name: 'nexos-dev-beispiel', version: '28.0.1', containers: leer ? { total: 0, running: 0, paused: 0, stopped: 0 } : { total: 3, running: 2, paused: 0, stopped: 1 }, images: leer ? 0 : 4, storageDriver: 'overlay2', rootDir: '/var/lib/docker' };
  if (path === '/containers') return leer ? null : containers;
  if (path === '/images') return leer ? null : [{ id: 'sha256:1111', idFull: 'sha256:' + '1'.repeat(64), tags: [nameOf('nginx') + ':1.27'], sizeBytes: 192 * 1024 ** 2, created: jetzt, inUse: true }, { id: 'sha256:2222', idFull: 'sha256:' + '2'.repeat(64), tags: null, sizeBytes: 8 * 1024 ** 2, created: jetzt, inUse: false }];
  if (path === '/networks') return leer ? null : [{ name: 'bridge', id: 'n1', idFull: 'n1', driver: 'bridge', subnets: [{ subnet: '172.17.0.0/16', gateway: '172.17.0.1' }], containers: [{ name: nameOf('web') }, { name: nameOf('datenbank') }] }];
  if (path === '/volumes') return leer ? null : [{ name: nameOf('pgdata'), driver: 'local', mountpoint: '/var/lib/docker/volumes/pgdata/_data', created: jetzt, sizeBytes: null }];
  const m = /^\/containers\/([^/]+)(\/stats|\/logs)?/.exec(path);
  if (m) {
    const c = containers.find((x) => x.idFull === decodeURIComponent(m[1])) ?? containers[0];
    if (m[2] === '/stats') return { id: c.id, cpuPercent: 12.4, memoryBytes: 180 * 1024 ** 2, memoryLimitBytes: 1024 ** 3, memoryPercent: 17.6, networkRxBytes: 5 * 1024 ** 2, networkTxBytes: 2 * 1024 ** 2, pids: 7 };
    if (m[2] === '/logs') { const n = zustand === 'log1000' ? 1000 : 20; return { id: c.id, tail: n, text: logText(n), truncated: n >= 1000 }; }
    return { ...c, env: ['PATH=/usr/local/bin:/usr/bin', 'POSTGRES_PASSWORD=***', 'DATABASE_URL=***', 'TZ=Europe/Berlin'], limits: { memoryBytes: 1024 ** 3, cpus: 1.5, cpuShares: 0, pidsLimit: 200 }, restartPolicy: 'unless-stopped', privileged: false, networkMode: 'bridge' };
  }
  return null;
}

const fehler: Record<string, [number, string]> = { '403': [403, 'kein Recht für Docker'], '503': [503, 'docker ist nicht erreichbar'], '429': [429, 'too many requests'] };

globalThis.fetch = async (input: RequestInfo | URL) => {
  const url = new URL(String(input), location.href);
  const path = url.pathname.replace(/^\/api\/v1\/plugins\/docker/, '');
  await new Promise((r) => setTimeout(r, 120));
  const f = fehler[zustand];
  if (f) return new Response(JSON.stringify({ error: f[1] }), { status: f[0], headers: { 'Content-Type': 'application/json', ...(f[0] === 429 ? { 'Retry-After': '30' } : {}) } });
  return new Response(JSON.stringify(daten(path)), { status: 200, headers: { 'Content-Type': 'application/json' } });
};

const toggles = document.getElementById('toggles')!;
for (const [z, label] of [['', 'Normal'], ['403', '403'], ['503', '503'], ['429', '429'], ['leer', 'Leer'], ['lang', 'Lange Namen'], ['log1000', '1000 Protokollzeilen']]) {
  const a = document.createElement('a');
  const q = new URLSearchParams(params);
  if (z) q.set('zustand', z); else q.delete('zustand');
  a.href = '?' + q.toString();
  a.textContent = label;
  if (z === zustand) a.setAttribute('aria-current', 'true');
  toggles.append(a);
}

const el = document.createElement('nexos-plugin-docker') as HTMLElement & { apiBase?: string };
el.apiBase = '/api/v1/plugins/docker';
el.addEventListener('nexos-unauthorized', () => console.log('Ereignis nexos-unauthorized empfangen'));
document.getElementById('host')!.append(el);

// Für Screenshots: Ansicht direkt ansteuern.
if (ansicht) {
  const klick = async (sel: string, text?: string) => {
    for (let i = 0; i < 50; i++) {
      const btns = Array.from(el.shadowRoot?.querySelectorAll<HTMLButtonElement>(sel) ?? []);
      const b = text ? btns.find((x) => x.textContent?.trim() === text) : btns[0];
      if (b) { b.click(); return; }
      await new Promise((r) => setTimeout(r, 50));
    }
  };
  (async () => {
    await klick('button.tab', 'Container');
    if (ansicht === 'detail' || ansicht === 'logs') await klick('button.link');
    document.body.dataset.bereit = 'ja';
  })();
} else {
  document.body.dataset.bereit = 'ja';
}
