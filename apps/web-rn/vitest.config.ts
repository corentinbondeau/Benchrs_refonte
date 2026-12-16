import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import path from 'path';

export default defineConfig({
  plugins: [react()],
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: ['./vitest.setup.ts'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json', 'html'],
      exclude: [
        'node_modules/',
        'dist/',
        '**/*.d.ts',
        '**/*.stories.tsx',
      ],
    },
  },
  resolve: {
    alias: {
      '@benchrs/core': path.resolve(__dirname, '../../packages/@benchrs/core/src'),
      '@benchrs/data': path.resolve(__dirname, '../../packages/@benchrs/data/src'),
      '@benchrs/shared': path.resolve(__dirname, '../../packages/@benchrs/shared/src'),
    },
  },
});
