import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, '.', '');
  const base = env.VITE_BASE_PATH || '/';

  return {
    base,
    plugins: [
      react(),
      tailwindcss(),
      VitePWA({
        registerType: 'autoUpdate',
        injectRegister: false,
        includeAssets: ['icon.svg'],
        manifest: {
          name: 'Master Quest — 40-Day Programming Gym',
          short_name: 'Master Quest',
          description:
            'A Duolingo-inspired, 40-day computational thinking & programming quest. Code locally, track gamified.',
          start_url: base,
          scope: base,
          theme_color: '#58CC02',
          background_color: '#F7F9FA',
          display: 'standalone',
          icons: [
            {
              src: 'icon.svg',
              sizes: 'any',
              type: 'image/svg+xml',
              purpose: 'any maskable',
            },
          ],
        },
        workbox: {
          globPatterns: ['**/*.{js,css,html,svg,png,woff2,json}'],
          clientsClaim: true,
          skipWaiting: true,
          cleanupOutdatedCaches: true,
        },
      }),
    ],
  };
});
