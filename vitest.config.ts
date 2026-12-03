import { defineConfig } from 'vitest/config';
import path from 'node:path';

/** Unit tests cover src/domain and src/data, which are plain TypeScript with no React Native imports. */
export default defineConfig({
  test: {
    include: ['tests/unit/**/*.test.ts'],
    environment: 'node',
  },
  resolve: {
    alias: { '@': path.resolve(__dirname, 'src') },
  },
});
