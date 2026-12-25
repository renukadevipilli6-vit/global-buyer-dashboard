import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    open: false,
      base: '/https://github.com/renukadevipilli6-vit/global-buyer-dashboard.git/',
  },
});
