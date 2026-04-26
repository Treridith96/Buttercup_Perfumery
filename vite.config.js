import { fileURLToPath, URL } from 'node:url'

import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import vueDevTools from 'vite-plugin-vue-devtools'

// https://vite.dev/config/
export default defineConfig(({ mode }) => ({
  plugins: [
    vue(),
    // vue-devtools is huge and exposes internals — only ship it in dev.
    ...(mode === 'production' ? [] : [vueDevTools()]),
  ],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url))
    },
  },
  build: {
    // Source maps reveal the unminified source on production. Off by default;
    // turn on temporarily if you need to debug a prod-only crash.
    sourcemap: false,
    // Strip console.* and debugger statements from the prod bundle. The eslint
    // rule catches accidental console.log at lint time; this is the belt to its
    // braces in case something slips through (e.g. a third-party dep).
    minify: 'esbuild',
    // Hand-rolled chunking so a hot fix to App.vue doesn't bust the
    // multi-megabyte vendor cache for every visitor.
    rollupOptions: {
      output: {
        manualChunks: {
          vue: ['vue'],
          bootstrap: ['bootstrap', '@popperjs/core'],
        },
      },
    },
  },
  esbuild: {
    // Drop console + debugger from prod bundle. Allow warn/error so genuine
    // problems still surface in browser devtools for support.
    drop: mode === 'production' ? ['debugger'] : [],
    pure: mode === 'production' ? ['console.log', 'console.debug', 'console.info'] : [],
  },
}))
