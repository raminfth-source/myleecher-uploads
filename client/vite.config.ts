import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

const sandboxDomain = process.env.BASE44_SANDBOX_HOST_DOMAIN;
const previewMode = process.env.BASE44_PREVIEW_MODE === '1';

// The preview proxy reaches this dev server through a sandbox host name that
// rotates, so the allowlist is extended narrowly while in preview mode only.
const allowedHosts = ['localhost', '127.0.0.1'];
if (previewMode && sandboxDomain) allowedHosts.push(`.${sandboxDomain}`);

export default defineConfig({
  plugins: [react()],
  server: {
    host: '0.0.0.0',
    port: 5173,
    strictPort: true,
    allowedHosts,
    hmr: previewMode ? { protocol: 'wss', clientPort: 443 } : undefined,
    proxy: {
      '/api': {
        target: process.env.API_URL || 'http://api:4000',
        changeOrigin: true,
      },
    },
  },
});
