// Nur für `npm run dev:mock` (NEXOS_MOCK=1): Mock der Erweiterungs-Endpunkte ohne Backend.
// Wird ausschließlich von vite.config.ts im Dev-Server geladen und gehört nie zum Produktionsbuild.
import type { Plugin } from 'vite';

type MockPlugin = {
  name: string;
  title: string;
  version: string;
  apiVersion: number;
  verified: boolean;
  state: 'aktiv' | 'deaktiviert' | 'fehler' | 'inkompatibel';
  message: string;
  permissions: { id: string; title: string }[];
  nav: { label: string; path: string }[];
};

const plugins: MockPlugin[] = [
  {
    name: 'docker',
    title: 'Docker-Verwaltung',
    version: '0.1.0',
    apiVersion: 1,
    verified: true,
    state: 'aktiv',
    message: '',
    permissions: [
      { id: 'docker.read', title: 'Container und Images ansehen' },
      { id: 'docker.manage', title: 'Container starten, stoppen und anlegen' },
      { id: 'docker.expert', title: 'Erweiterte Einstellungen für Container' },
    ],
    nav: [
      { label: 'Container', path: '/containers' },
      { label: 'Netzwerke', path: '/netzwerke' },
    ],
  },
  {
    name: 'dritthersteller',
    title: 'Beispiel eines Drittanbieters',
    version: '2.3.1',
    apiVersion: 1,
    verified: false,
    state: 'deaktiviert',
    message: '',
    permissions: [
      { id: 'dritt.read', title: 'Daten lesen' },
      { id: 'dritt.write', title: 'Dateien auf dem Server ändern' },
    ],
    nav: [{ label: 'Drittanbieter', path: '/' }],
  },
  {
    name: 'kaputt',
    title: 'Defekte Erweiterung',
    version: '0.4.0',
    apiVersion: 1,
    verified: true,
    state: 'fehler',
    message: 'Der Dienst der Erweiterung startet nicht: Der Socket /run/nexos/plugins/kaputt.sock ist nicht erreichbar.',
    permissions: [],
    nav: [],
  },
  {
    name: 'zu-neu',
    title: 'Zu neue Erweiterung',
    version: '5.0.0',
    apiVersion: 2,
    verified: true,
    state: 'inkompatibel',
    message: 'Die Erweiterung verlangt Schnittstellenversion 2. Diese Installation unterstützt Version 1.',
    permissions: [{ id: 'zuneu.read', title: 'Alles lesen' }],
    nav: [],
  },
];

const find = (name: string) => plugins.find((p) => p.name === name);
const elementOf = (name: string) => `nexos-demo-${name}`;

function wire(p: MockPlugin) {
  const withUi = p.state === 'aktiv' || p.state === 'deaktiviert';
  return {
    name: p.name,
    title: p.title,
    version: p.version,
    apiVersion: p.apiVersion,
    verified: p.verified,
    state: p.state,
    message: p.message,
    permissions: p.permissions,
    ui: withUi ? { nav: p.nav, bundle: 'demo.js', element: elementOf(p.name) } : null,
  };
}

