import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import {createHash} from 'crypto';
import {readdirSync, readFileSync} from 'fs';
import path from 'path';
import {defineConfig, type Plugin} from 'vite';

/** Writes sw.js, the service worker that keeps a copy of every game file for playing offline. */
function offline(): Plugin {
  return {
    name: 'offline',
    apply: 'build',
    generateBundle(_, bundle) {
      const template = readFileSync(path.resolve(import.meta.dirname, 'src/offline/sw.js'), 'utf8');
      const publicDir = path.resolve(import.meta.dirname, 'public');
      const files = [...Object.keys(bundle).filter((f) => f !== 'index.html'), ...readdirSync(publicDir)].sort();
      const hash = createHash('sha256').update(template);
      for (const f of Object.keys(bundle).sort()) {
        const file = bundle[f];
        hash.update(f).update(file.type === 'chunk' ? file.code : file.source);
      }
      for (const f of readdirSync(publicDir).sort()) hash.update(readFileSync(path.join(publicDir, f)));
      const source = template
        .replace('__VERSION__', hash.digest('hex').slice(0, 12))
        .replace("['__FILES__']", JSON.stringify(files.map((f) => `./${f}`)));
      this.emitFile({type: 'asset', fileName: 'sw.js', source});
    },
  };
}

export default defineConfig({
  // Relative URLs let the build run from any folder, such as a GitHub Pages project site
  base: './',
  plugins: [react(), tailwindcss(), offline()],
  resolve: {
    dedupe: ['react', 'react-dom'],
    alias: {
      '@': path.resolve(import.meta.dirname, '.'),
    },
  },
});
