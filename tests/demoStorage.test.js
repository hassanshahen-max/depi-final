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
const {
  formatLocalDate,
  getOffsetDateString,
  generateAvailabilitySlots,
  getStoredDoctors,
  saveStoredDoctors,
  getDoctorSchedule,
  DEFAULT_SCHEDULE,
  getBookingReference,
} = demoStorage;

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
  const doctor = { id: 1 };
  const a = generateAvailabilitySlots(doctor);
  const b = generateAvailabilitySlots(doctor);
  assert.deepEqual(a, b);
});

test('generateAvailabilitySlots covers the next 14 days, never a Sunday, slots are a subset', () => {
  const availability = generateAvailabilitySlots({ id: 2 });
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

test('generateAvailabilitySlots with the default schedule gives the full fixed slot list', () => {
  const availability = generateAvailabilitySlots({ id: 3 });
  const dates = Object.keys(availability);
  assert.ok(dates.length > 0);
  // No arbitrary %-filter anymore: every active day has all 14 default slots.
  for (const dateStr of dates) {
    assert.deepEqual(availability[dateStr], ALL_SLOTS);
  }
});

test('getDoctorSchedule returns the default schedule for doctors without one', () => {
  assert.deepEqual(getDoctorSchedule({ id: 1 }), DEFAULT_SCHEDULE);
  assert.deepEqual(getDoctorSchedule({}), DEFAULT_SCHEDULE);
  assert.deepEqual(getDoctorSchedule(null), DEFAULT_SCHEDULE);
});

test('generateAvailabilitySlots follows a custom weekly schedule', () => {
  // Only Mondays, 08:00-09:00 -> slots 08:00 and 08:30, no other days.
  const schedule = {
    0: { active: false, ranges: [] },
    1: { active: true, ranges: [{ start: '08:00', end: '09:00' }] },
    2: { active: false, ranges: [] },
    3: { active: false, ranges: [] },
    4: { active: false, ranges: [] },
    5: { active: false, ranges: [] },
    6: { active: false, ranges: [] },
  };
  const availability = generateAvailabilitySlots({ id: 9, schedule });
  const dates = Object.keys(availability).sort();
  assert.ok(dates.length >= 1, 'at least one Monday in the next 14 days');
  assert.ok(dates.length <= 2, 'at most two Mondays in the next 14 days');
  for (const dateStr of dates) {
    assert.equal(parseLocal(dateStr).getDay(), 1, `${dateStr} must be a Monday`);
    assert.deepEqual(availability[dateStr], ['08:00', '08:30']);
  }
});

test('generateAvailabilitySlots supports a full-day range (00:00-23:30)', () => {
  const schedule = {};
  for (let d = 0; d <= 6; d++) {
    schedule[d] = { active: true, ranges: [{ start: '00:00', end: '23:30' }] };
  }
  const availability = generateAvailabilitySlots({ id: 10, schedule });
  const dates = Object.keys(availability).sort();
  assert.equal(dates.length, 14, 'all 14 days are active');
  for (const dateStr of dates) {
    // Slots start at 00:00 and run while start + 30min <= end, so the last
    // start is 23:00 (47 slots); a 00:00-24:00 range gives the full 48.
    assert.equal(availability[dateStr].length, 47, `${dateStr} must have 47 half-hour slots`);
    assert.equal(availability[dateStr][0], '00:00');
    assert.equal(availability[dateStr][46], '23:00');
  }
  const fullDay = generateAvailabilitySlots({
    id: 11,
    schedule: Object.fromEntries(
      Array.from({ length: 7 }, (_, d) => [d, { active: true, ranges: [{ start: '00:00', end: '24:00' }] }])
    ),
  });
  assert.equal(Object.values(fullDay)[0].length, 48, '00:00-24:00 gives 48 slots');
});

test('a doctor schedule survives saveStoredDoctors (only availability is stripped)', () => {
  store.delete('medicare_doctors');
  const schedule = {
    0: { active: false, ranges: [] },
    1: { active: true, ranges: [{ start: '10:00', end: '11:00' }] },
    2: { active: false, ranges: [] },
    3: { active: false, ranges: [] },
    4: { active: false, ranges: [] },
    5: { active: false, ranges: [] },
    6: { active: true, ranges: [{ start: '16:00', end: '17:00' }] },
  };
  const doctors = getStoredDoctors();
  const updated = doctors.map((d) =>
    d.id === 1 ? { ...d, schedule } : d
  );
  saveStoredDoctors(updated);
  const reloaded = getStoredDoctors();
  const first = reloaded.find((d) => d.id === 1);
  assert.deepEqual(first.schedule, schedule, 'schedule must be stored');
  // Availability is re-derived from the saved schedule.
  const dates = Object.keys(first.availability).sort();
  assert.ok(dates.length > 0);
  for (const dateStr of dates) {
    const day = parseLocal(dateStr).getDay();
    if (day === 1) assert.deepEqual(first.availability[dateStr], ['10:00', '10:30']);
    else if (day === 6) assert.deepEqual(first.availability[dateStr], ['16:00', '16:30']);
    else assert.fail(`${dateStr} (day ${day}) must not have availability`);
  }
  store.delete('medicare_doctors');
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
