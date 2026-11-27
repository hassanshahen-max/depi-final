import { doctors as defaultDoctors } from '../data/mockData';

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

export function formatDisplayDate(dateStr) {
  if (!dateStr) return '';
  const date = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(date.getTime())) return dateStr;
  return date.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function formatShortDate(dateStr) {
  if (!dateStr) return '';
  const date = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(date.getTime())) return dateStr;
  return date.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });
}

export function generateAvailabilitySlots() {
  const availability = {};
  const today = new Date();
  const allSlots = [
    '09:00', '09:30', '10:00', '10:30', '11:00', '11:30',
    '14:00', '14:30', '15:00', '15:30', '16:00', '16:30',
    '17:00', '17:30',
  ];

  for (let i = 1; i <= 14; i++) {
    const date = new Date(today);
    date.setDate(today.getDate() + i);
    if (date.getDay() === 0) continue;
    const dateStr = formatLocalDate(date);
    availability[dateStr] = allSlots.filter((_, idx) => (idx + i) % 3 !== 0);
  }
  return availability;
}

export function getStoredDoctors() {
  const stored = localStorage.getItem(DOCTORS_STORAGE_KEY);
  if (stored) {
    try {
      const parsed = JSON.parse(stored);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    } catch {
      localStorage.removeItem(DOCTORS_STORAGE_KEY);
    }
  }
  localStorage.setItem(DOCTORS_STORAGE_KEY, JSON.stringify(defaultDoctors));
  return defaultDoctors;
}

export function saveStoredDoctors(doctorsList) {
  localStorage.setItem(DOCTORS_STORAGE_KEY, JSON.stringify(doctorsList));
}

export function resetStoredDoctors() {
  localStorage.setItem(DOCTORS_STORAGE_KEY, JSON.stringify(defaultDoctors));
  return defaultDoctors;
}

