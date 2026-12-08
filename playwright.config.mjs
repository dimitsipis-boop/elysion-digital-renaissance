import { defineConfig } from '@playwright/test';

export default defineConfig({
    testDir: './tests/browser',
    fullyParallel: false,
    workers: 1,
    retries: 0,
    forbidOnly: true,
    timeout: 30000,

    expect: {
        timeout: 5000
    },

    reporter: 'list',
    outputDir: 'test-results/browser',

    use: {
        browserName: 'chromium',
        headless: true,

        baseURL: 'http://127.0.0.1:4173',

        viewport: {
            width: 1366,
            height: 768
        },

        timezoneId: 'Europe/Athens',
        reducedMotion: 'reduce',

        screenshot: 'only-on-failure',
        trace: 'retain-on-failure',
        video: 'off',

        serviceWorkers: 'block'
    },

    webServer: {
        command:
            'npm run preview -- --host 127.0.0.1 --port 4173',

        url: 'http://127.0.0.1:4173',

        reuseExistingServer: false,
        timeout: 30000,

        stdout: 'ignore',
        stderr: 'pipe'
    }
});
