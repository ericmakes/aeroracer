import { defineConfig } from 'vite';
import { viteSingleFile } from 'vite-plugin-singlefile';
// One self-contained index.html: drops straight onto Netlify or opens from disk.
export default defineConfig({ plugins: [viteSingleFile()], assetsInclude: ['**/*.glb'], build: { target: 'es2022', chunkSizeWarningLimit: 40000, assetsInlineLimit: 100000000 } });
