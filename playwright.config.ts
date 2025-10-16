import { defineConfig } from '@playwright/test';

const baseURL = process.env.BASE_URL || 'http://localhost:3000';
const portFromEnv = (() => {
  try {
    const u = new URL(baseURL);
    return u.port ? Number(u.port) : 3000;
  } catch {
    return 3000;
  }
})();

export default defineConfig({
  testDir: 'tests/e2e',
  use: {
    baseURL,
    headless: true,
  },
  webServer: {
    command: `npm run build && npx next start -p ${portFromEnv}`,
    port: portFromEnv,
    reuseExistingServer: true,
    timeout: 180_000,
  },
});
