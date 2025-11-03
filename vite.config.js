import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import svgr from 'vite-plugin-svgr';
import path from 'path';

export default defineConfig({
  plugins: [react(), svgr()],
  resolve: {
    alias: {
      '@src': path.resolve('./src'),
    },
  },
  server: {
    port: 5173,
    host:true,
  },
});
