import {defineConfig} from 'vite';
import react from '@vitejs/plugin-react';
import {fileURLToPath} from 'node:url';
import {mkdirSync,copyFileSync} from 'node:fs';
// Both existing screens are client-only; this adapter preserves their React
// components and domain logic while producing the static Sites deployment.
export default defineConfig({
 plugins:[react(),{name:'admin-entry',closeBundle(){mkdirSync('dist/admin',{recursive:true});copyFileSync('dist/index.html','dist/admin/index.html');}}],
 resolve:{alias:{'@':fileURLToPath(new URL('.',import.meta.url))}},
 server:{host:'0.0.0.0',allowedHosts:['terminal.local'],port:5173,strictPort:true},
 build:{outDir:'dist',emptyOutDir:true},
});
