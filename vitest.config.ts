import { defineConfig } from 'vitest/config';
import path from 'node:path';

/** Unit tests cover the pure modules: rules, the timetable, the streak, stages, lessons, answers. */
export default defineConfig({
  test: {
    include: ['tests/unit/**/*.test.ts'],
    environment: 'node',
  },
  resolve: {
    alias: { '@': path.resolve(__dirname, 'src'), '@content': path.resolve(__dirname, 'content') },
  },
});
