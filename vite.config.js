import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';

export default defineConfig(({ mode }) => ({
  plugins: [react()],
  base: './',
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src')
    }
  },
  build: {
    outDir: 'dist',
    // Source maps used to be published alongside the bundle, exposing the whole
    // application source. Emit them only for non-production builds.
    sourcemap: mode !== 'production'
  },
}));
