import { test, expect } from './fixtures.mjs';

for (const locale of ['en', 'el']) {

    const prefix =
        locale === 'el' ? '/el' : '';

    test(`${locale}: homepage availability`, async ({ page }) => {

        const response =
            await page.goto(`${prefix}/`);

        expect(response?.status()).toBe(200);

        await expect(
            page.locator('html')
        ).toHaveAttribute('lang', locale);

        await expect(
            page.locator('#vr-header')
        ).toBeVisible();

        await expect(
            page.locator('meta[name="robots"]')
        ).toHaveAttribute(
            'content',
            'noindex, nofollow'
        );

        await expect(
            page.locator('#room-explorer')
        ).toBeAttached();

        await expect(
            page.locator('#reservation-form')
        ).toBeAttached();
    });

    test(`${locale}: individual room availability`, async ({ page }) => {

        const response = await page.goto(
            `${prefix}/rooms/junior-suite/`
        );

        expect(response?.status()).toBe(200);

        await expect(
            page.locator('html')
        ).toHaveAttribute('lang', locale);

        await expect(
            page.locator(
                '[data-room-page="junior-suite"]'
            )
        ).toBeAttached();

        await expect(
            page.locator('#private-room-title')
        ).toBeVisible();

        await expect(
            page.locator('[data-room-page]')
        ).toHaveAttribute(
            'data-photography-status',
            'representative'
        );
    });

    test(`${locale}: room component integrity`, async ({ page }) => {

        await page.goto(`${prefix}/`);

        await expect(
            page.locator('[data-room-id]')
        ).toHaveCount(9);

        await expect(
            page.locator('[data-room-filter]')
        ).toHaveCount(4);

        await expect(
            page.locator('[data-comparison-select]')
        ).toHaveCount(9);

        await expect(
            page.locator('#vr-room-gallery')
        ).toBeAttached();

        await expect(
            page.locator('#vr-room-comparison')
        ).toBeAttached();
    });
}

test('external booking request protection', async ({ page }) => {

    await page.goto('/');

    const target =
        'https://elysionhotellesvos.reserve-online.net/';

    const failedRequest = page.waitForEvent(
        'requestfailed',
        {
            predicate: request =>
                request.url() === target
        }
    );

    const fetchResult = page.evaluate(async (url) => {
        try {
            await fetch(url, {
                method: 'GET',
                mode: 'no-cors'
            });

            return 'unexpected-success';
        } catch {
            return 'blocked';
        }
    }, target);

    const [request, result] = await Promise.all([
        failedRequest,
        fetchResult
    ]);

    expect(result).toBe('blocked');

    expect(
        request.failure()?.errorText
    ).toContain('ERR_BLOCKED_BY_CLIENT');
});
