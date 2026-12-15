import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { defineConfig, type Plugin } from 'vite';
import { svelte } from '@sveltejs/vite-plugin-svelte';

// S6: emptyOutDir leert dist vollständig, damit keine alten Assets mit Hash liegen bleiben.
// Die in git verfolgte leere dist/.gitkeep wird danach wieder angelegt, damit git status sauber bleibt.
function keepGitkeep(): Plugin {
  return {
    name: 'nexos-keep-gitkeep',
    apply: 'build',
    closeBundle() {
      writeFileSync(join(import.meta.dirname, 'dist', '.gitkeep'), '');
    },
  };
}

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
  plugins: [svelte(), keepGitkeep()],
  server: { host: '127.0.0.1', proxy },
  preview: { host: '127.0.0.1', proxy, headers },
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    assetsDir: 'assets',
    assetsInlineLimit: 0,
  },
});
