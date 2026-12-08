import { test, expect } from './fixtures.mjs';

const devices = [
    { width: 390, height: 844 },
    { width: 768, height: 1024 },
    { width: 1920, height: 1080 }
];

function seconds(value) {
    return value.trim().endsWith('ms')
        ? parseFloat(value) / 1000
        : parseFloat(value);
}

for (const locale of ['en', 'el']) {

    for (const device of devices) {

        for (const preference of ['reduce', 'no-preference']) {

            test(
                `Golden motion ${locale} ${device.width}px ${preference}`,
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

                    const slide = hero.locator(
                        '.vr-hero-slide.is-active'
                    );

                    await expect(slide).toHaveCount(1);

                    await expect(
                        hero.locator('#hero-title')
                    ).toBeVisible();

                    const duration = await slide.evaluate(
                        element =>
                            getComputedStyle(element)
                                .transitionDuration
                    );

                    expect(seconds(duration)).toBeCloseTo(
                        preference === 'reduce' ? 0 : .89,
                        3
                    );

                    const language = page.locator(
                        '.language-option'
                    ).first();

                    const languageDuration =
                        await language.evaluate(
                            element =>
                                getComputedStyle(element)
                                    .transitionDuration
                        );

                    expect(seconds(languageDuration))
                        .toBeCloseTo(
                            preference === 'reduce' ? 0 : .13,
                            3
                        );

                    const filter = page.locator(
                        '[data-room-filter]'
                    ).first();

                    const filterDuration =
                        await filter.evaluate(
                            element =>
                                getComputedStyle(element)
                                    .transitionDuration
                        );

                    for (const value of filterDuration.split(',')) {
                        expect(seconds(value)).toBeCloseTo(
                            preference === 'reduce' ? 0 : .21,
                            3
                        );
                    }

                    const pause = hero.locator(
                        '[data-hero-pause]'
                    );

                    if (preference === 'reduce') {

                        await expect(pause).toBeHidden();

                    } else {

                        await expect(pause).toBeVisible();

                        await pause.click();

                        await expect(pause).toHaveAttribute(
                            'aria-pressed', 'true'
                        );
                    }

                    await hero.locator(
                        '[data-hero-next]'
                    ).click();

                    await expect(
                        hero.locator('.vr-hero-slide.is-active')
                    ).toHaveAttribute('data-slide', '1');

                    await hero.locator(
                        '[data-hero-previous]'
                    ).click();

                    await expect(
                        hero.locator('.vr-hero-slide.is-active')
                    ).toHaveAttribute('data-slide', '0');

                    await expect(
                        hero.locator('.vr-hero-slide.is-active')
                    ).toHaveCount(1);

                    const geometry = await page.evaluate(() => ({
                        width:
                            document.documentElement.clientWidth,
                        scrollWidth:
                            document.documentElement.scrollWidth
                    }));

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
