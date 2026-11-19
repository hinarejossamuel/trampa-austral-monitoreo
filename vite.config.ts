import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ command }) => ({
  plugins: [react()],
  // Rutas relativas en el build para que funcione en GitHub Pages (/trampa-austral-monitoreo/).
  base: command === 'build' ? './' : '/',
  server: { port: 5180 },
}));
