import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Vite config for Libro, minimal as Vite handles most things out of the box.
// need the React plugin so JSX and fast refresh work during dev.
export default defineConfig({
  plugins: [react()],
});
