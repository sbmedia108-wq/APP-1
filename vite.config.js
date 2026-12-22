import { defineConfig } from 'vite';
import { viteSingleFile } from 'vite-plugin-singlefile';
// One self-contained HTML file: works offline, inside the Android app and as a shared page.
export default defineConfig({ base: './', plugins: [viteSingleFile()], build: { chunkSizeWarningLimit: 2000 } });
