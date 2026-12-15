import { defineConfig } from 'vite';
import { svelte } from '@sveltejs/vite-plugin-svelte';

// Nur Entwicklung: Startet die Entwicklungsseite der Docker-Oberfläche mit festen Beispieldaten.
// Aufruf: node node_modules/vite/bin/vite.js --config vite.docker-dev.config.ts
// Kein build-Abschnitt: Das Release-Bundle entsteht ausschließlich mit vite.docker.config.ts aus main.ts.
// Dieselbe CSP wie im Kern, damit CSP-Verstöße hier sichtbar werden.
export default defineConfig({
  root: 'plugins/docker/dev',
  plugins: [svelte({ compilerOptions: { customElement: true, css: 'external' } })],
  server: {
    host: '127.0.0.1',
    port: 5180,
    strictPort: true,
    fs: { allow: ['..'] },
    headers: {
      'Content-Security-Policy':
        "default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; connect-src 'self' ws://127.0.0.1:5180; object-src 'none'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'",
    },
  },
});
