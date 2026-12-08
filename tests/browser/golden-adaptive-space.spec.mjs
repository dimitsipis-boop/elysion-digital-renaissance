import { test, expect } from './fixtures.mjs';

const devices = [
    { width: 320, height: 568 },
    { width: 390, height: 844 },
    { width: 767, height: 1024 },
    { width: 768, height: 1024 },
    { width: 999, height: 1200 },
    { width: 1000, height: 1200 },
    { width: 1920, height: 1080 }
];

const rooms = [
    'junior-suite',
    'executive-spa',
    'grand-suite'
];

for (const locale of ['en', 'el']) {

    for (const device of devices) {

        test(
            `Adaptive room space ${locale} ${device.width}px`,
            async ({ page }) => {

                await page.setViewportSize(device);

                const errors = [];

                page.on('pageerror', error => {
                    errors.push(error.message);
                });

                for (const room of rooms) {

                    const prefix =
                        locale === 'el' ? '/el' : '';

                    await page.goto(
                        `${prefix}/rooms/${room}/`
                    );

                    await page.evaluate(
                        () => document.fonts.ready
                    );

                    const main = page.locator(
                        '.vr-private-room'
                    );

                    await expect(main).toHaveAttribute(
                        'data-room-page',
                        room
                    );

                    const geometry = await main.evaluate(
                        element => {

                            const intro = element.querySelector(
                                '.vr-room-introduction'
                            );

                            const photography =
                                element.querySelector(
                                    '.vr-room-photography'
                                );

                            const comforts =
                                element.querySelector(
                                    '.vr-room-comforts'
                                );

                            const related =
                                element.querySelector(
                                    '.vr-room-related'
                                );

                            const heading =
                                photography.querySelector('h2');

                            const highlights =
                                intro.querySelector(
                                    '.vr-room-highlights'
                                );

                            const amenities =
                                comforts.querySelector(
                                    '.vr-room-amenity-grid'
                                );

                            return {
                                introductionBottom:
                                    parseFloat(
                                        getComputedStyle(intro)
                                            .paddingBottom
                                    ),
                                photographyTop:
                                    parseFloat(
                                        getComputedStyle(photography)
                                            .paddingTop
                                    ),
                                comfortsTop:
                                    parseFloat(
                                        getComputedStyle(comforts)
                                            .paddingTop
                                    ),
                                relatedTop:
                                    parseFloat(
                                        getComputedStyle(related)
                                            .paddingTop
                                    ),
                                sectionGap:
                                    heading.getBoundingClientRect().top -
                                    highlights.getBoundingClientRect().bottom,
                                amenityColumns:
                                    getComputedStyle(amenities)
                                        .gridTemplateColumns
                                        .split(/\s+/).length,
                                width:
                                    document.documentElement.clientWidth,
                                scrollWidth:
                                    document.documentElement.scrollWidth
                            };
                        }
                    );

                    const mobile = device.width <= 767;

                    expect(
                        geometry.introductionBottom
                    ).toBe(mobile ? 21 : 34);

                    expect(
                        geometry.photographyTop
                    ).toBe(mobile ? 21 : 34);

                    if (mobile) {

                        expect(geometry.comfortsTop).toBe(34);
                        expect(geometry.relatedTop).toBe(34);

                    } else if (device.width <= 999) {

                        expect(geometry.comfortsTop).toBe(55);
                        expect(geometry.relatedTop).toBe(55);

                    } else {

                        expect(geometry.comfortsTop)
                            .toBeGreaterThanOrEqual(55);

                        expect(geometry.comfortsTop)
                            .toBeLessThanOrEqual(89);
                    }

                    expect(geometry.sectionGap)
                        .toBeGreaterThanOrEqual(0);

                    expect(geometry.sectionGap)
                        .toBeLessThanOrEqual(
                            mobile ? 120 : 180
                        );

                    expect(geometry.amenityColumns)
                        .toBe(mobile ? 1 : 2);

                    expect(geometry.scrollWidth)
                        .toBeLessThanOrEqual(
                            geometry.width + 1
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

                    const booking = main.locator(
                        '.vr-room-hero .vr-room-primary'
                    );

                    const bounds = await booking.boundingBox();

                    expect(bounds?.height)
                        .toBeGreaterThanOrEqual(48);

                    await booking.click({ trial: true });
                }

                expect(errors).toEqual([]);
            }
        );
    }
}
