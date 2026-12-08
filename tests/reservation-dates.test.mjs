import test from 'node:test';
import assert from 'node:assert/strict';

import {
  parseDate,
  addDays,
  nightsBetween,
  hotelToday,
  latestArrival,
  validateStay
} from '../src/lib/reservations/dates.mjs';

const today = '2027-06-01';

test('valid five-night stay', () => {
  assert.deepEqual(
    validateStay('2027-06-15', '2027-06-20', today),
    { valid: true, nights: 5 }
  );
});

test('one-night stay', () => {
  assert.equal(
    validateStay(today, '2027-06-02', today).valid,
    true
  );
});

test('past arrival rejected', () => {
  assert.equal(
    validateStay('2027-05-30', '2027-06-03', today).valid,
    false
  );
});

test('same-day departure rejected', () => {
  assert.equal(
    validateStay(today, today, today).valid,
    false
  );
});

test('reversed dates rejected', () => {
  assert.equal(
    validateStay('2027-06-10', today, today).valid,
    false
  );
});

test('90-night limit accepted', () => {
  assert.equal(
    validateStay(today, addDays(today, 90), today).valid,
    true
  );
});

test('91-night stay rejected', () => {
  assert.equal(
    validateStay(today, addDays(today, 91), today).valid,
    false
  );
});

test('invalid date rejected', () => {
  assert.throws(() => parseDate('2027-02-30'));
});

test('invalid format rejected', () => {
  assert.throws(() => parseDate('01/06/2027'));
});

test('leap year transition', () => {
  assert.equal(
    addDays('2028-02-28', 1),
    '2028-02-29'
  );
});

test('year transition', () => {
  assert.equal(
    addDays('2027-12-31', 1),
    '2028-01-01'
  );
});

test('daylight saving safe night count', () => {
  assert.equal(
    nightsBetween('2027-03-27', '2027-03-29'),
    2
  );
});

test('Athens hotel date', () => {
  assert.equal(
    hotelToday(new Date('2027-06-01T22:30:00Z')),
    '2027-06-02'
  );
});

test('arrival horizon', () => {
  assert.equal(
    latestArrival('2027-06-01'),
    '2030-06-01'
  );
});

test('leap day horizon', () => {
  assert.equal(
    latestArrival('2028-02-29'),
    '2031-02-28'
  );
});

test('arrival beyond horizon rejected', () => {
  assert.equal(
    validateStay(
      '2030-06-02',
      '2030-06-03',
      today
    ).valid,
    false
  );
});
