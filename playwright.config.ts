import { defineConfig } from 'playwright/test';
export default defineConfig({
  testDir: 'tests',
  workers: 1,
  reporter: 'list',
  timeout: 45000,
  use: {
    baseURL: 'http://127.0.0.1:4396/portfolio/',
    channel: process.env.CI ? undefined : 'chrome',
    launchOptions: { args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] },
  },
  projects: [
    { name: 'desktop', use: { viewport: { width: 1280, height: 800 } } },
    { name: 'phone', use: { viewport: { width: 375, height: 740 } } },
  ],
  webServer: { command: 'npx astro preview --port 4396 --host 127.0.0.1', url: 'http://127.0.0.1:4396/portfolio/' },
});
