import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Configuración de Vite: durante el desarrollo, las peticiones a /api y /uploads
// se redirigen al backend Express para evitar problemas de CORS y rutas relativas.
export default defineConfig({
  plugins: [react()],
  server: {
    host: true,
    port: 5173,
    proxy: {
      '/api': 'http://localhost:4000',
      '/uploads': 'http://localhost:4000',
    },
  },
});
