import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { leaderboardApiPlugin } from './server/leaderboardMiddleware';

export default defineConfig({
  plugins: [react(), tailwindcss(), leaderboardApiPlugin()],
});
