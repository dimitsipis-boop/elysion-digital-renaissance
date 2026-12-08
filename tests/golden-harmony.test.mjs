import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const css = readFileSync(
    new URL(
        '../src/styles/renaissance/golden-harmony.css',
        import.meta.url
    ),
    'utf8'
);

function token(name) {

    const match = css.match(
        new RegExp(`--gh-${name}:\\s*([^;]+);`)
    );

    assert.ok(match, `Missing token: ${name}`);

    return match[1].trim();
}

function number(name) {

    const value = Number.parseFloat(token(name));

    assert.ok(Number.isFinite(value));

    return value;
}

function near(actual, expected, tolerance = 0.00001) {
    assert.ok(
        Math.abs(actual - expected) <= tolerance,
        `${actual} differs from ${expected}`
    );
}

test('GH: golden ratio mathematical accuracy', () => {

    near(
        number('phi'),
        (1 + Math.sqrt(5)) / 2
    );
});

test('GH: reciprocal ratio', () => {

    near(
        number('inverse'),
        1 / number('phi')
    );
});

test('GH: complementary ratio', () => {

    near(
        number('inverse') + number('complement'),
        1
    );
});

test('GH: grid fractions maintain golden proportion', () => {

    near(
        number('grid-primary') /
            number('grid-secondary'),
        number('phi')
    );
});

test('GH: grid percentages total 100 percent', () => {

    near(
        number('grid-major') + number('grid-minor'),
        100
    );
});

test('GH: grid percentage ratio', () => {

    near(
        number('grid-major') /
            number('grid-minor'),
        number('phi')
    );
});

test('GH: reciprocal photography proportions', () => {

    near(
        number('ratio-landscape') *
            number('ratio-portrait'),
        1
    );
});

test('GH: Fibonacci spacing consistency', () => {

    const spacing = Array.from(
        { length: 9 },
        (_, index) => number(`space-${index + 1}`)
    );

    for (let index = 2; index < spacing.length; index++) {

        assert.equal(
            spacing[index],
            spacing[index - 1] + spacing[index - 2]
        );
    }
});

test('GH: typography golden progression', () => {

    const scale = [
        'type-body',
        'type-subheading',
        'type-heading',
        'type-display',
        'type-monumental'
    ].map(number);

    for (let index = 1; index < scale.length; index++) {

        near(
            scale[index] / scale[index - 1],
            number('phi'),
            0.001
        );
    }
});

test('GH: readable body line height', () => {

    assert.ok(number('line-body') >= 1.5);
    assert.ok(number('line-body') <= 1.8);
});

test('GH: minimum interaction target', () => {

    assert.ok(number('touch-target') >= 48);
});

test('GH: comfortable reading measure', () => {

    assert.ok(number('reading-width') >= 45);
    assert.ok(number('reading-width') <= 75);
});

test('GH: motion rhythm progression', () => {

    const durations = [
        'duration-fast',
        'duration-normal',
        'duration-slow',
        'duration-reveal',
        'duration-cinematic'
    ].map(number);

    for (let index = 2; index < durations.length; index++) {

        assert.equal(
            durations[index],
            durations[index - 1] + durations[index - 2]
        );
    }
});

test('GH: responsive tokens use fluid boundaries', () => {

    for (const name of [
        'fluid-subheading',
        'fluid-heading',
        'fluid-display',
        'fluid-monumental',
        'gutter',
        'content-gap',
        'section-space'
    ]) {
        assert.match(token(name), /^clamp\(/);
    }
});

test('GH: no duplicate token definitions', () => {

    const definitions = Array.from(
        css.matchAll(/--gh-[a-z0-9-]+(?=:)/g),
        match => match[0]
    );

    assert.equal(
        definitions.length,
        new Set(definitions).size
    );
});