export function ensureDemoBookingsSeeded() {
  if (localStorage.getItem(BOOKINGS_STORAGE_KEY) !== null) {
    return;
  }

  const seedBookings = [
    {
      id: 'booking-MC-10421',
      doctorId: 1,
      doctorName: 'Dr. Sarah Mitchell',
      specialty: 'Cardiology',
      patientId: 'patient-1',
      patientName: 'John Patient',
      patientEmail: 'patient@demo.com',
      patientPhone: '+1 (555) 999-0001',
      date: getOffsetDateString(2),
      time: '10:00',
      price: 150,
      clinicName: 'HeartCare Clinic',
      clinicAddress: '456 Medical Center Drive, Suite 302, New York, NY 10001',
      reason: 'Annual cardiovascular wellness screening and ECG review',
      status: 'confirmed',
      createdAt: new Date(Date.now() - 86400000 * 2).toISOString(),
    },
    {
      id: 'booking-MC-10422',
      doctorId: 3,
      doctorName: 'Dr. Emily Chen',
      specialty: 'Dermatology',
      patientId: 'patient-1',
      patientName: 'John Patient',
      patientEmail: 'patient@demo.com',
      patientPhone: '+1 (555) 999-0001',
      date: getOffsetDateString(5),
      time: '14:30',
      price: 120,
      clinicName: 'SkinGlow Dermatology',
      clinicAddress: '123 Beauty Lane, Suite 205, New York, NY 10003',
      reason: 'Routine skin check and allergy consultation',
      status: 'accepted',
      createdAt: new Date(Date.now() - 86400000 * 3).toISOString(),
    },
    {
      id: 'booking-MC-10398',
      doctorId: 2,
      doctorName: 'Dr. James Anderson',
      specialty: 'Neurology',
      patientId: 'patient-1',
      patientName: 'John Patient',
      patientEmail: 'patient@demo.com',
      patientPhone: '+1 (555) 999-0001',
      date: getOffsetDateString(-7),
      time: '11:00',
      price: 180,
      clinicName: 'NeuroHealth Institute',
      clinicAddress: '789 Brain Health Boulevard, Suite 501, New York, NY 10002',
      reason: 'Follow-up consultation for migraine prevention',
      status: 'accepted',
      createdAt: new Date(Date.now() - 86400000 * 14).toISOString(),
    },
    {
      id: 'booking-MC-10355',
      doctorId: 10,
      doctorName: 'Dr. Robert Taylor',
      specialty: 'General Medicine',
      patientId: 'patient-1',
      patientName: 'John Patient',
      patientEmail: 'patient@demo.com',
      patientPhone: '+1 (555) 999-0001',
      date: getOffsetDateString(-21),
      time: '09:30',
      price: 80,
      clinicName: 'Family Health Clinic',
      clinicAddress: '789 Primary Care Lane, Suite 101, New York, NY 10010',
      reason: 'Comprehensive blood work review and annual physical',
      status: 'accepted',
      createdAt: new Date(Date.now() - 86400000 * 28).toISOString(),
    },
    {
      id: 'booking-MC-10430',
      doctorId: 1,
      doctorName: 'Dr. Sarah Mitchell',
      specialty: 'Cardiology',
      patientId: 'patient-demo-2',
      patientName: 'Elena Rodriguez',
      patientEmail: 'elena.rodriguez@example.com',
      patientPhone: '+1 (555) 310-4421',
      date: getOffsetDateString(1),
      time: '09:30',
      price: 150,
      clinicName: 'HeartCare Clinic',
      clinicAddress: '456 Medical Center Drive, Suite 302, New York, NY 10001',
      reason: 'Blood pressure management and echocardiogram',
      status: 'confirmed',
      createdAt: new Date(Date.now() - 86400000).toISOString(),
    },
    {
      id: 'booking-MC-10431',
      doctorId: 1,
      doctorName: 'Dr. Sarah Mitchell',
      specialty: 'Cardiology',
      patientId: 'patient-demo-3',
      patientName: 'Marcus Vance',
      patientEmail: 'marcus.vance@example.com',
      patientPhone: '+1 (555) 774-8812',
      date: getOffsetDateString(3),
      time: '15:00',
      price: 150,
      clinicName: 'HeartCare Clinic',
      clinicAddress: '456 Medical Center Drive, Suite 302, New York, NY 10001',
      reason: 'Post-stress test cardiac follow-up',
      status: 'accepted',
      createdAt: new Date(Date.now() - 86400000 * 2).toISOString(),
    },
    {
      id: 'booking-MC-10412',
      doctorId: 1,
      doctorName: 'Dr. Sarah Mitchell',
      specialty: 'Cardiology',
      patientId: 'patient-demo-4',
      patientName: 'Claire Bennett',
      patientEmail: 'claire.bennett@example.com',
      patientPhone: '+1 (555) 602-1190',
      date: getOffsetDateString(-4),
      time: '11:30',
      price: 150,
      clinicName: 'HeartCare Clinic',
      clinicAddress: '456 Medical Center Drive, Suite 302, New York, NY 10001',
      reason: 'Initial heart palpitations evaluation',
      status: 'cancelled',
      createdAt: new Date(Date.now() - 86400000 * 9).toISOString(),
    },
    {
      id: 'booking-MC-10435',
      doctorId: 5,
      doctorName: 'Dr. Lisa Thompson',
      specialty: 'Pediatrics',
      patientId: 'patient-demo-5',
      patientName: 'Daniel Kim',
      patientEmail: 'daniel.kim@example.com',
      patientPhone: '+1 (555) 881-2304',
      date: getOffsetDateString(4),
      time: '10:30',
      price: 100,
      clinicName: 'Happy Kids Pediatrics',
      clinicAddress: "890 Children's Way, Suite 102, New York, NY 10005",
      reason: 'Pediatric immunization and school physical checkup',
      status: 'accepted',
      createdAt: new Date(Date.now() - 86400000 * 1).toISOString(),
    },
  ];

  localStorage.setItem(BOOKINGS_STORAGE_KEY, JSON.stringify(seedBookings));
}

export function getBookingReference(bookingId) {
  if (!bookingId) return 'MC-00000';
  const match = bookingId.match(/MC-(\d+)/);
  if (match) return `MC-${match[1]}`;
  const digits = bookingId.replace(/\D/g, '').slice(-5) || '10001';
  return `MC-${digits}`;
}
