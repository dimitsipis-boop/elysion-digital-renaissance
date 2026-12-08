import { test, expect } from './fixtures.mjs';

for (const locale of ['en', 'el']) {

    for (const width of [320, 390, 1366, 1920]) {

        test(`Golden typography ${locale} ${width}px`, async ({ page }) => {

            await page.setViewportSize({
                width,
                height: width <= 390 ? 844 : 1080
            });

            const prefix = locale === 'el' ? '/el' : '';

            await page.goto(`${prefix}/`);

            const typography = await page.evaluate(() => {

                const root = getComputedStyle(
                    document.documentElement
                );

                const hero = document.querySelector(
                    '#hero-title'
                );

                const heroStyle = getComputedStyle(hero);

                return {
                    phi: parseFloat(
                        root.getPropertyValue('--gh-phi')
                    ),
                    bodySize: parseFloat(
                        getComputedStyle(document.body).fontSize
                    ),
                    heroSize: parseFloat(heroStyle.fontSize),
                    width: document.documentElement.clientWidth,
                    scrollWidth: document.documentElement.scrollWidth
                };
            });

            /*
             * Production CSS may serialize numeric tokens
             * with reduced decimal precision.
             * Source token accuracy is verified separately.
             */
            expect(typography.phi).toBeCloseTo(
                (1 + Math.sqrt(5)) / 2,
                5
            );

            expect(typography.bodySize)
                .toBeGreaterThanOrEqual(16);

            expect(typography.heroSize)
                .toBeGreaterThan(typography.bodySize);

            expect(typography.scrollWidth)
                .toBeLessThanOrEqual(typography.width + 1);

            await page.goto(
                `${prefix}/rooms/executive-spa/`
            );

            await expect(
                page.locator('#private-room-title')
            ).toBeVisible();

            const heading = await page.locator(
                '#private-room-title'
            ).evaluate(element => ({
                fontSize: parseFloat(
                    getComputedStyle(element).fontSize
                ),
                width: element.clientWidth,
                scrollWidth: element.scrollWidth
            }));

            expect(heading.fontSize)
                .toBeGreaterThanOrEqual(28);

            expect(heading.scrollWidth)
                .toBeLessThanOrEqual(heading.width + 1);
        });
    }
}
