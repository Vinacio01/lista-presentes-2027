import { defineConfig } from '@playwright/test';

const porta = 3123;

export default defineConfig({
  testDir: 'tests/e2e',
  use: { baseURL: `http://localhost:${porta}`, viewport: { width: 390, height: 700 } },
  // Precisa de um `npm run build` antes. O Supabase e simulado no proprio teste.
  webServer: { command: `npx next start -p ${porta}`, port: porta, reuseExistingServer: false }
});
