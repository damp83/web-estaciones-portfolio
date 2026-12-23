import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import paginas from './vite-paginas.js';

export default defineConfig({
  plugins: [react(), paginas()],
  server: {
    port: 3000,
    open: true,
  },
});
