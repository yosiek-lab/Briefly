import {defineConfig} from 'vite';
import react from '@vitejs/plugin-react';
import {fileURLToPath} from 'node:url';
// Dev-only entry for the v2 component gallery. Separate from vite.static.config.ts so the app build,
// its dist/ folder and its routes are untouched. Output goes to dist-gallery/.
export default defineConfig({
 plugins:[react({jsxImportSource:'@/lib/jsx-digits'})],
 resolve:{alias:{'@':fileURLToPath(new URL('.',import.meta.url))}},
 server:{host:'127.0.0.1',port:5180},
 build:{outDir:'dist-gallery',emptyOutDir:true,rollupOptions:{input:{gallery:fileURLToPath(new URL('./gallery.html',import.meta.url))}}},
});
