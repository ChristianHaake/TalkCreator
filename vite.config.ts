import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      workbox: {
        // Only the editor uses the app shell; public pages and 404s use server responses.
        navigateFallbackAllowlist: [/^\/(?:\?.*)?$/],
      },
      manifest: {
        name: 'TalkCreator',
        short_name: 'TalkCreator',
        description: 'Planungswerkzeug für strukturierte Gespräche — Interviews, Debatten, Podcasts oder Unterricht.',
        lang: 'de',
        theme_color: '#b84a00',
        icons: [
          {
            src: 'favicon-64x64.png',
            sizes: '64x64',
            type: 'image/png',
            purpose: 'any',
          },
          {
            src: 'pwa-192x192.png',
            sizes: '192x192',
            type: 'image/png',
            purpose: 'any',
          },
          {
            src: 'pwa-512x512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'any',
          },
          {
            src: 'pwa-maskable-512x512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable',
          },
        ],
      }
    })
  ],
})
