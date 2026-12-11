import { doctors as defaultDoctors } from '../data/mockData';
import { readJSON, writeJSON } from './storage';

const DOCTORS_STORAGE_KEY = 'medicare_doctors';
const BOOKINGS_STORAGE_KEY = 'medicare_bookings';

export function formatLocalDate(dateObj) {
  const year = dateObj.getFullYear();
  const month = String(dateObj.getMonth() + 1).padStart(2, '0');
  const day = String(dateObj.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getOffsetDateString(offsetDays) {
  const date = new Date();
  date.setDate(date.getDate() + offsetDays);
  return formatLocalDate(date);
}

// Language stored by the language toggle (medicare_lang); defaults to Arabic.
function currentLang() {
  // medicare_lang is stored JSON-encoded (writeJSON), so '"en"' not 'en'.
  return readJSON('medicare_lang', 'ar');
}

function dateLocale(lang) {
  return (lang || currentLang()) === 'en' ? 'en-US' : 'ar-EG';
}

export function formatDisplayDate(dateStr, lang) {
  if (!dateStr) return '';
  const date = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(date.getTime())) return dateStr;
  return date.toLocaleDateString(dateLocale(lang), {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function formatShortDate(dateStr, lang) {
  if (!dateStr) return '';
  const date = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(date.getTime())) return dateStr;
  return date.toLocaleDateString(dateLocale(lang), {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });
}

// Format an 'HH:MM' slot as a 12-hour localized label, e.g. '٩:٠٠ ص' / '9:00 AM'.
// Works for any time the doctor's schedule produces, not just the old fixed slots.
export function formatTimeLabel(timeStr, lang) {
  if (!timeStr) return '';
  const [h, m] = String(timeStr).split(':').map(Number);
  if (!Number.isFinite(h) || !Number.isFinite(m)) return timeStr;
  const d = new Date();
  d.setHours(h, m, 0, 0);
  return d.toLocaleTimeString(dateLocale(lang), { hour: 'numeric', minute: '2-digit' });
}

// --- Weekly schedules (stored on the doctor record) ---
// Keyed by JS day-of-week: 0 = Sunday .. 6 = Saturday.
// Each day: { active: boolean, ranges: [{ start: 'HH:MM', end: 'HH:MM' }] }.
export const DEFAULT_SCHEDULE = {
  0: { active: false, ranges: [] },
  1: { active: true, ranges: [{ start: '09:00', end: '12:00' }, { start: '14:00', end: '18:00' }] },
  2: { active: true, ranges: [{ start: '09:00', end: '12:00' }, { start: '14:00', end: '18:00' }] },
  3: { active: true, ranges: [{ start: '09:00', end: '12:00' }, { start: '14:00', end: '18:00' }] },
  4: { active: true, ranges: [{ start: '09:00', end: '12:00' }, { start: '14:00', end: '18:00' }] },
  5: { active: true, ranges: [{ start: '09:00', end: '12:00' }, { start: '14:00', end: '18:00' }] },
  6: { active: true, ranges: [{ start: '09:00', end: '12:00' }, { start: '14:00', end: '18:00' }] },
};

export function getDoctorSchedule(doctor) {
  const stored = doctor?.schedule;
  if (!stored || typeof stored !== 'object') return DEFAULT_SCHEDULE;
  // Merge with the default so a partial schedule still behaves sensibly.
  const merged = {};
  for (let d = 0; d <= 6; d++) {
    const day = stored[d];
    merged[d] =
      day && typeof day === 'object'
        ? {
            active: day.active !== false,
            ranges: Array.isArray(day.ranges) ? day.ranges : [],
          }
        : DEFAULT_SCHEDULE[d];
  }
  return merged;
}

function toMinutes(timeStr) {
  const [h, m] = String(timeStr || '').split(':').map(Number);
  if (!Number.isFinite(h) || !Number.isFinite(m)) return NaN;
  return h * 60 + m;
}

function slotsForRange(start, end) {
  const from = toMinutes(start);
  const to = toMinutes(end);
  if (!Number.isFinite(from) || !Number.isFinite(to) || to <= from) return [];
  const out = [];
  for (let m = from; m + 30 <= to; m += 30) {
    out.push(`${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`);
  }
  return out;
}

// Availability is DERIVED from the doctor's weekly schedule (never stored):
// 30-minute slots for the next 14 days, skipping inactive days. The schedule
// IS the slots — no arbitrary filtering. A full-day range (00:00-23:30)
// produces 48 slots.
export function generateAvailabilitySlots(doctor = {}) {
  const schedule = getDoctorSchedule(doctor);
  const availability = {};
  const today = new Date();

  for (let i = 1; i <= 14; i++) {
    const date = new Date(today);
    date.setDate(today.getDate() + i);
    const day = schedule[date.getDay()];
    if (!day || !day.active) continue;
    const slots = [];
    for (const range of day.ranges || []) {
      slots.push(...slotsForRange(range.start, range.end));
    }
    if (slots.length > 0) {
      availability[formatLocalDate(date)] = slots;
    }
  }
  return availability;
}

export function getStoredDoctors() {
  const stored = readJSON(DOCTORS_STORAGE_KEY, null);
  let list;
  if (Array.isArray(stored)) {
    list = stored;
  } else {
    list = defaultDoctors;
  }
  // Always return fresh availability, computed from today (local time),
  // so availability never expires after 14 days and never depends on
  // when the data was first cached. Stored doctors keep their other fields.
  return list.map((d) => ({ ...d, availability: generateAvailabilitySlots(d) }));
}

export function saveStoredDoctors(doctorsList) {
  // Strip availability before writing: it is derived, not stored data.
  const stripped = (doctorsList || []).map((d) => {
    const { availability: _availability, ...rest } = d;
    return rest;
  });
  writeJSON(DOCTORS_STORAGE_KEY, stripped);
}

export function resetStoredDoctors() {
  writeJSON(DOCTORS_STORAGE_KEY, defaultDoctors.map((d) => {
    const { availability: _availability, ...rest } = d;
    return rest;
  }));
  return getStoredDoctors();
}

// --- Blocked time slots (doctor schedule management) ---
const BLOCKED_SLOTS_KEY = 'medicare_blocked_slots';
const blockedKey = (doctorId, date, time) => `${doctorId}|${date}|${time}`;

export function getBlockedSlots() {
  const stored = readJSON(BLOCKED_SLOTS_KEY, []);
  return Array.isArray(stored) ? stored : [];
}

export function isSlotBlocked(doctorId, date, time) {
  return getBlockedSlots().includes(blockedKey(doctorId, date, time));
}

export function toggleBlockedSlot(doctorId, date, time) {
  const key = blockedKey(doctorId, date, time);
  const list = getBlockedSlots();
  const idx = list.indexOf(key);
  if (idx >= 0) list.splice(idx, 1);
  else list.push(key);
  writeJSON(BLOCKED_SLOTS_KEY, list);
  return list;
}

// --- Contact messages (saved locally in this demo; visible to the admin) ---
const CONTACT_MESSAGES_KEY = 'medicare_contact_messages';

export function getContactMessages() {
  const stored = readJSON(CONTACT_MESSAGES_KEY, []);
  return Array.isArray(stored) ? stored : [];
}

export function saveContactMessage(msg) {
  const list = getContactMessages();
  list.push(msg);
  writeJSON(CONTACT_MESSAGES_KEY, list);
  return list;
}

export function deleteContactMessage(id) {
  const list = getContactMessages().filter((m) => m.id !== id);
  writeJSON(CONTACT_MESSAGES_KEY, list);
  return list;
}

export function ensureDemoBookingsSeeded() {
  if (readJSON(BOOKINGS_STORAGE_KEY, null) !== null) {
    return;
  }

  const seedBookings = [
    {
      id: 'booking-MC-10421',
      doctorId: 1,
      doctorName: 'د. سارة ميتشل',
      specialty: 'طب القلب',
      patientId: 'patient-1',
      patientName: 'محمد المريض',
      patientEmail: 'patient@demo.com',
      patientPhone: '+1 (555) 999-0001',
      date: getOffsetDateString(2),
      time: '10:00',
      price: 150,
      clinicName: 'عيادة رعاية القلب',
      clinicAddress: '٤٥٦ شارع المركز الطبي، جناح ٣٠٢، نيويورك، نيويورك ١٠٠٠١',
      reason: 'فحص سنوي لصحة القلب والأوعية الدموية ومراجعة تخطيط القلب',
      status: 'confirmed',
      createdAt: new Date(Date.now() - 86400000 * 2).toISOString(),
    },
    {
      id: 'booking-MC-10422',
      doctorId: 3,
      doctorName: 'د. إميلي تشين',
      specialty: 'الأمراض الجلدية',
      patientId: 'patient-1',
      patientName: 'محمد المريض',
      patientEmail: 'patient@demo.com',
      patientPhone: '+1 (555) 999-0001',
      date: getOffsetDateString(5),
      time: '14:30',
      price: 120,
      clinicName: 'عيادة نضارة الجلد',
      clinicAddress: '١٢٣ ممر الجمال، جناح ٢٠٥، نيويورك، نيويورك ١٠٠٠٣',
      reason: 'فحص دوري للبشرة واستشارة بشأن الحساسية',
      status: 'accepted',
      createdAt: new Date(Date.now() - 86400000 * 3).toISOString(),
    },
    {
      id: 'booking-MC-10398',
      doctorId: 2,
      doctorName: 'د. جيمس أندرسون',
      specialty: 'طب الأعصاب',
      patientId: 'patient-1',
      patientName: 'محمد المريض',
      patientEmail: 'patient@demo.com',
      patientPhone: '+1 (555) 999-0001',
      date: getOffsetDateString(-7),
      time: '11:00',
      price: 180,
      clinicName: 'معهد صحة الأعصاب',
      clinicAddress: '٧٨٩ جادة صحة الدماغ، جناح ٥٠١، نيويورك، نيويورك ١٠٠٠٢',
      reason: 'استشارة متابعة للوقاية من الصداع النصفي',
      status: 'accepted',
      createdAt: new Date(Date.now() - 86400000 * 14).toISOString(),
    },
    {
      id: 'booking-MC-10355',
      doctorId: 10,
      doctorName: 'د. روبرت تايلور',
      specialty: 'الطب العام',
      patientId: 'patient-1',
      patientName: 'محمد المريض',
      patientEmail: 'patient@demo.com',
      patientPhone: '+1 (555) 999-0001',
      date: getOffsetDateString(-21),
      time: '09:30',
      price: 80,
      clinicName: 'عيادة صحة الأسرة',
      clinicAddress: '٧٨٩ ممر الرعاية الأولية، جناح ١٠١، نيويورك، نيويورك ١٠٠١٠',
      reason: 'مراجعة شاملة لفحوصات الدم والفحص الصحي السنوي',
      status: 'accepted',
      createdAt: new Date(Date.now() - 86400000 * 28).toISOString(),
    },
    {
      id: 'booking-MC-10430',
      doctorId: 1,
      doctorName: 'د. سارة ميتشل',
      specialty: 'طب القلب',
      patientId: 'patient-demo-2',
      patientName: 'إيلينا رودريغيز',
      patientEmail: 'elena.rodriguez@example.com',
      patientPhone: '+1 (555) 310-4421',
      date: getOffsetDateString(1),
      time: '09:30',
      price: 150,
      clinicName: 'عيادة رعاية القلب',
      clinicAddress: '٤٥٦ شارع المركز الطبي، جناح ٣٠٢، نيويورك، نيويورك ١٠٠٠١',
      reason: 'متابعة ضغط الدم وإجراء تخطيط صدى القلب',
      status: 'confirmed',
      createdAt: new Date(Date.now() - 86400000).toISOString(),
    },
    {
      id: 'booking-MC-10431',
      doctorId: 1,
      doctorName: 'د. سارة ميتشل',
      specialty: 'طب القلب',
      patientId: 'patient-demo-3',
      patientName: 'ماركوس فانس',
      patientEmail: 'marcus.vance@example.com',
      patientPhone: '+1 (555) 774-8812',
      date: getOffsetDateString(3),
      time: '15:00',
      price: 150,
      clinicName: 'عيادة رعاية القلب',
      clinicAddress: '٤٥٦ شارع المركز الطبي، جناح ٣٠٢، نيويورك، نيويورك ١٠٠٠١',
      reason: 'متابعة القلب بعد اختبار الجهد',
      status: 'accepted',
      createdAt: new Date(Date.now() - 86400000 * 2).toISOString(),
    },
    {
      id: 'booking-MC-10412',
      doctorId: 1,
      doctorName: 'د. سارة ميتشل',
      specialty: 'طب القلب',
      patientId: 'patient-demo-4',
      patientName: 'كلير بينيت',
      patientEmail: 'claire.bennett@example.com',
      patientPhone: '+1 (555) 602-1190',
      date: getOffsetDateString(-4),
      time: '11:30',
      price: 150,
      clinicName: 'عيادة رعاية القلب',
      clinicAddress: '٤٥٦ شارع المركز الطبي، جناح ٣٠٢، نيويورك، نيويورك ١٠٠٠١',
      reason: 'تقييم أولي لخفقان القلب',
      status: 'cancelled',
      createdAt: new Date(Date.now() - 86400000 * 9).toISOString(),
    },
    {
      id: 'booking-MC-10435',
      doctorId: 5,
      doctorName: 'د. ليزا تومبسون',
      specialty: 'طب الأطفال',
      patientId: 'patient-demo-5',
      patientName: 'دانيال كيم',
      patientEmail: 'daniel.kim@example.com',
      patientPhone: '+1 (555) 881-2304',
      date: getOffsetDateString(4),
      time: '10:30',
      price: 100,
      clinicName: 'عيادة الأطفال السعداء',
      clinicAddress: '٨٩٠ طريق الأطفال، جناح ١٠٢، نيويورك، نيويورك ١٠٠٠٥',
      reason: 'تطعيمات الأطفال وفحص صحي للمدرسة',
      status: 'accepted',
      createdAt: new Date(Date.now() - 86400000 * 1).toISOString(),
    },
  ];

  writeJSON(BOOKINGS_STORAGE_KEY, seedBookings);
}

export function getBookingReference(bookingId) {
  if (!bookingId) return 'MC-00000';
  const match = bookingId.match(/MC-(\d+)/);
  if (match) return `MC-${match[1]}`;
  const digits = bookingId.replace(/\D/g, '').slice(-5) || '10001';
  return `MC-${digits}`;
}
