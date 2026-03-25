import { defineConfig } from 'vite';
import { resolve } from 'path';

/**
 * Separate Vite config for the content script.
 *
 * Content scripts run in the page context and are injected as classic scripts,
 * NOT as ES modules. Rollup's `iife` format wraps everything in a self-executing
 * function, preventing leaks into the page's global scope and avoiding the
 * "Cannot use import statement" error.
 */
export default defineConfig({
  resolve: {
    alias: {
      '@': resolve(__dirname, 'src'),
    },
  },
  build: {
    outDir: 'dist',
    emptyOutDir: false,
    sourcemap: false,
    lib: {
      entry: resolve(__dirname, 'src/content/index.ts'),
      formats: ['iife'],
      name: 'ArticleSummarizer', // IIFE global name (unused but required by Rollup)
      fileName: () => 'content.js',
    },
    rollupOptions: {
      output: {
        // Ensure no hash in filename — the manifest references "content.js" directly.
        entryFileNames: 'content.js',
      },
    },
  },
});
