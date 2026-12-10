// Unit tests for the storage/date helpers (node:test, no new dependencies).
// This file is NOT imported by src/ — run it with `npm test`.

import test from 'node:test';
import assert from 'node:assert/strict';

// Minimal in-memory localStorage shim, installed before importing the modules.
const store = new Map();
globalThis.localStorage = {
  getItem: (k) => (store.has(k) ? store.get(k) : null),
  setItem: (k, v) => store.set(k, String(v)),
  removeItem: (k) => store.delete(k),
  clear: () => store.clear(),
};

const { readJSON } = await import('../src/utils/storage.js');
const { splitLanguages } = await import('../src/utils/helpers.js');
const demoStorage = await import('../src/utils/demoStorage.js');
const { formatLocalDate, getOffsetDateString, generateAvailabilitySlots, getStoredDoctors, getBookingReference } = demoStorage;

const ALL_SLOTS = [
  '09:00', '09:30', '10:00', '10:30', '11:00', '11:30',
  '14:00', '14:30', '15:00', '15:30', '16:00', '16:30',
  '17:00', '17:30',
];

function parseLocal(dateStr) {
  const [y, m, d] = dateStr.split('-').map(Number);
  return new Date(y, m - 1, d);
}

test('formatLocalDate uses local time, YYYY-MM-DD', () => {
  assert.equal(formatLocalDate(new Date(2026, 0, 5)), '2026-01-05');
  assert.equal(formatLocalDate(new Date(2026, 11, 31)), '2026-12-31');
});

test('getOffsetDateString is relative to today', () => {
  assert.equal(getOffsetDateString(0), formatLocalDate(new Date()));
  const d = new Date();
  d.setDate(d.getDate() + 3);
  assert.equal(getOffsetDateString(3), formatLocalDate(d));
});

test('readJSON returns the fallback on corrupt JSON and never throws', () => {
  store.set('medicare_test_corrupt', '{not json');
  assert.deepEqual(readJSON('medicare_test_corrupt', []), []);
  assert.equal(readJSON('medicare_test_missing', 'fallback'), 'fallback');
});

test('splitLanguages handles Arabic and Latin commas', () => {
  assert.deepEqual(splitLanguages('الإنجليزية، الإسبانية'), ['الإنجليزية', 'الإسبانية']);
  assert.deepEqual(splitLanguages('English, Spanish'), ['English', 'Spanish']);
  assert.deepEqual(splitLanguages('الإنجليزية, الإسبانية'), ['الإنجليزية', 'الإسبانية']);
  assert.deepEqual(splitLanguages(''), []);
  assert.deepEqual(splitLanguages(null), []);
});

test('getBookingReference extracts the MC reference', () => {
  assert.equal(getBookingReference('booking-MC-10421'), 'MC-10421');
  assert.equal(getBookingReference(null), 'MC-00000');
  assert.equal(getBookingReference(''), 'MC-00000');
});

test('generateAvailabilitySlots is deterministic for the same doctor', () => {
  const a = generateAvailabilitySlots(1);
  const b = generateAvailabilitySlots(1);
  assert.deepEqual(a, b);
});

test('generateAvailabilitySlots covers the next 14 days, never a Sunday, slots are a subset', () => {
  const availability = generateAvailabilitySlots(2);
  const dates = Object.keys(availability).sort();
  assert.ok(dates.length > 0, 'should have available dates');
  assert.ok(dates.length <= 14, 'at most 14 days');
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  for (const dateStr of dates) {
    const date = parseLocal(dateStr);
    assert.notEqual(date.getDay(), 0, `${dateStr} must not be a Sunday`);
    const diffDays = Math.round((date - today) / 86400000);
    assert.ok(diffDays >= 1 && diffDays <= 14, `${dateStr} must be within the next 14 days`);
    assert.ok(availability[dateStr].length > 0);
    for (const slot of availability[dateStr]) {
      assert.ok(ALL_SLOTS.includes(slot), `${slot} must be in the slot list`);
    }
  }
});

test('getStoredDoctors returns 16 doctors with fresh availability', () => {
  store.delete('medicare_doctors');
  const doctors = getStoredDoctors();
  assert.equal(doctors.length, 16);
  for (const d of doctors) {
    assert.ok(d.availability, `${d.name} should have availability`);
    assert.ok(Object.keys(d.availability).length > 0);
  }
  // Calling twice gives the same (deterministic) availability.
  const again = getStoredDoctors();
  assert.deepEqual(
    doctors.map((d) => d.availability),
    again.map((d) => d.availability)
  );
});
