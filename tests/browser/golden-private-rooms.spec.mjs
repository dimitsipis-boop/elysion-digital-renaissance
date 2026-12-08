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
    { width: 320, height: 568 },
    { width: 390, height: 844 },
    { width: 768, height: 1024 },
    { width: 1366, height: 768 },
    { width: 1920, height: 1080 },
    { width: 2560, height: 1440 }
];

const phi = (1 + Math.sqrt(5)) / 2;

for (const locale of ['en', 'el']) {

    for (const device of devices) {

        test(
            `Private rooms ${locale} ${device.width}px`,
            async ({ page }) => {

                test.setTimeout(60000);

                await page.setViewportSize(device);

                const errors = [];

                page.on('pageerror', error => {
                    errors.push(error.message);
                });

                for (const room of rooms) {

                    const prefix = locale === 'el' ? '/el' : '';

                    const response = await page.goto(
                        `${prefix}/rooms/${room}/`
                    );

                    expect(response?.status()).toBe(200);

                    const main = page.locator(
                        '.vr-private-room'
                    );

                    await expect(main).toHaveAttribute(
                        'data-room-page',
                        room
                    );

                    await expect(
                        main.locator('h1')
                    ).toHaveCount(1);

                    await expect(
                        main.locator('#private-room-title')
                    ).toBeVisible();

                    const geometry = await main.evaluate(
                        element => {

                            const grid = element.querySelector(
                                '.vr-room-photography-grid'
                            );

                            const heading = element.querySelector(
                                '#private-room-title'
                            );

                            const disclosure = element.querySelector(
                                '.vr-room-image-disclosure'
                            );

                            const titleBox =
                                heading.getBoundingClientRect();

                            const noteBox =
                                disclosure.getBoundingClientRect();

                            return {
                                columns: getComputedStyle(grid)
                                    .gridTemplateColumns
                                    .split(/\s+/)
                                    .map(parseFloat),
                                headingSize: parseFloat(
                                    getComputedStyle(heading).fontSize
                                ),
                                titleBottom: titleBox.bottom,
                                disclosureTop: noteBox.top,
                                width:
                                    document.documentElement.clientWidth,
                                scrollWidth:
                                    document.documentElement.scrollWidth
                            };
                        }
                    );

                    if (device.width >= 900) {

                        expect(geometry.columns).toHaveLength(2);

                        expect(
                            geometry.columns[0] /
                            geometry.columns[1]
                        ).toBeCloseTo(phi, 2);

                    } else {

                        expect(geometry.columns).toHaveLength(1);
                    }

                    expect(geometry.headingSize)
                        .toBeGreaterThanOrEqual(28);

                    expect(geometry.scrollWidth)
                        .toBeLessThanOrEqual(geometry.width + 1);

                    expect(geometry.titleBottom)
                        .toBeLessThanOrEqual(
                            geometry.disclosureTop + 1
                        );

                    await expect(
                        main.locator('.vr-room-image-disclosure')
                    ).toBeVisible();

                    await expect(
                        main.locator('.vr-room-photo-note')
                    ).toBeVisible();

                    await expect(
                        main.locator('.vr-room-metrics > div')
                    ).toHaveCount(3);

                    const amenities = main.locator(
                        '.vr-room-amenity-grid li'
                    );

                    expect(await amenities.count())
                        .toBeGreaterThan(0);

                    const related = main.locator(
                        '.vr-room-related-grid article'
                    );

                    await expect(related).toHaveCount(3);

                    const photos = main.locator(
                        '.vr-room-photography-grid img'
                    );

                    await expect(photos).toHaveCount(2);

                    for (const photo of await photos.all()) {

                        await photo.scrollIntoViewIfNeeded();

                        await expect.poll(
                            () => photo.evaluate(
                                image =>
                                    image.complete &&
                                    image.naturalWidth > 0
                            )
                        ).toBeTruthy();
                    }

                    const reservation = main.locator(
                        '.vr-room-hero .vr-room-primary'
                    );

                    await expect(reservation).toHaveAttribute(
                        'target',
                        '_blank'
                    );

                    const href = await reservation.getAttribute(
                        'href'
                    );

                    expect(new URL(href).hostname).toBe(
                        'elysionhotellesvos.reserve-online.net'
                    );

                    await reservation.click({ trial: true });

                    await expect(
                        main.locator('.vr-room-back')
                    ).toHaveAttribute(
                        'href',
                        `${prefix}/#room-explorer`
                    );
                }

                expect(errors).toEqual([]);
            }
        );
    }
}
