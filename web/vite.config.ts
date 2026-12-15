import { defineConfig } from 'vite';
import { svelte } from '@sveltejs/vite-plugin-svelte';

// Nur für Entwicklung/Vorschau: leitet /api an einen laufenden nexos-web weiter.
// Das ausgelieferte Produkt nutzt das nicht, dort liefert nexos-web alles selbst aus.
const apiTarget = process.env.NEXOS_API ?? 'https://127.0.0.1:8443';
const proxy = {
  '/api': { target: apiTarget, secure: false },
  '/plugins': { target: apiTarget, secure: false },
};
// Dieselbe Sicherheitsrichtlinie wie in internal/api/server.go, damit die Vorschau aussagekräftig ist.
const headers = {
  'Content-Security-Policy':
    "default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; connect-src 'self'; object-src 'none'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'",
};

export default defineConfig({
  plugins: [svelte()],
  server: { host: '127.0.0.1', proxy },
  preview: { host: '127.0.0.1', proxy, headers },
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    assetsDir: 'assets',
    assetsInlineLimit: 0,
  },
});
