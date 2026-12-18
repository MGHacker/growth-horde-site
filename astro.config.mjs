// Configuration Astro : sortie 100 % statique, URL sans slash final.
import { defineConfig } from 'astro/config';
import typoFr from './src/lib/typo-fr.mjs';

export default defineConfig({
  site: 'https://growth-horde.com',
  trailingSlash: 'never',
  output: 'static',
  build: {
    format: 'file',
    // CSS inline dans chaque page : aucune feuille bloquante, meilleur LCP mobile.
    inlineStylesheets: 'always',
    assets: '_assets',
  },
  compressHTML: true,
  devToolbar: { enabled: false },
  // Espaces fines insécables devant ? ! ; : dans le HTML final.
  integrations: [typoFr()],
  vite: {
    build: {
      // Aucun script inline : la CSP n'autorise que des fichiers.
      assetsInlineLimit: 0,
    },
  },
});
