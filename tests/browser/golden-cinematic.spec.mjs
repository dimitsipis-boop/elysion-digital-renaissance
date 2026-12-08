import { test, expect } from './fixtures.mjs';

const devices = [
    { width: 390, height: 844 },
    { width: 768, height: 1024 },
    { width: 1920, height: 1080 }
];

for (const locale of ['en', 'el']) {

    for (const device of devices) {

        for (const preference of ['reduce', 'no-preference']) {

            test(
                `Cinematic entrance ${locale} ${device.width}px ${preference}`,
                async ({ page }) => {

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

                    const hero = page.locator('.vr-hero');

                    const title = hero.locator(
                        '#hero-title'
                    );

                    const activeImage = hero.locator(
                        '.vr-hero-slide.is-active img'
                    );

                    await expect(title).toBeVisible();

                    await expect.poll(() =>
                        activeImage.evaluate(image =>
                            image.complete &&
                            image.naturalWidth > 0
                        )
                    ).toBeTruthy();

                    const state = await activeImage.evaluate(
                        image => {

                            const style =
                                getComputedStyle(image);

                            return {
                                animation:
                                    style.animationName,
                                duration:
                                    style.animationDuration
                            };
                        }
                    );

                    const titleOpacity = await title.evaluate(
                        element =>
                            getComputedStyle(element).opacity
                    );

                    expect(titleOpacity).toBe('1');

                    if (preference === 'reduce') {

                        expect(state.animation).toBe('none');

                        await expect(
                            hero.locator('[data-hero-pause]')
                        ).toBeHidden();

                        expect(
                            await title.evaluate(
                                element =>
                                    getComputedStyle(element)
                                        .animationName
                            )
                        ).toBe('none');

                    } else {

                        expect(state.animation)
                            .not.toBe('none');

                        expect(parseFloat(state.duration))
                            .toBeCloseTo(8, 2);

                        const pause = hero.locator(
                            '[data-hero-pause]'
                        );

                        await pause.click();

                        await expect(pause).toHaveAttribute(
                            'aria-pressed', 'true'
                        );

                        await expect(hero).toHaveClass(
                            /is-motion-paused/
                        );

                        expect(
                            await activeImage.evaluate(
                                image =>
                                    getComputedStyle(image)
                                        .animationPlayState
                            )
                        ).toBe('paused');

                        await pause.click();

                        await expect(pause).toHaveAttribute(
                            'aria-pressed', 'false'
                        );

                        await expect.poll(() =>
                            activeImage.evaluate(
                                image =>
                                    getComputedStyle(image)
                                        .animationPlayState
                            )
                        ).toBe('running');

                        await page.evaluate(() =>
                            window.scrollTo({
                                top: document.documentElement
                                    .scrollHeight,
                                behavior: 'instant'
                            })
                        );

                        await expect(hero).toHaveClass(
                            /is-motion-paused/
                        );

                        await page.evaluate(() =>
                            window.scrollTo({
                                top: 0,
                                behavior: 'instant'
                            })
                        );

                        await expect.poll(() =>
                            activeImage.evaluate(
                                image =>
                                    getComputedStyle(image)
                                        .animationPlayState
                            )
                        ).toBe('running');

                        await pause.click();
                    }

                    await hero.locator(
                        '[data-hero-next]'
                    ).click();

                    await expect(
                        hero.locator('.vr-hero-slide.is-active')
                    ).toHaveAttribute('data-slide', '1');

                    await expect(
                        hero.locator('.vr-hero-slide.is-active')
                    ).toHaveCount(1);

                    await page.emulateMedia({
                        reducedMotion: 'reduce'
                    });

                    await expect.poll(() =>
                        activeImage.evaluate(
                            image =>
                                getComputedStyle(image)
                                    .animationName
                        )
                    ).toBe('none');

                    await expect(title).toBeVisible();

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
