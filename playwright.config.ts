import { defineConfig } from '@playwright/test';

const API_PORT = 8010;
const WEB_PORT = 5183;

export default defineConfig({
  testDir: './e2e',
  timeout: 60_000,
  fullyParallel: false,
  workers: 1,
  reporter: [['list']],
  use: {
    baseURL: `http://127.0.0.1:${WEB_PORT}`,
    channel: 'chrome',
    trace: 'retain-on-failure',
  },
  projects: [{ name: 'chrome', use: { channel: 'chrome' } }],
  webServer: [
    {
      // Own database and upload folder, reset to the sample data, so the test never touches your data.
      command: `uv run python -m backend.serve ${API_PORT}`,
      url: `http://127.0.0.1:${API_PORT}/api/meta`,
      env: { SS_DB_PATH: 'e2e/.tmp/e2e.db', SS_UPLOAD_DIR: 'e2e/.tmp/uploads', SS_RESET_DB: '1' },
      reuseExistingServer: false,
      timeout: 120_000,
    },
    {
      // --bypass-lock: Vite 8 otherwise refuses to start while `npm run dev` is running.
      command: `npm run dev -w frontend -- --port ${WEB_PORT} --strictPort --host 127.0.0.1 --bypass-lock`,
      url: `http://127.0.0.1:${WEB_PORT}`,
      env: { VITE_API_TARGET: `http://127.0.0.1:${API_PORT}` },
      reuseExistingServer: false,
      timeout: 120_000,
    },
  ],
});
