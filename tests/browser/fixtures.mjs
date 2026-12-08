import {
    test as base,
    expect
} from '@playwright/test';

export const test = base.extend({

    page: async ({ context, page }, use) => {

        await context.route('**/*', async (route) => {

            const url = new URL(
                route.request().url()
            );

            if (
                url.origin ===
                'http://127.0.0.1:4173'
            ) {
                await route.continue();
                return;
            }

            await route.abort('blockedbyclient');
        });

        await use(page);
    }
});

export { expect };
