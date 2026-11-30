import { defineConfig } from '@playwright/test';
export default defineConfig({ testDir: './tests/browser', use: { baseURL: 'http://127.0.0.1:3000', viewport: { width: 1280, height: 960 } }, workers: 1, timeout: 45000 });
