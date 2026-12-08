import { test, expect } from './fixtures.mjs';

const devices = [
    { width: 320, height: 568 },
    { width: 390, height: 844 },
    { width: 768, height: 1024 },
    { width: 900, height: 1200 },
    { width: 901, height: 1200 },
    { width: 1366, height: 768 },
    { width: 1920, height: 1080 }
];

for (const locale of ['en', 'el']) {

    for (const device of devices) {

        test(
            `Adaptive navigation ${locale} ${device.width}px`,
            async ({ page }) => {

                test.setTimeout(60000);

                await page.setViewportSize(device);

                const errors = [];

                page.on('pageerror', error => {
                    errors.push(error.message);
                });

                const prefix = locale === 'el' ? '/el' : '';

                await page.goto(`${prefix}/`);

                const header = page.locator('#vr-header');
                const trigger = page.locator('#open-navigation');
                const dialog = page.locator('#immersive-navigation');
                const booking = page.locator('#vr-mobile-booking');

                await expect(header).toBeVisible();

                if (device.width <= 900) {
                    await expect(booking).toBeVisible();
                } else {
                    await expect(booking).toBeHidden();
                }

                await expect.poll(() =>
                    page.evaluate(() => {
                        const root = document.documentElement;
                        const actual = document.querySelector(
                            '#vr-header'
                        ).getBoundingClientRect().height;

                        const measured = parseFloat(
                            getComputedStyle(root)
                                .getPropertyValue('--gh-header-height')
                        );

                        return Math.abs(actual - measured);
                    })
                ).toBeLessThanOrEqual(1);

                await trigger.click();
                await expect(dialog).toBeVisible();

                await expect(trigger).toHaveAttribute(
                    'aria-expanded', 'true'
                );

                await expect(
                    dialog.locator('#close-navigation')
                ).toBeFocused();

                await page.keyboard.press('Escape');

                await expect(dialog).toBeHidden();
                await expect(trigger).toBeFocused();

                await expect(trigger).toHaveAttribute(
                    'aria-expanded', 'false'
                );

                for (const id of [
                    'welcome',
                    'stay',
                    'dining',
                    'discover'
                ]) {

                    await trigger.click();

                    const link = dialog.locator(
                        `.immersive-link[href="${prefix}/#${id}"]`
                    );

                    await link.click();
                    await expect(dialog).toBeHidden();

                    const target = page.locator(`#${id}`);

                    await expect(target).toBeFocused();

                    expect(new URL(page.url()).hash)
                        .toBe(`#${id}`);

                    await expect.poll(() =>
                        page.evaluate(sectionId => {
                            const top = document.getElementById(
                                sectionId
                            ).getBoundingClientRect().top;

                            const bottom = document.getElementById(
                                'vr-header'
                            ).getBoundingClientRect().bottom;

                            return top - bottom;
                        }, id)
                    ).toBeGreaterThanOrEqual(-1);

                    await expect(trigger).toHaveAttribute(
                        'aria-expanded', 'false'
                    );
                }

                if (device.width <= 900) {

                    await booking.locator('a').click();

                    await expect.poll(
                        () => new URL(page.url()).hash
                    ).toBe('#reservation-form');

                    await expect.poll(() =>
                        page.evaluate(() => {
                            const form = document.getElementById(
                                'reservation-form'
                            ).getBoundingClientRect();

                            const header = document.getElementById(
                                'vr-header'
                            ).getBoundingClientRect();

                            return form.top - header.bottom;
                        })
                    ).toBeGreaterThanOrEqual(-1);
                }

                await page.goto(
                    `${prefix}/rooms/grand-suite/`
                );

                await trigger.click();

                await dialog.locator(
                    `.immersive-link[href="${prefix}/#stay"]`
                ).click();

                await expect.poll(() => {
                    const url = new URL(page.url());

                    return url.pathname + url.hash;
                }).toBe(`${prefix}/#stay`);

                await expect(dialog).toBeHidden();

                const dimensions = await page.evaluate(() => ({
                    width: document.documentElement.clientWidth,
                    scrollWidth:
                        document.documentElement.scrollWidth
                }));

                expect(dimensions.scrollWidth)
                    .toBeLessThanOrEqual(dimensions.width + 1);

                expect(errors).toEqual([]);
            }
        );
    }
}
