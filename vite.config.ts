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
        // The public content pages are served by the server, not by the app
        // shell, so that crawlers and readers without JavaScript see them.
        navigateFallbackDenylist: [
          /\/(?:en|fr|es|nl)\/(?:hilfe|beispiele|ueber|unterstuetzung)(?:[?#]|$)/,
          /\/(?:hilfe|beispiele|ueber|unterstuetzung|interview-planen|podcast-planen|debatte-vorbereiten|unterrichtsgespraech-planen)(?:[?#]|$)/,
        ],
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
