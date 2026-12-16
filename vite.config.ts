import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: 'prompt',
      includeAssets: [
        'favicon.svg',
        'icons.svg',
        'apple-touch-icon.png',
        'pwa-192x192.png',
        'pwa-512x512.png',
        'pwa-maskable-512x512.png',
        'assets/aistudio/___________________________82119611.png',
        'assets/aistudio/photo_5841489976418308305_y_6e8a935c.jpg',
      ],
      manifest: {
        id: '/',
        name: 'سراج | سامانه نمایش ادعیه روی پروژکتور',
        short_name: 'سراج',
        description:
          'سامانه حرفه‌ای نمایش ادعیه، زیارات و مناجات روی ویدئو پروژکتور با پشتیبانی آفلاین و پنجره دوگانه اپراتور و پروژکتور',
        theme_color: '#0f172a',
        background_color: '#020617',
        display: 'standalone',
        orientation: 'any',
        start_url: '/',
        scope: '/',
        dir: 'rtl',
        lang: 'fa',
        icons: [
          {
            src: '/pwa-192x192.png',
            sizes: '192x192',
            type: 'image/png',
            purpose: 'any',
          },
          {
            src: '/pwa-512x512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'any',
          },
          {
            src: '/pwa-maskable-512x512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable',
          },
        ],
      },
      workbox: {
        // حالت prompt: سرویس‌ورکر جدید در حالت waiting می‌ماند و فقط با تأیید
        // کاربر (بنر «به‌روزرسانی») فعال می‌شود تا وسط مراسم ریلود ناخواسته رخ ندهد.
        clientsClaim: true,
        skipWaiting: false,
        cleanupOutdatedCaches: true,
        maximumFileSizeToCacheInBytes: 5 * 1024 * 1024,
        globPatterns: ['**/*.{js,css,html,ico,png,jpg,jpeg,webp,svg,woff,woff2,json,webmanifest}'],
        // فایل‌های برند در includeAssets با هش نسخه‌بندی می‌شوند؛ اگر glob هم آن‌ها را
        // با revision خالی بردارد، Workbox در زمان نصب سرویس‌ورکر خطای
        // add-to-cache-list-conflicting-entries می‌دهد و کش آفلاین ساخته نمی‌شود.
        globIgnores: ['assets/aistudio/**'],
        // لایه محافظ: هر URL تکراری را یکی کن و نسخه دارای revision را نگه دار
        // تا نصب سرویس‌ورکر هیچ‌وقت به خاطر ورودی‌های متناقض شکست نخورد.
        manifestTransforms: [
          (entries) => {
            const deduped = new Map<string, (typeof entries)[number]>()
            for (const entry of entries) {
              const existing = deduped.get(entry.url)
              if (!existing || (existing.revision === null && entry.revision !== null)) {
                deduped.set(entry.url, entry)
              }
            }
            return { manifest: [...deduped.values()], warnings: [] }
          },
        ],
        navigateFallback: '/index.html',
        navigateFallbackAllowlist: [/^\/.*$/],
        navigateFallbackDenylist: [/^\/api\//],
        runtimeCaching: [
          {
            urlPattern: /^https:\/\/fonts\.googleapis\.com\/.*/i,
            handler: 'StaleWhileRevalidate',
            options: {
              cacheName: 'google-fonts-stylesheets',
              expiration: {
                maxEntries: 10,
                maxAgeSeconds: 60 * 60 * 24 * 365,
              },
            },
          },
          {
            urlPattern: /^https:\/\/fonts\.gstatic\.com\/.*/i,
            handler: 'CacheFirst',
            options: {
              cacheName: 'google-fonts-webfonts',
              expiration: {
                maxEntries: 30,
                maxAgeSeconds: 60 * 60 * 24 * 365,
              },
              cacheableResponse: {
                statuses: [0, 200],
              },
            },
          },
        ],
      },
      devOptions: {
        enabled: false,
        type: 'module',
        navigateFallback: '/index.html',
        navigateFallbackAllowlist: [/^\/.*$/],
      },
    }),
  ],
  server: {
    host: '0.0.0.0',
    port: 3000,
    allowedHosts: true,
  },
  preview: {
    host: '0.0.0.0',
    port: 3000,
    allowedHosts: true,
  },
})
