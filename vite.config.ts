import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'vite';

const root = path.dirname(fileURLToPath(import.meta.url));

function copyFontBuild() {
  return {
    name: 'copy-font-build',
    closeBundle() {
      const fromDir = path.resolve(root, 'src/styles/fonts');
      const toDir = path.resolve(root, 'dist/fonts');
      fs.mkdirSync(toDir, { recursive: true });
      for (const name of fs.readdirSync(fromDir)) {
        if (!name.endsWith('.woff2')) continue;
        fs.copyFileSync(path.join(fromDir, name), path.join(toDir, name));
      }
      fs.copyFileSync(path.resolve(root, 'src/styles/fonts.css'), path.resolve(root, 'dist/fonts.css'));
    },
  };
}

export default defineConfig({
  plugins: [
    react(),
    {
      name: 'rahino-library-styles',
      enforce: 'pre',
      transform(code, id) {
        if (id.endsWith('/src/index.ts')) return `import './styles/index.css';\n${code}`;
        if (id.endsWith('/src/styles/index.css')) {
          // Only scan library sources. Keep the showcase out of the shipped CSS.
          return code.replace('"tailwindcss";', '"tailwindcss" source(none);')
            .replace(/^@source .*rahino-ui-frontend.*$/gm, '');
        }
      },
    },
    tailwindcss(),
    copyFontBuild(),
  ],
  resolve: {
    alias: {
      '@': path.resolve(root, 'src'),
    },
  },
  build: {
    lib: {
      entry: {
        index: path.resolve(root, 'src/index.ts'),
        sidebar: path.resolve(root, 'src/components/Sidebar.tsx'),
        inventory: path.resolve(root, 'src/inventory/catalog.ts'),
        qippo: path.resolve(root, 'src/qippo/catalog.ts'),
        foundations: path.resolve(root, 'src/foundations/index.ts'),
        'color-resolver': path.resolve(root, 'src/foundations/canonical/master-tokens/generated/color-resolver.mjs'),
        'charts-v2': path.resolve(root, 'src/components/charts-v2/index.ts'),
      },
      name: 'RahinoUI',
      formats: ['es'],
      cssFileName: 'styles',
      fileName: (_format, entryName) => `${entryName}.js`,
    },
    rollupOptions: {
      external: /^react(?:-dom)?(?:\/|$)/,
    },
    sourcemap: false,
  },
});
