import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';

const rootDir = path.dirname(fileURLToPath(import.meta.url));

function syncRootPortraitPlugin(): Plugin {
  const syncPortrait = () => {
    const rootPhoto = path.resolve(rootDir, 'formal profile.jpeg');
    const publicPhoto = path.resolve(rootDir, 'public', 'formal profile.jpeg');
    if (fs.existsSync(rootPhoto)) {
      fs.mkdirSync(path.dirname(publicPhoto), { recursive: true });
      const rootStat = fs.statSync(rootPhoto);
      const publicExists = fs.existsSync(publicPhoto);
      const publicStat = publicExists ? fs.statSync(publicPhoto) : null;
      if (!publicStat || rootStat.mtimeMs > publicStat.mtimeMs || rootStat.size !== publicStat.size) {
        fs.copyFileSync(rootPhoto, publicPhoto);
      }
    }
  };

  return {
    name: 'sync-root-portrait',
    buildStart() {
      syncPortrait();
    },
    configureServer() {
      syncPortrait();
    },
  };
}

function classicScriptBuildPlugin(): Plugin {
  return {
    name: 'classic-script-build',
    apply: 'build',
    transformIndexHtml: {
      order: 'post',
      handler(html) {
        // Strip dev-only file:// redirect from dist/index.html and convert module script to classic defer IIFE for file:// + HTTP compatibility
        return html
          .replace(/<!--FILE_REDIRECT_START-->[\s\S]*?<!--FILE_REDIRECT_END-->\s*/g, '')
          .replace(/<script\s+type="module"\s+crossorigin\s+src="([^"]+)"><\/script>/g, '<script defer src="$1"></script>')
          .replace(/<link\s+rel="stylesheet"\s+crossorigin\s+href="([^"]+)">/g, '<link rel="stylesheet" href="$1">');
      },
    },
  };
}

export default defineConfig({
  base: '/demo2/',
  plugins: [react(), syncRootPortraitPlugin(), classicScriptBuildPlugin()],
  build: {
    rollupOptions: {
      output: {
        format: 'iife',
        inlineDynamicImports: true,
      },
    },
  },
  server: {
    host: true,
    port: 5173,
  },
});
