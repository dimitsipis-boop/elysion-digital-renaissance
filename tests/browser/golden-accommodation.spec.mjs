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
            `Golden accommodation ${locale} ${device.width}px`,
            async ({ page }) => {

                await page.setViewportSize(device);

                const errors = [];

                page.on('pageerror', error => {
                    errors.push(error.message);
                });

                await page.goto(
                    locale === 'el' ? '/el/' : '/'
                );

                const explorer = page.locator('#room-explorer');

                await explorer.scrollIntoViewIfNeeded();

                const layout = await explorer.evaluate(element => {

                    const grid = element.querySelector(
                        '.explorer-layout'
                    );

                    const cover = element.querySelector(
                        '[data-room-cover]'
                    );

                    const heading = element.querySelector(
                        '.room-panel:not([hidden]) h3'
                    );

                    const image = cover.getBoundingClientRect();

                    return {
                        columns: getComputedStyle(grid)
                            .gridTemplateColumns
                            .split(/\s+/)
                            .map(parseFloat),
                        imageWidth: image.width,
                        imageHeight: image.height,
                        headingSize: parseFloat(
                            getComputedStyle(heading).fontSize
                        ),
                        documentWidth:
                            document.documentElement.clientWidth,
                        scrollWidth:
                            document.documentElement.scrollWidth
                    };
                });

                if (device.width >= 1000) {

                    expect(layout.columns).toHaveLength(2);

                    expect(
                        layout.columns[0] / layout.columns[1]
                    ).toBeCloseTo(phi, 2);

                } else {

                    expect(layout.columns).toHaveLength(1);
                }

                expect(layout.imageWidth).toBeGreaterThan(0);
                expect(layout.imageHeight).toBeGreaterThan(0);

                expect(
                    layout.imageWidth / layout.imageHeight
                ).toBeCloseTo(4 / 3, 2);

                expect(layout.headingSize)
                    .toBeGreaterThanOrEqual(28);

                expect(layout.scrollWidth)
                    .toBeLessThanOrEqual(
                        layout.documentWidth + 1
                    );

                const directory = explorer.locator(
                    '.room-directory button'
                );

                await expect(directory).toHaveCount(9);

                await expect(
                    directory.filter({
                        has: page.locator('span')
                    }).first()
                ).toBeVisible();

                const selected = explorer.locator(
                    '.room-directory button[aria-pressed="true"]'
                );

                await expect(selected).toHaveCount(1);

                const bounds = await selected.boundingBox();

                expect(bounds?.height)
                    .toBeGreaterThanOrEqual(48);

                const gallery = page.locator(
                    '#open-room-gallery'
                );

                await gallery.click({ trial: true });

                await page.locator(
                    '#open-room-comparison'
                ).click({ trial: true });

                const activePanel = explorer.locator(
                    '[data-room-id]:not([hidden])'
                );

                await expect(activePanel).toHaveCount(1);

                const amenities = activePanel.locator(
                    '.room-amenities summary'
                );

                await amenities.click();

                await expect(
                    activePanel.locator('.room-amenities')
                ).toHaveAttribute('open', '');

                await amenities.click();

                const reservation = activePanel.locator(
                    '.room-reserve'
                );

                await expect(reservation)
                    .toHaveAttribute('target', '_blank');

                const href = await reservation.getAttribute('href');

                expect(new URL(href).hostname).toBe(
                    'elysionhotellesvos.reserve-online.net'
                );

                await reservation.click({ trial: true });

                expect(errors).toEqual([]);
            }
        );
    }
}
