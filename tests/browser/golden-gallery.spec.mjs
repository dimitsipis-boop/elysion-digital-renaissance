import { test, expect } from './fixtures.mjs';

const devices = [
    { width: 320, height: 568 },
    { width: 390, height: 844 },
    { width: 768, height: 1024 },
    { width: 1366, height: 768 },
    { width: 1920, height: 1080 },
    { width: 2560, height: 1440 }
];

for (const locale of ['en', 'el']) {

    for (const device of devices) {

        test(
            `Golden gallery ${locale} ${device.width}px`,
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
                    '#open-room-gallery'
                );

                const gallery = page.locator(
                    '#vr-room-gallery'
                );

                await trigger.click();
                await expect(gallery).toBeVisible();

                const image = gallery.locator(
                    '#vr-gallery-image'
                );

                await expect.poll(
                    () => image.evaluate(
                        element =>
                            element.complete &&
                            element.naturalWidth > 0
                    )
                ).toBeTruthy();

                const geometry = await gallery.evaluate(
                    element => {

                        const image = element.querySelector(
                            '#vr-gallery-image'
                        );

                        const bounds =
                            image.getBoundingClientRect();

                        return {
                            imageWidth: bounds.width,
                            imageHeight: bounds.height,
                            imageFit:
                                getComputedStyle(image).objectFit,
                            width: element.clientWidth,
                            scrollWidth: element.scrollWidth,
                            open: element.open
                        };
                    }
                );

                expect(geometry.open).toBeTruthy();

                expect(geometry.imageWidth)
                    .toBeGreaterThan(0);

                expect(geometry.imageHeight)
                    .toBeGreaterThan(0);

                expect(geometry.imageFit).toBe('contain');

                expect(geometry.scrollWidth)
                    .toBeLessThanOrEqual(geometry.width + 1);

                for (const selector of [
                    '[data-gallery-close]',
                    '[data-gallery-previous]',
                    '[data-gallery-next]'
                ]) {

                    const control = gallery.locator(selector);

                    await expect(control).toBeVisible();

                    const bounds = await control.boundingBox();

                    expect(bounds?.width)
                        .toBeGreaterThanOrEqual(48);

                    expect(bounds?.height)
                        .toBeGreaterThanOrEqual(48);

                    await control.click({ trial: true });
                }

                const firstSource =
                    await image.getAttribute('src');

                await gallery.locator(
                    '[data-gallery-next]'
                ).click();

                await expect(image)
                    .not.toHaveAttribute('src', firstSource);

                await expect.poll(
                    () => image.evaluate(
                        element =>
                            element.complete &&
                            element.naturalWidth > 0
                    )
                ).toBeTruthy();

                await gallery.locator(
                    '[data-gallery-previous]'
                ).click();

                await expect(image)
                    .toHaveAttribute('src', firstSource);

                await page.keyboard.press('Escape');

                await expect(gallery).toBeHidden();
                await expect(trigger).toBeFocused();

                expect(errors).toEqual([]);
            }
        );
    }
}
