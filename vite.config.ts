import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import {defineConfig} from 'vite';

export default defineConfig(() => {
  return {
    plugins: [react(), tailwindcss()],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      host: '0.0.0.0',
      port: 9090,
      strictPort: true,
      // السماح بفتح المعاينة من أي هوست (بيئات المعاينة المدارة مثل Arena/e2b).
      allowedHosts: true as const,
      proxy: {
        // أي طلب يبدأ بـ /api يتحوّل للباك اند على 9091
        '/api': {
          target: 'http://localhost:9091',
          changeOrigin: true,
        },
      },
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
    preview: {
      host: '0.0.0.0',
      port: 9090,
      allowedHosts: true as const,
    },
  };
});
