import { test, expect } from './fixtures.mjs';

const devices = [
    { width: 320, height: 568 },
    { width: 390, height: 844 },
    { width: 767, height: 1024 },
    { width: 768, height: 1024 },
    { width: 820, height: 1180 },
    { width: 999, height: 1200 },
    { width: 1000, height: 1200 },
    { width: 1366, height: 768 },
    { width: 1920, height: 1080 },
    { width: 2560, height: 1440 }
];

for (const locale of ['en', 'el']) {

    for (const device of devices) {

        test(
            `Golden comparison ${locale} ${device.width}px`,
            async ({ page }) => {

                await page.setViewportSize(device);

                const errors = [];

                page.on('pageerror', error => {
                    errors.push(error.message);
                });

                await page.goto(
                    locale === 'el' ? '/el/' : '/'
                );

                const trigger = page.locator(
                    '#open-room-comparison'
                );

                const dialog = page.locator(
                    '#vr-room-comparison'
                );

                const results = dialog.locator(
                    '#vr-comparison-results'
                );

                const empty = dialog.locator(
                    '#vr-comparison-empty'
                );

                const inputs = dialog.locator(
                    '[data-comparison-select]'
                );

                const visibleCards = dialog.locator(
                    '[data-comparison-room]:not([hidden])'
                );

                await trigger.click();
                await expect(dialog).toBeVisible();

                await expect(
                    dialog.locator('[data-comparison-close]')
                ).toBeFocused();

                await expect(inputs).toHaveCount(9);
                await expect(results).toBeHidden();
                await expect(empty).toBeVisible();

                for (const option of await dialog.locator(
                    '.vr-comparison-option'
                ).all()) {

                    const bounds = await option.boundingBox();

                    expect(bounds?.height)
                        .toBeGreaterThanOrEqual(48);
                }

                await inputs.nth(0).check();
                await expect(results).toBeHidden();

                await inputs.nth(1).check();
                await expect(results).toBeVisible();
                await expect(visibleCards).toHaveCount(2);
                await expect(empty).toBeHidden();

                await inputs.nth(2).check();
                await expect(visibleCards).toHaveCount(3);

                await expect(
                    dialog.locator('#vr-comparison-count')
                ).toContainText('3 / 3');

                await expect(
                    dialog.locator('#vr-comparison-status')
                ).not.toBeEmpty();

                await expect(
                    dialog.locator(
                        '[data-comparison-select]:disabled'
                    )
                ).toHaveCount(6);

                const geometry = await results.evaluate(
                    element => {

                        const modal = element.closest('dialog');

                        const cards = Array.from(
                            element.querySelectorAll(
                                '[data-comparison-room]:not([hidden])'
                            )
                        );

                        return {
                            columns: getComputedStyle(element)
                                .gridTemplateColumns
                                .split(/\s+/)
                                .map(parseFloat),
                            widths: cards.map(card =>
                                card.getBoundingClientRect().width
                            ),
                            width: modal.clientWidth,
                            scrollWidth: modal.scrollWidth
                        };
                    }
                );

                expect(geometry.columns).toHaveLength(
                    device.width >= 1000 ? 3 : device.width >= 768 ? 2 : 1
                );

                expect(
                    Math.max(...geometry.widths) -
                    Math.min(...geometry.widths)
                ).toBeLessThanOrEqual(1);

                expect(geometry.scrollWidth)
                    .toBeLessThanOrEqual(geometry.width + 1);

                for (const card of await visibleCards.all()) {

                    await expect(
                        card.locator('.vr-comparison-metric')
                    ).toHaveCount(4);

                    const meter = await card.locator(
                        '.vr-comparison-meter'
                    ).evaluate(element => ({
                        total: element.getBoundingClientRect().width,
                        filled: element.firstElementChild
                            .getBoundingClientRect().width
                    }));

                    expect(meter.filled).toBeGreaterThan(0);

                    expect(meter.filled)
                        .toBeLessThanOrEqual(meter.total + 1);
                }

                const booking = dialog.locator(
                    '.vr-comparison-book'
                );

                await expect(booking).toHaveAttribute(
                    'target',
                    '_blank'
                );

                const href = await booking.getAttribute('href');

                expect(new URL(href).hostname).toBe(
                    'elysionhotellesvos.reserve-online.net'
                );

                await booking.click({ trial: true });

                await inputs.nth(1).uncheck();

                await expect(visibleCards).toHaveCount(2);
                await expect(inputs.nth(3)).toBeEnabled();

                await dialog.locator(
                    '[data-comparison-clear]'
                ).click();

                await expect(results).toBeHidden();
                await expect(empty).toBeVisible();

                await expect(
                    dialog.locator(
                        '[data-comparison-select]:checked'
                    )
                ).toHaveCount(0);

                await page.keyboard.press('Escape');

                await expect(dialog).toBeHidden();
                await expect(trigger).toBeFocused();

                await expect(
                    page.locator('html')
                ).not.toHaveClass(/vr-comparison-open/);

                expect(errors).toEqual([]);
            }
        );
    }
}
