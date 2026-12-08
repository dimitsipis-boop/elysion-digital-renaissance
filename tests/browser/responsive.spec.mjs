import { test, expect } from './fixtures.mjs';
import { readFileSync } from 'node:fs';

const registry = readFileSync(
    new URL('../../src/data/rooms.ts', import.meta.url),
    'utf8'
);

const roomIds = Array.from(
    registry.matchAll(/\bid:\s*'([a-z0-9-]+)'/g),
    match => match[1]
);

if (
    roomIds.length !== 9 ||
    new Set(roomIds).size !== 9
) {
    throw new Error('Room registry integrity failure');
}

const viewports = [
    { name: 'compact-mobile', width: 320, height: 568 },
    { name: 'standard-mobile', width: 390, height: 844 },
    { name: 'large-mobile', width: 430, height: 932 },
    { name: 'tablet', width: 768, height: 1024 },
    { name: 'laptop', width: 1366, height: 768 },
    { name: 'full-hd', width: 1920, height: 1080 },
    { name: 'qhd', width: 2560, height: 1440 }
];

const routes = [];

for (const locale of ['en', 'el']) {

    const prefix = locale === 'el' ? '/el' : '';

    routes.push({
        locale,
        path: `${prefix}/`,
        homepage: true
    });

    for (const id of roomIds) {
        routes.push({
            locale,
            path: `${prefix}/rooms/${id}/`,
            homepage: false,
            roomId: id
        });
    }
}

for (const viewport of viewports) {

    test.describe(viewport.name, () => {

        test.use({
            viewport: {
                width: viewport.width,
                height: viewport.height
            },
            hasTouch: viewport.width <= 768
        });

        for (const route of routes) {

            test(
                `${route.locale} ${route.path} ${viewport.width}px`,
                async ({ page }) => {

                    const runtimeErrors = [];

                    page.on('pageerror', error => {
                        runtimeErrors.push(error.message);
                    });

                    const response = await page.goto(
                        route.path
                    );

                    expect(response?.status()).toBe(200);

                    await page.evaluate(async () => {
                        await document.fonts.ready;
                    });

                    await expect(
                        page.locator('html')
                    ).toHaveAttribute(
                        'lang',
                        route.locale
                    );

                    await expect(
                        page.locator('#vr-header')
                    ).toBeVisible();

                    const dimensions = await page.evaluate(() => ({

                        viewport:
                            document.documentElement.clientWidth,

                        document:
                            document.documentElement.scrollWidth,

                        body:
                            document.body.scrollWidth

                    }));

                    expect(
                        dimensions.document,
                        `Document horizontal overflow: ${JSON.stringify(dimensions)}`
                    ).toBeLessThanOrEqual(
                        dimensions.viewport + 1
                    );

                    expect(
                        dimensions.body,
                        `Body horizontal overflow: ${JSON.stringify(dimensions)}`
                    ).toBeLessThanOrEqual(
                        dimensions.viewport + 1
                    );

                    const logo = page.locator(
                        '.vr-header-brand img'
                    );

                    await expect(logo).toBeVisible();

                    expect(
                        await logo.evaluate(
                            image => image.complete
                                && image.naturalWidth > 0
                        )
                    ).toBeTruthy();

                    const menu = page.locator(
                        '#open-navigation'
                    );

                    await expect(menu).toBeVisible();

                    const menuBounds =
                        await menu.boundingBox();

                    expect(menuBounds).not.toBeNull();

                    expect(
                        menuBounds.width
                    ).toBeGreaterThanOrEqual(44);

                    expect(
                        menuBounds.height
                    ).toBeGreaterThanOrEqual(44);

                    const mobileBooking = page.locator(
                        '#vr-mobile-booking'
                    );

                    if (viewport.width <= 900) {
                        await expect(
                            mobileBooking
                        ).toBeVisible();
                    } else {
                        await expect(
                            mobileBooking
                        ).toBeHidden();
                    }

                    if (route.homepage) {

                        await expect(
                            page.locator('#hero-title')
                        ).toBeVisible();

                        await expect(
                            page.locator('#room-explorer')
                        ).toBeAttached();

                        await expect(
                            page.locator('#reservation-form')
                        ).toBeAttached();

                        await expect(
                            page.locator('[data-room-id]')
                        ).toHaveCount(9);

                    } else {

                        await expect(
                            page.locator('#private-room-title')
                        ).toBeVisible();

                        await expect(
                            page.locator('[data-room-page]')
                        ).toHaveAttribute(
                            'data-room-page',
                            route.roomId
                        );

                    }

                    const brokenImages = await page.evaluate(() => {

                        return Array.from(
                            document.images
                        ).filter(image => {

                            return image.hasAttribute('src')
                                && image.complete
                                && image.naturalWidth === 0;

                        }).map(image => image.getAttribute('src'));

                    });

                    expect(
                        brokenImages,
                        'Broken loaded images'
                    ).toEqual([]);

                    expect(
                        runtimeErrors,
                        'JavaScript runtime errors'
                    ).toEqual([]);
                }
            );
        }
    });
}
