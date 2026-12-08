import { test, expect } from './fixtures.mjs';

const devices = [
    { width: 390, height: 844 },
    { width: 768, height: 1024 },
    { width: 1920, height: 1080 }
];

const selectors = [
    '#welcome h2',
    '#stay h2',
    '#dining h2',
    '#discover h2',
    '#collection-title',
    '#room-explorer-title'
];

for (const locale of ['en', 'el']) {

    for (const device of devices) {

        for (const preference of ['reduce', 'no-preference']) {

            test(
                `Editorial reveal ${locale} ${device.width}px ${preference}`,
                async ({ page }) => {

                    test.setTimeout(60000);

                    await page.setViewportSize(device);

                    await page.emulateMedia({
                        reducedMotion: preference
                    });

                    const errors = [];

                    page.on('pageerror', error => {
                        errors.push(error.message);
                    });

                    const prefix =
                        locale === 'el' ? '/el' : '';

                    await page.goto(`${prefix}/`);

                    for (const selector of selectors) {

                        const heading =
                            page.locator(selector).first();

                        await expect(heading).toBeVisible();

                        await heading.evaluate(element => {
                            element.scrollIntoView({
                                block: 'center',
                                behavior: 'instant'
                            });
                        });

                        await expect(heading).toBeVisible();

                        expect(
                            await heading.evaluate(
                                element =>
                                    getComputedStyle(element).opacity
                            )
                        ).toBe('1');

                        if (preference === 'reduce') {

                            await expect(heading)
                                .not.toHaveAttribute(
                                    'data-gh-reveal',
                                    'played'
                                );

                            expect(
                                await heading.evaluate(
                                    element =>
                                        element.getAnimations()
                                            .filter(animation =>
                                                animation.id ===
                                                'gh-editorial-reveal'
                                            ).length
                                )
                            ).toBe(0);

                        } else {

                            await expect(heading)
                                .toHaveAttribute(
                                    'data-gh-reveal',
                                    'played'
                                );
                        }
                    }

                    await page.emulateMedia({
                        reducedMotion: 'reduce'
                    });

                    await expect.poll(() =>
                        page.evaluate(() =>
                            document.getAnimations()
                                .filter(animation =>
                                    animation.id ===
                                    'gh-editorial-reveal'
                                ).length
                        )
                    ).toBe(0);

                    await page.evaluate(() =>
                        window.scrollTo({
                            top: 0,
                            behavior: 'instant'
                        })
                    );

                    await expect(
                        page.locator('#hero-title')
                    ).toBeVisible();

                    const geometry = await page.evaluate(
                        () => ({
                            width:
                                document.documentElement.clientWidth,
                            scrollWidth:
                                document.documentElement.scrollWidth
                        })
                    );

                    expect(geometry.scrollWidth)
                        .toBeLessThanOrEqual(
                            geometry.width + 1
                        );

                    expect(errors).toEqual([]);
                }
            );
        }
    }
}

test.describe('Editorial progressive enhancement', () => {

    test.use({
        javaScriptEnabled: false
    });

    for (const locale of ['en', 'el']) {

        test(
            `Editorial content without JavaScript ${locale}`,
            async ({ page }) => {

                const prefix =
                    locale === 'el' ? '/el' : '';

                await page.goto(`${prefix}/`);

                await expect(
                    page.locator('#hero-title')
                ).toBeVisible();

                for (const selector of selectors) {

                    const heading =
                        page.locator(selector).first();

                    await expect(heading).toBeVisible();

                    await expect(heading)
                        .not.toHaveAttribute(
                            'data-gh-reveal',
                            'played'
                        );
                }
            }
        );
    }
});
