import { test, expect } from './fixtures.mjs';

const rooms = [
    'standard-deluxe',
    'accessible-deluxe',
    'compact-deluxe',
    'deluxe-upper-floor',
    'superior-deluxe',
    'junior-suite',
    'executive-suite',
    'executive-spa',
    'grand-suite'
];

const devices = [
    {
        name: 'desktop',
        width: 1366,
        height: 768,
        touch: false
    },
    {
        name: 'mobile',
        width: 390,
        height: 844,
        touch: true
    }
];

for (const device of devices) {

    for (const locale of ['en', 'el']) {

        test.describe(`${device.name} ${locale}`, () => {

            test.use({
                viewport: {
                    width: device.width,
                    height: device.height
                },
                hasTouch: device.touch
            });

            const path = locale === 'el' ? '/el/' : '/';

            const activePanel = page =>
                page.locator(
                    '#room-panels [data-room-id]:not([hidden])'
                );

            test.beforeEach(async ({ page }) => {

                const response = await page.goto(path);

                expect(response?.status()).toBe(200);

                await expect(
                    page.locator('#room-explorer')
                ).toBeAttached();
            });

            test('all nine room selections', async ({ page }) => {

                await page.locator(
                    '[data-room-filter="all"]'
                ).click();

                for (const id of rooms) {

                    await page.locator(
                        `[data-room-select="${id}"]`
                    ).click();

                    await expect(
                        activePanel(page)
                    ).toHaveCount(1);

                    await expect(
                        activePanel(page)
                    ).toHaveAttribute('data-room-id', id);

                    await expect(
                        activePanel(page)
                    ).toBeVisible();

                    const details = activePanel(page)
                        .locator('.vr-room-details-link');

                    await expect(details).toHaveAttribute(
                        'href',
                        `${path}rooms/${id}/`
                    );
                }
            });

            test('previous and next room navigation', async ({ page }) => {

                await page.locator(
                    '[data-room-filter="all"]'
                ).click();

                await page.locator(
                    '[data-room-select="standard-deluxe"]'
                ).click();

                await expect(
                    activePanel(page)
                ).toHaveAttribute(
                    'data-room-id',
                    'standard-deluxe'
                );

                await page.locator('#next-room').click();

                await expect(
                    activePanel(page)
                ).toHaveAttribute(
                    'data-room-id',
                    'accessible-deluxe'
                );

                await page.locator('#previous-room').click();

                await expect(
                    activePanel(page)
                ).toHaveAttribute(
                    'data-room-id',
                    'standard-deluxe'
                );
            });

            test('room category filters', async ({ page }) => {

                for (const category of ['room', 'suite']) {

                    await page.locator(
                        `[data-room-filter="${category}"]`
                    ).click();

                    await expect(
                        activePanel(page)
                    ).toHaveCount(1);

                    await expect(
                        activePanel(page)
                    ).toHaveAttribute(
                        'data-room-category',
                        category
                    );
                }

                await page.locator(
                    '[data-room-filter="accessible"]'
                ).click();

                await expect(
                    activePanel(page)
                ).toHaveAttribute(
                    'data-room-id',
                    'accessible-deluxe'
                );

                await page.locator(
                    '[data-room-filter="all"]'
                ).click();

                await page.locator(
                    '[data-room-select="grand-suite"]'
                ).click();

                await expect(
                    activePanel(page)
                ).toHaveAttribute(
                    'data-room-id',
                    'grand-suite'
                );
            });

            test('gallery open navigate and close', async ({ page }) => {

                const trigger = page.locator(
                    '#open-room-gallery'
                );

                const dialog = page.locator(
                    '#vr-room-gallery'
                );

                await trigger.click();

                await expect(dialog).toBeVisible();

                const image = dialog.locator(
                    '#vr-gallery-image'
                );

                await expect(image).toBeVisible();

                const firstSource =
                    await image.getAttribute('src');

                expect(firstSource).toBeTruthy();

                await expect.poll(
                    () => image.evaluate(
                        element => element.complete &&
                            element.naturalWidth > 0
                    )
                ).toBeTruthy();

                await dialog.locator(
                    '[data-gallery-next]'
                ).click();

                await expect(image).not.toHaveAttribute(
                    'src',
                    firstSource
                );

                await expect.poll(
                    () => image.evaluate(
                        element => element.complete &&
                            element.naturalWidth > 0
                    )
                ).toBeTruthy();

                await dialog.locator(
                    '[data-gallery-previous]'
                ).click();

                await expect(image).toHaveAttribute(
                    'src',
                    firstSource
                );

                await page.keyboard.press('Escape');

                await expect(dialog).toBeHidden();

                await expect(trigger).toBeFocused();
            });

            test('comparison selection limits and reset', async ({ page }) => {

                const trigger = page.locator(
                    '#open-room-comparison'
                );

                const dialog = page.locator(
                    '#vr-room-comparison'
                );

                await trigger.click();

                await expect(dialog).toBeVisible();

                const choices = dialog.locator(
                    '[data-comparison-select]'
                );

                const results = dialog.locator(
                    '#vr-comparison-results'
                );

                await expect(choices).toHaveCount(9);

                await expect(results).toBeHidden();

                await choices.nth(0).check();
                await expect(results).toBeHidden();

                await choices.nth(1).check();
                await expect(results).toBeVisible();

                await choices.nth(2).check();

                await expect(
                    dialog.locator(
                        '[data-comparison-select]:checked'
                    )
                ).toHaveCount(3);

                for (let index = 3; index < 9; index++) {

                    await expect(
                        choices.nth(index)
                    ).toBeDisabled();
                }

                await choices.nth(2).uncheck();

                await expect(
                    choices.nth(3)
                ).toBeEnabled();

                await dialog.locator(
                    '[data-comparison-clear]'
                ).click();

                await expect(
                    dialog.locator(
                        '[data-comparison-select]:checked'
                    )
                ).toHaveCount(0);

                await expect(results).toBeHidden();

                for (let index = 0; index < 9; index++) {

                    await expect(
                        choices.nth(index)
                    ).toBeEnabled();
                }

                await page.keyboard.press('Escape');

                await expect(dialog).toBeHidden();

                await expect(trigger).toBeFocused();
            });
        });
    }
}
