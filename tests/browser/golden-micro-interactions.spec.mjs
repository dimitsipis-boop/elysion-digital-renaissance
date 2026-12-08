import { test, expect } from './fixtures.mjs';

const devices = [
    { width: 390, height: 844 },
    { width: 768, height: 1024 },
    { width: 1920, height: 1080 }
];

const isolatedControls = new Set([
    '[data-hero-previous]',
    '[data-hero-next]',
    '[data-hero-pause]'
]);

const selectors = [
    '#open-navigation',
    '[data-hero-previous]',
    '[data-hero-next]',
    '[data-hero-pause]',
    '[data-room-filter]',
    '[data-room-select]',
    '#open-room-comparison'
];

async function inspect(control) {

    return control.evaluate(element => {

        const style = getComputedStyle(element);

        return {
            animation: style.animationName,
            translate: style.translate,
            scale: style.scale,
            opacity: style.opacity,
            pointerEvents: style.pointerEvents
        };
    });
}

for (const locale of ['en', 'el']) {

    for (const device of devices) {

        for (const preference of ['reduce', 'no-preference']) {

            test(
                `Premium interactions ${locale} ${device.width}px ${preference}`,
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

                    const finePointer = await page.evaluate(
                        () => matchMedia(
                            '(hover: hover) and (pointer: fine)'
                        ).matches
                    );

                    for (const selector of selectors) {

                        const isolated =
                            isolatedControls.has(selector);

                        if (
                            selector === '[data-hero-pause]' &&
                            preference === 'reduce'
                        ) {
                            await expect(
                                page.locator(selector)
                            ).toBeHidden();

                            continue;
                        }

                        const control = page
                            .locator(selector)
                            .filter({ visible: true })
                            .first();

                        await expect(control).toBeVisible();

                        await control.scrollIntoViewIfNeeded();

                        await control.hover();

                        if (
                            preference === 'no-preference' && !isolated &&
                            finePointer
                        ) {

                            await expect.poll(async () =>
                                (await inspect(control)).animation
                            ).toContain('gh-micro-hover');

                            await expect.poll(async () =>
                                (await inspect(control)).translate
                            ).toBe('0px -1px');

                        } else {

                            expect(
                                (await inspect(control)).animation
                            ).not.toContain('gh-micro-hover');
                        }

                        expect(
                            (await inspect(control)).pointerEvents
                        ).not.toBe('none');

                        const geometry =
                            await control.boundingBox();

                        expect(geometry).not.toBeNull();

                        await page.mouse.move(
                            geometry.x + geometry.width / 2,
                            geometry.y + geometry.height / 2
                        );

                        await page.mouse.down();

                        try {

                            if (preference === 'no-preference' && !isolated) {

                                await expect.poll(async () =>
                                    parseFloat(
                                        (await inspect(control)).scale
                                    )
                                ).toBeCloseTo(0.97, 2);

                            } else {

                                expect(
                                    (await inspect(control)).scale
                                ).toBe('none');
                            }

                        } finally {

                            // Release outside the control to avoid
                            // opening dialogs during geometry tests.

                            await page.mouse.move(1, 1);
                            await page.mouse.up();
                        }

                        await expect.poll(async () =>
                            (await inspect(control)).scale
                        ).toBe('none');
                    }

                    await page.evaluate(() =>
                        window.scrollTo({
                            top: 0,
                            behavior: 'instant'
                        })
                    );

                    await page.locator(
                        '#open-navigation'
                    ).click();

                    await expect(
                        page.locator('#immersive-navigation')
                    ).toBeVisible();

                    await page.keyboard.press('Escape');

                    await expect(
                        page.locator('#immersive-navigation')
                    ).toBeHidden();

                    await expect(
                        page.locator('#open-navigation')
                    ).toBeFocused();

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
