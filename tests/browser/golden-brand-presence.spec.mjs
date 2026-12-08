import { test, expect } from './fixtures.mjs';

const devices = [
    { width: 320, height: 568 },
    { width: 390, height: 844 },
    { width: 768, height: 1024 },
    { width: 1199, height: 900 },
    { width: 1200, height: 900 },
    { width: 1920, height: 1080 },
    { width: 3840, height: 2160 }
];

for (const locale of ['en', 'el']) {

    for (const device of devices) {

        test(
            `Signature brand presence ${locale} ${device.width}px`,
            async ({ page }) => {

                await page.setViewportSize(device);

                const errors = [];

                page.on('pageerror', error => {
                    errors.push(error.message);
                });

                const prefix =
                    locale === 'el' ? '/el' : '';

                await page.goto(`${prefix}/`);

                const logo = page.locator(
                    '.vr-header-brand img'
                );

                await expect(logo).toBeVisible();

                await expect.poll(() =>
                    logo.evaluate(image =>
                        image.complete &&
                        image.naturalWidth > 0
                    )
                ).toBeTruthy();

                await expect(logo).toHaveAttribute(
                    'src',
                    '/brand/logo-white.svg'
                );

                const inspect = () =>
                    page.evaluate(() => {

                        const header = document.querySelector(
                            '#vr-header'
                        ).getBoundingClientRect();

                        const logoElement = document.querySelector(
                            '.vr-header-brand img'
                        );

                        const logo =
                            logoElement.getBoundingClientRect();

                        const menu = document.querySelector(
                            '#open-navigation'
                        ).getBoundingClientRect();

                        const actions = document.querySelector(
                            '.vr-header-actions'
                        ).getBoundingClientRect();

                        const style =
                            getComputedStyle(logoElement);

                        return {
                            width: logo.width,
                            height: logo.height,
                            top: logo.top,
                            bottom: logo.bottom,
                            left: logo.left,
                            right: logo.right,
                            center: logo.left + logo.width / 2,
                            headerTop: header.top,
                            headerBottom: header.bottom,
                            headerCenter:
                                header.left + header.width / 2,
                            menuRight: menu.right,
                            actionsLeft: actions.left,
                            opacity: style.opacity,
                            filter: style.filter,
                            objectFit: style.objectFit,
                            viewportWidth:
                                document.documentElement.clientWidth,
                            scrollWidth:
                                document.documentElement.scrollWidth
                        };
                    });

                function verifyGeometry(geometry) {

                    expect(geometry.width)
                        .toBeGreaterThan(0);

                    expect(geometry.height)
                        .toBeGreaterThan(0);

                    expect(geometry.top)
                        .toBeGreaterThanOrEqual(
                            geometry.headerTop - 1
                        );

                    expect(geometry.bottom)
                        .toBeLessThanOrEqual(
                            geometry.headerBottom + 1
                        );

                    expect(geometry.left)
                        .toBeGreaterThanOrEqual(
                            geometry.menuRight - 1
                        );

                    expect(geometry.right)
                        .toBeLessThanOrEqual(
                            geometry.actionsLeft + 1
                        );

                    expect(
                        Math.abs(
                            geometry.center -
                            geometry.headerCenter
                        )
                    ).toBeLessThanOrEqual(2);

                    expect(geometry.opacity).toBe('1');
                    expect(geometry.filter).toBe('none');

                    expect(geometry.scrollWidth)
                        .toBeLessThanOrEqual(
                            geometry.viewportWidth + 1
                        );

                    if (device.width >= 1200) {

                        expect(geometry.width)
                            .toBeGreaterThanOrEqual(189);

                        expect(geometry.width)
                            .toBeLessThanOrEqual(221);

                        expect(geometry.height)
                            .toBeLessThanOrEqual(85);

                        expect(geometry.objectFit)
                            .toBe('contain');
                    }
                }

                verifyGeometry(await inspect());

                await page.evaluate(() =>
                    window.scrollTo({
                        top: 500,
                        behavior: 'instant'
                    })
                );

                await expect(
                    page.locator('#vr-header')
                ).toHaveClass(/is-scrolled/);

                verifyGeometry(await inspect());

                await page.locator(
                    '#open-navigation'
                ).click();

                const navigation = page.locator(
                    '#immersive-navigation'
                );

                await expect(navigation).toBeVisible();

                await expect(
                    navigation.locator('.navigation-logo')
                ).toHaveAttribute(
                    'src',
                    '/brand/logo-dark.svg'
                );

                await page.keyboard.press('Escape');
                await expect(navigation).toBeHidden();

                expect(errors).toEqual([]);
            }
        );
    }
}
