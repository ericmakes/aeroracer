import { defineConfig } from 'vite';
import { viteSingleFile } from 'vite-plugin-singlefile';
// One self-contained index.html that opens straight from disk.
export default defineConfig({ plugins: [viteSingleFile()], assetsInclude: ['**/*.glb', '**/*.hdr'], build: { target: 'es2022', chunkSizeWarningLimit: 40000, assetsInlineLimit: 100000000 } });
