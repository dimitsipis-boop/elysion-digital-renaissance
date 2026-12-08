import { test, expect } from './fixtures.mjs';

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
            `Golden editorial ${locale} ${device.width}px`,
            async ({ page }) => {

                await page.setViewportSize(device);

                const errors = [];

                page.on('pageerror', error => {
                    errors.push(error.message);
                });

                await page.goto(
                    locale === 'el' ? '/el/' : '/'
                );

                const layout = await page.evaluate(() => {

                    function columns(selector) {

                        const element =
                            document.querySelector(selector);

                        return getComputedStyle(element)
                            .gridTemplateColumns
                            .split(/\s+/)
                            .map(parseFloat);
                    }

                    return {
                        introduction: columns(
                            '.vr-editorial-introduction'
                        ),
                        stay: columns('#stay'),
                        dining: columns('#dining'),
                        collection: columns('.collection-grid'),
                        clientWidth:
                            document.documentElement.clientWidth,
                        scrollWidth:
                            document.documentElement.scrollWidth
                    };
                });

                if (device.width >= 901) {

                    expect(layout.introduction).toHaveLength(2);
                    expect(layout.stay).toHaveLength(2);
                    expect(layout.dining).toHaveLength(2);

                    expect(
                        layout.introduction[1] /
                        layout.introduction[0]
                    ).toBeCloseTo(phi, 2);

                    expect(
                        layout.stay[0] / layout.stay[1]
                    ).toBeCloseTo(phi, 2);

                    expect(
                        layout.dining[1] / layout.dining[0]
                    ).toBeCloseTo(phi, 2);

                } else {

                    expect(layout.introduction).toHaveLength(1);
                    expect(layout.stay).toHaveLength(1);
                    expect(layout.dining).toHaveLength(1);
                }

                if (device.width > 800) {

                    expect(layout.collection).toHaveLength(2);

                    expect(
                        layout.collection[0] /
                        layout.collection[1]
                    ).toBeCloseTo(phi, 2);

                } else {

                    expect(layout.collection).toHaveLength(1);
                }

                expect(layout.scrollWidth)
                    .toBeLessThanOrEqual(
                        layout.clientWidth + 1
                    );

                for (const selector of [
                    '#welcome',
                    '#stay',
                    '#dining',
                    '#discover',
                    '#collection-title',
                    '#room-explorer',
                    '#reservation-form'
                ]) {
                    await expect(
                        page.locator(selector)
                    ).toBeVisible();
                }

                await page.locator(
                    '#stay .vr-editorial-link'
                ).click({ trial: true });

                await page.locator(
                    '#dining .vr-editorial-link'
                ).click({ trial: true });

                expect(errors).toEqual([]);
            }
        );
    }
}
