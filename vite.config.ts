import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'
  
// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000,
  },
  build: {
    emptyOutDir: true,
    target: 'es2020',
    commonjsOptions: {
      include: [/node_modules|commonjs/],
    },
    rollupOptions: {
      input: {
        main: path.resolve(__dirname, 'index.html'),
        serviceWorker: path.resolve(__dirname, 'src/service_worker/serviceWorker.ts'),
        contentScript: path.resolve(__dirname, 'src/content_script/contentScript.ts'),
        injectedScript: path.resolve(__dirname, 'src/content_script/injectedScript.ts'),
        loader: path.resolve(__dirname, 'src/content_script/loader.ts'),
      },

      output: {
        entryFileNames: (chunkInfo) => {
          if (chunkInfo.name === 'serviceWorker') return 'service_worker/serviceWorker.js';
          if (chunkInfo.name === 'contentScript') return 'content_script/contentScript.js';
          if (chunkInfo.name === 'injectedScript') return 'content_script/injectedScript.js';
          if (chunkInfo.name === 'loader') return 'content_script/loader.js';
          return 'assets/[name]-[hash].js'
        },
        chunkFileNames: (chunkInfo) => {
          // Inline React and Bootstrap dependencies for contentScript
          if (chunkInfo.moduleIds.some(id => id.includes('contentScript'))) {
            return '[name]-[hash].js';
          }
          if (chunkInfo.name.includes('types')) return 'content_script/[name].js';
          return 'assets/[name]-[hash].js';
        },
        assetFileNames: 'assets/[name].[ext]',
      },
    }
  },
})