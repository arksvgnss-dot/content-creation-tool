import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { liveSearchPlugin } from './server/liveSearchPlugin';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react(), liveSearchPlugin()],
  server: {
    port: 5174,
    host: true,
  },
});
