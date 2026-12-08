import { test, expect } from './fixtures.mjs';

const devices = [
    { width: 320, height: 568 },
    { width: 390, height: 844 },
    { width: 430, height: 932 },
    { width: 768, height: 1024 }
];

async function gesture(locator, dx, dy) {

    await locator.evaluate(
        (element, movement) => {

            const rect =
                element.getBoundingClientRect();

            const startX =
                rect.left + rect.width / 2;

            const startY =
                rect.top + rect.height / 2;

            function touch(x, y) {
                return new Touch({
                    identifier: 1,
                    target: element,
                    clientX: x,
                    clientY: y
                });
            }

            const start = touch(startX, startY);

            const end = touch(
                startX + movement.dx,
                startY + movement.dy
            );

            element.dispatchEvent(
                new TouchEvent('touchstart', {
                    bubbles: true,
                    cancelable: true,
                    touches: [start],
                    targetTouches: [start],
                    changedTouches: [start]
                })
            );

            element.dispatchEvent(
                new TouchEvent('touchend', {
                    bubbles: true,
                    cancelable: true,
                    touches: [],
                    targetTouches: [],
                    changedTouches: [end]
                })
            );
        },
        { dx, dy }
    );
}

for (const locale of ['en', 'el']) {

    for (const device of devices) {

        test.describe(
            `Mobile interaction ${locale} ${device.width}px`,
            () => {

                test.use({
                    viewport: device,
                    hasTouch: true,
                    isMobile: true
                });

                test('room explorer gestures', async ({ page }) => {

                    const prefix =
                        locale === 'el' ? '/el' : '';

                    await page.goto(`${prefix}/`);

                    const visual = page.locator(
                        '#room-explorer .explorer-visual'
                    );

                    const cover = visual.locator(
                        'img[data-room-cover]'
                    );

                    const active = page.locator(
                        '#room-panels [data-room-id]:not([hidden])'
                    );

                    await expect(active).toHaveAttribute(
                        'data-room-id',
                        'standard-deluxe'
                    );

                    await cover.scrollIntoViewIfNeeded();

                    await gesture(cover, 0, 110);

                    await expect(active).toHaveAttribute(
                        'data-room-id',
                        'standard-deluxe'
                    );

                    await gesture(cover, -20, 0);

                    await expect(active).toHaveAttribute(
                        'data-room-id',
                        'standard-deluxe'
                    );

                    await gesture(cover, -110, 0);

                    await expect(active).toHaveAttribute(
                        'data-room-id',
                        'accessible-deluxe'
                    );

                    await gesture(cover, 110, 0);

                    await expect(active).toHaveAttribute(
                        'data-room-id',
                        'standard-deluxe'
                    );

                    const touchAction =
                        await visual.evaluate(
                            element =>
                                getComputedStyle(element)
                                    .touchAction
                        );

                    expect(touchAction)
                        .toContain('pan-y');

                    expect(touchAction)
                        .toContain('pinch-zoom');

                    const galleryButton = page.locator(
                        '#open-room-gallery'
                    );

                    const bounds =
                        await galleryButton.boundingBox();

                    expect(bounds?.height)
                        .toBeGreaterThanOrEqual(48);

                    await galleryButton.tap();

                    await expect(
                        page.locator('#vr-room-gallery')
                    ).toBeVisible();
                });

                test('gallery gestures and recovery', async ({ page }) => {

                    const prefix =
                        locale === 'el' ? '/el' : '';

                    await page.goto(`${prefix}/`);

                    const trigger = page.locator(
                        '#open-room-gallery'
                    );

                    await trigger.tap();

                    const gallery = page.locator(
                        '#vr-room-gallery'
                    );

                    await expect(gallery).toBeVisible();

                    const image = gallery.locator(
                        '#vr-gallery-image'
                    );

                    const counter = gallery.locator(
                        '#vr-gallery-counter'
                    );

                    await expect(counter)
                        .toContainText('01');

                    await expect.poll(() =>
                        image.evaluate(
                            element =>
                                element.complete &&
                                element.naturalWidth > 0
                        )
                    ).toBeTruthy();

                    await gesture(image, -15, 0);

                    await expect(counter)
                        .toContainText('01');

                    await gesture(image, -100, 0);

                    await expect(counter)
                        .toContainText('02');

                    await gesture(image, 100, 0);

                    await expect(counter)
                        .toContainText('01');

                    const close = gallery.locator(
                        '[data-gallery-close]'
                    );

                    const bounds =
                        await close.boundingBox();

                    expect(bounds?.height)
                        .toBeGreaterThanOrEqual(48);

                    expect(bounds?.width)
                        .toBeGreaterThanOrEqual(48);

                    await close.tap();

                    await expect(gallery).toBeHidden();

                    await expect(trigger).toBeFocused();

                    const locked = await page.evaluate(
                        () => document.documentElement
                            .classList.contains('vr-gallery-open')
                    );

                    expect(locked).toBe(false);

                    await expect(
                        page.locator('#vr-mobile-booking')
                    ).toBeVisible();

                    const dimensions = await page.evaluate(
                        () => ({
                            width:
                                document.documentElement.clientWidth,
                            scrollWidth:
                                document.documentElement.scrollWidth
                        })
                    );

                    expect(dimensions.scrollWidth)
                        .toBeLessThanOrEqual(
                            dimensions.width + 1
                        );
                });
            }
        );
    }
}
