import { defineConfig } from 'vite';
import { svelte } from '@sveltejs/vite-plugin-svelte';

// Baut das Oberflächenpaket des Docker-Plugins als eine einzige Datei (ES-Modul).
// Ergebnis: packaging/plugins/docker/ui/index.js. Der Kern liefert sie unter /plugins/docker/ui/index.js aus.
// Die Komponenten haben keine <style>-Blöcke: Unter style-src 'self' wäre ein <style>-Element blockiert.
// Die Stile kommen aus plugins/docker/styles.css und werden per adoptedStyleSheets gesetzt (shadowStyles.ts).
export default defineConfig({
  plugins: [svelte({ compilerOptions: { customElement: true, css: 'external' } })],
  build: {
    outDir: '../packaging/plugins/docker/ui',
    emptyOutDir: true,
    target: 'es2022',
    minify: true,
    cssCodeSplit: false,
    lib: { entry: 'plugins/docker/main.ts', formats: ['es'], fileName: () => 'index.js' },
    rollupOptions: { output: { inlineDynamicImports: true } },
  },
});
