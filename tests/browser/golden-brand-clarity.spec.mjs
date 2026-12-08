import { test, expect } from './fixtures.mjs';

const devices = [
    { width: 320, height: 568, dpr: 1 },
    { width: 390, height: 844, dpr: 3 },
    { width: 768, height: 1024, dpr: 2 },
    { width: 1920, height: 1080, dpr: 1 },
    { width: 2560, height: 1440, dpr: 2 },
    { width: 3840, height: 2160, dpr: 1 }
];

async function verifyLogo(locator, filename) {

    await expect(locator).toBeVisible();

    await locator.scrollIntoViewIfNeeded();

    await expect.poll(() =>
        locator.evaluate(image =>
            image.complete && image.naturalWidth > 0
        )
    ).toBeTruthy();

    await expect(locator).toHaveAttribute(
        'src',
        `/brand/${filename}`
    );

    const appearance = await locator.evaluate(image => {

        const style = getComputedStyle(image);
        const rect = image.getBoundingClientRect();

        return {
            opacity: style.opacity,
            filter: style.filter,
            width: rect.width,
            height: rect.height,
            naturalWidth: image.naturalWidth,
            naturalHeight: image.naturalHeight,
            objectFit: style.objectFit
        };
    });

    expect(appearance.opacity).toBe('1');
    expect(appearance.filter).toBe('none');

    expect(appearance.width).toBeGreaterThan(0);
    expect(appearance.height).toBeGreaterThan(0);

    const ratio =
        appearance.naturalWidth / appearance.naturalHeight;

    const rendered =
        appearance.width / appearance.height;

    if (appearance.objectFit !== 'contain') {
        expect(rendered / ratio).toBeCloseTo(1, 1);
    }
}

for (const locale of ['en', 'el']) {

    for (const device of devices) {

        test.describe(
            `Brand clarity ${locale} ${device.width}px`,
            () => {

                test.use({
                    viewport: {
                        width: device.width,
                        height: device.height
                    },
                    deviceScaleFactor: device.dpr
                });

                test('SVG identity and rendering', async ({ page }) => {

                    const errors = [];

                    page.on('pageerror', error => {
                        errors.push(error.message);
                    });

                    const prefix = locale === 'el' ? '/el' : '';

                    await page.goto(`${prefix}/`);

                    expect(
                        await page.evaluate(() => devicePixelRatio)
                    ).toBe(device.dpr);

                    for (const filename of [
                        'logo-original.svg',
                        'logo-white.svg',
                        'logo-dark.svg'
                    ]) {

                        const response = await page.request.get(
                            `/brand/${filename}`
                        );

                        expect(response.status()).toBe(200);

                        expect(
                            response.headers()['content-type']
                        ).toContain('image/svg+xml');
                    }

                    await verifyLogo(
                        page.locator('.vr-header-brand img'),
                        'logo-white.svg'
                    );

                    await page.locator(
                        '#open-navigation'
                    ).click();

                    await verifyLogo(
                        page.locator(
                            '#immersive-navigation .navigation-logo'
                        ),
                        'logo-dark.svg'
                    );

                    await page.keyboard.press('Escape');

                    await expect(
                        page.locator('#immersive-navigation')
                    ).toBeHidden();

                    await verifyLogo(
                        page.locator('.official-footer-logo'),
                        'logo-white.svg'
                    );

                    await page.goto(
                        `${prefix}/rooms/grand-suite/`
                    );

                    await verifyLogo(
                        page.locator('.vr-room-closing > img'),
                        'logo-white.svg'
                    );

                    const dimensions = await page.evaluate(() => ({
                        width: document.documentElement.clientWidth,
                        scrollWidth:
                            document.documentElement.scrollWidth
                    }));

                    expect(dimensions.scrollWidth)
                        .toBeLessThanOrEqual(dimensions.width + 1);

                    expect(errors).toEqual([]);
                });
            }
        );
    }
}
