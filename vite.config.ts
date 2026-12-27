import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

// https://vite.dev/config/
export default defineConfig({
  base: '/3D-Biochemistry-Lab-App/',
  plugins: [react(), tailwindcss()],
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('3dmol')) return 'vendor-3dmol';
          if (id.includes('recharts')) return 'vendor-recharts';
          if (id.includes('katex')) return 'vendor-katex';
        },
      },
    },
  },
});
