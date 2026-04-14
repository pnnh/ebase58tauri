import {defineConfig} from 'vite'
import react from '@vitejs/plugin-react'
import {VitePWA} from 'vite-plugin-pwa'
import {fileURLToPath, URL} from 'url'

const host = process.env.TAURI_DEV_HOST

// https://vite.dev/config/
export default defineConfig(async () => ({
    resolve: {
        alias: [{find: '@', replacement: fileURLToPath(new URL('./src', import.meta.url))}],
    },
    plugins: [
        react(),
        VitePWA({
            registerType: 'autoUpdate',
            injectRegister: 'auto',
            manifest: {
                id: '/',
                name: 'basex — Base encoding toolkit',
                short_name: 'basex',
                description:
                    'Encode and decode Base64, Base32, Base58, and hex in your browser. UTF-8 text, hex bytes, or small files; optional history; no server upload.',
                theme_color: '#ffffff',
                background_color: '#ffffff',
                display: 'standalone',
                orientation: 'any',
                scope: '/',
                start_url: '/',
                lang: 'en',
                categories: ['utilities', 'developer tools'],
                icons: [
                    {
                        src: '/pwa-192.png',
                        sizes: '192x192',
                        type: 'image/png',
                        purpose: 'any',
                    },
                    {
                        src: '/pwa-512.png',
                        sizes: '512x512',
                        type: 'image/png',
                        purpose: 'any maskable',
                    },
                ],
            },
            workbox: {
                cleanupOutdatedCaches: true,
                navigateFallback: '/index.html',
                navigateFallbackDenylist: [/^\/api\//],
                // Avoid @rollup/plugin-terser in restricted/parallel build environments (e.g. sandboxes).
                mode: 'development',
            },
            devOptions: {
                // Enable SW/manifest in `vite dev` so local runs can be installable.
                enabled: true,
            },
        }),
    ],
    clearScreen: false,
    server: {
        port: 1420,
        strictPort: true,
        host: host || true,
        hmr: host
            ? {
                  protocol: 'ws',
                  host,
                  port: 1421,
              }
            : undefined,
        watch: {
            ignored: ['**/src-tauri/**'],
        },
    },
}))
