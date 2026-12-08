import { test, expect } from './fixtures.mjs';

for (const locale of ['en', 'el']) {

    for (const width of [320, 390, 1366, 1920]) {

        test(`Golden rhythm ${locale} ${width}px`, async ({ page }) => {

            await page.setViewportSize({
                width,
                height: width <= 390 ? 844 : 1080
            });

            await page.goto(locale === 'el' ? '/el/' : '/');

            const rhythm = await page.evaluate(() => {

                const root = getComputedStyle(
                    document.documentElement
                );

                const layout = document.querySelector(
                    '#room-explorer .explorer-layout'
                );

                const directory = document.querySelector(
                    '#room-explorer .room-directory'
                );

                return {
                    spacing: Array.from(
                        { length: 9 },
                        (_, i) => parseFloat(
                            root.getPropertyValue(
                                `--gh-space-${i + 1}`
                            )
                        )
                    ),
                    gap: parseFloat(
                        getComputedStyle(layout).columnGap
                    ),
                    directoryMargin: parseFloat(
                        getComputedStyle(directory).marginTop
                    ),
                    clientWidth: document.documentElement.clientWidth,
                    scrollWidth: document.documentElement.scrollWidth
                };
            });

            expect(rhythm.spacing).toEqual([
                5, 8, 13, 21, 34, 55, 89, 144, 233
            ]);

            const expectedGap = width <= 767
                ? 21
                : Math.min(89, Math.max(21, width * 0.04));

            expect(rhythm.gap).toBeCloseTo(
                expectedGap,
                1
            );

            expect(rhythm.directoryMargin).toBe(
                width <= 767 ? 34 : 55
            );

            expect(rhythm.scrollWidth)
                .toBeLessThanOrEqual(rhythm.clientWidth + 1);

            await page.locator('#open-room-gallery')
                .click({ trial: true });

            await page.locator('#open-room-comparison')
                .click({ trial: true });
        });
    }
}