// Beispiel-Bundle: ein Custom Element mit Shadow DOM, nur textContent, Aufruf über window.nexos.pluginFetch.
function bundle(name: string): string {
  return `const NAME = ${JSON.stringify(name)};
class Demo extends HTMLElement {
  static get observedAttributes() { return ['route']; }
  connectedCallback() {
    if (this.root) return;
    this.root = this.attachShadow({ mode: 'open' });
    const sheet = new CSSStyleSheet();
    sheet.replaceSync(
      ':host{display:block;color:var(--nx-ink)}' +
      '.box{background:var(--nx-panel);border:1px solid var(--nx-line);border-radius:var(--nx-radius);padding:18px;display:flex;flex-direction:column;gap:10px}' +
      'h2{margin:0;font-size:14px}' +
      'p{margin:0}.muted{color:var(--nx-muted);font-size:12px}'
    );
    this.root.adoptedStyleSheets = [sheet];
    const box = document.createElement('div');
    box.className = 'box';
    this.h = document.createElement('h2');
    this.route = document.createElement('p');
    this.route.className = 'muted';
    this.out = document.createElement('p');
    box.append(this.h, this.route, this.out);
    this.root.append(box);
    this.render();
    this.load();
  }
  attributeChangedCallback() { if (this.root) this.render(); }
  render() {
    this.h.textContent = 'Beispielseite der Erweiterung „' + NAME + '“';
    this.route.textContent = 'Unterseite: ' + (this.getAttribute('route') || '/');
  }
  async load() {
    this.out.textContent = 'Lädt …';
    try {
      const res = await window.nexos.pluginFetch(NAME, '/hello');
      const data = await res.json();
      this.out.textContent = data.message || data.error || 'Keine Antwort.';
    } catch (e) {
      this.out.textContent = 'Fehler: ' + e.message;
    }
  }
}
customElements.define(${JSON.stringify(elementOf(name))}, Demo);
`;
}

export function nexosDevMock(): Plugin {
  return {
    name: 'nexos-dev-mock',
    apply: 'serve',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const url = new URL(req.url ?? '/', 'http://localhost');
        const path = url.pathname;
        const method = req.method ?? 'GET';
        const json = (status: number, body: unknown) => {
          res.statusCode = status;
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          res.end(JSON.stringify(body));
        };

        // Anmeldung und Benutzer: nur das Nötigste, damit die Oberfläche ohne Backend startet.
        if (path === '/api/v1/setup/status') return json(200, { needsSetup: false });
        if (path === '/api/v1/me') {
          return json(200, {
            id: 1, username: 'demo', isAdmin: true, advanced: true, permissions: [], twoFactor: false, recoveryCodesLeft: 0,
          });
        }
        if (path === '/api/v1/auth/logout') return json(200, {});

        if (path === '/api/v1/plugins' && method === 'GET') return json(200, plugins.map(wire));
        if (path === '/api/v1/plugins/rescan' && method === 'POST') return json(200, { ok: true });

        const toggle = /^\/api\/v1\/plugins\/([a-z0-9-]+)\/(enable|disable)$/.exec(path);
        if (toggle && method === 'POST') {
          const p = find(toggle[1]);
          if (!p) return json(404, { error: 'unbekannte Erweiterung' });
          if (toggle[2] === 'disable') {
            if (p.state === 'aktiv') p.state = 'deaktiviert';
            return json(200, wire(p));
          }
          if (p.state === 'inkompatibel') return json(409, { error: 'Die Erweiterung ist nicht mit dieser Schnittstellenversion kompatibel' });
          if (p.state === 'fehler') return json(502, { error: 'Der Dienst der Erweiterung ist nicht erreichbar' });
          p.state = 'aktiv';
          return json(200, wire(p));
        }

        const api = /^\/api\/v1\/p\/([a-z0-9-]+)\/hello$/.exec(path);
        if (api && method === 'GET') {
          const p = find(api[1]);
          if (!p || p.state !== 'aktiv') return json(404, { error: 'Erweiterung nicht aktiv' });
          return json(200, { message: `Hallo aus dem Mock-Backend von „${p.title}“.` });
        }

        const ui = /^\/plugins\/([a-z0-9-]+)\/ui\/demo\.js$/.exec(path);
        if (ui && method === 'GET') {
          const p = find(ui[1]);
          if (!p || p.state !== 'aktiv') {
            res.statusCode = 404;
            return res.end('nicht gefunden');
          }
          res.setHeader('Content-Type', 'text/javascript; charset=utf-8');
          return res.end(bundle(p.name));
        }

        // Alles andere unter /api gibt es im Mock nicht. Kein Weiterreichen an den Proxy.
        if (path.startsWith('/api/')) return json(404, { error: 'Im Mock nicht vorhanden' });
        next();
      });
    },
  };
}
