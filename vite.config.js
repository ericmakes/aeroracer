import { defineConfig } from 'vite';
// The hosted build: index.html plus an assets folder (what Netlify and Cloudflare serve).
export default defineConfig({ base: './', assetsInclude: ['**/*.glb', '**/*.hdr'], build: { target: 'es2022', outDir: 'dist-web', chunkSizeWarningLimit: 40000, assetsInlineLimit: 0 } });
