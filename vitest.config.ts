import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    include: ['test/*.ts'],
    exclude: ['test/util.ts'],
    env: {
      RINORE_UNIT_TEST: 'true',
    },
    testTimeout: 20000,
    // tests share the REPL global state (rinore.context), so run files one by one
    fileParallelism: false,
  },
});
