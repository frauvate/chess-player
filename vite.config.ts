import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'
import { defineConfig } from 'vite'
import type { Plugin } from 'vite'

/**
 * JS ve CSS'i index.html'e gömer. Yayın sırasında farklı sunucular kısa süre farklı sürüm verebiliyor;
 * ayrı dosyalar olunca sayfa stilsiz ya da kodsuz açılıyordu. Tek dosya ya eskidir ya yeni.
 */
function inlineApp(): Plugin {
  return {
    name: 'inline-app',
    apply: 'build',
    enforce: 'post',
    generateBundle(_, bundle) {
      const page = bundle['index.html']
      if (page?.type !== 'asset') throw new Error('index.html bulunamadı')
      let html = String(page.source)
      const swap = (tag: RegExp, content: string) => {
        if (!tag.test(html)) throw new Error(`Etiket bulunamadı: ${tag}`)
        html = html.replace(tag, () => content)
      }
      for (const [name, file] of Object.entries(bundle)) {
        if (file.type === 'chunk') {
          swap(/<script type="module"[^>]*src="[^"]*"[^>]*><\/script>/, `<script type="module">${file.code.replace(/<\/script/g, '<\\/script')}</script>`)
          delete bundle[name]
        } else if (name.endsWith('.css')) {
          swap(/<link rel="stylesheet"[^>]*>/, `<style>${file.source}</style>`)
          delete bundle[name]
        }
      }
      // Hangi sürümün açık olduğunu anlamak için.
      page.source = html.replace('</title>', () => `</title><meta name="build" content="${new Date().toISOString()}" />`)
    },
  }
}

export default defineConfig({
  build: { target: 'es2022' },
  plugins: [
    react(),
    inlineApp(),
    VitePWA({
      registerType: 'autoUpdate',
      // Kayıt src/update.ts içinde.
      injectRegister: false,
      includeAssets: ['apple-touch-icon.png'],
      workbox: {
        globPatterns: ['**/*.{js,css,html,woff2,png}'],
        // Motor büyük; ilk maçta indirilip saklanır.
        globIgnores: ['engine/**'],
        skipWaiting: true,
        clientsClaim: true,
        // "/" adresi önbellekten değil, aşağıdaki kuraldan geçsin.
        directoryIndex: '',
        navigateFallback: null,
        runtimeCaching: [
          {
            // Dosya adında sürüm var, içerik değişmez.
            urlPattern: ({ url }) => url.pathname.startsWith('/engine/'),
            handler: 'CacheFirst',
            options: { cacheName: 'engine', cacheableResponse: { statuses: [200] } },
          },
          {
            // Sayfa önce ağdan gelir; bağlantı yok ya da yavaşsa saklanan kopya açılır.
            urlPattern: ({ request }) => request.mode === 'navigate',
            handler: 'NetworkFirst',
            options: { cacheName: 'page', networkTimeoutSeconds: 3, precacheFallback: { fallbackURL: 'index.html' } },
          },
        ],
      },
      manifest: {
        name: 'Satranç',
        short_name: 'Satranç',
        lang: 'tr',
        display: 'standalone',
        orientation: 'portrait',
        background_color: '#131118',
        theme_color: '#131118',
        icons: [
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
    }),
  ],
})
