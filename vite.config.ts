import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';
import electron from 'vite-plugin-electron';

// 主进程/预加载统一输出 CJS（sandbox 预加载要求 CJS，electron-store 等亦为 CJS）
const nodeOutput = {
  format: 'cjs' as const,
  entryFileNames: '[name].js',
  chunkFileNames: 'chunks/[name]-[hash].js',
};

export default defineConfig({
  plugins: [
    vue(),
    electron([
      {
        entry: 'electron/main/index.ts',
        vite: {
          build: {
            outDir: 'dist-electron/main',
            rollupOptions: { external: ['electron'], output: nodeOutput },
          },
        },
      },
      {
        entry: 'electron/preload/index.ts',
        onstart: ({ reload }) => reload(),
        vite: {
          build: {
            outDir: 'dist-electron/preload',
            rollupOptions: { external: ['electron'], output: nodeOutput },
          },
        },
      },
    ]),
  ],
  resolve: {
    alias: {
      '@': '/src',
    },
  },
});
