// Shared helpers used across the app (single source of truth).

export function getRoleDashboard(role) {
  switch (role) {
    case 'doctor':
      return '/doctor-dashboard';
    case 'admin':
      return '/admin-dashboard';
    default:
      return '/dashboard';
  }
}

export function formatPrice(price) {
  let lang = 'ar';
  try {
    // medicare_lang is stored JSON-encoded (writeJSON), so parse it.
    try {
      lang = JSON.parse(localStorage.getItem('medicare_lang')) || 'ar';
    } catch {
      lang = 'ar';
    }
  } catch {
    lang = 'ar';
  }
  return lang === 'en' ? `$${price}` : `${price} دولار`;
}

export function splitLanguages(value) {
  if (Array.isArray(value)) return value.map((v) => String(v).trim()).filter(Boolean);
  if (!value) return [];
  return String(value)
    .split(/[,،]/)
    .map((v) => v.trim())
    .filter(Boolean);
}

export function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email || '').trim());
}

export function clampRating(n) {
  return Math.min(5, Math.max(1, Number(n) || 4.8));
}

export function bookingDateTime(b) {
  return new Date(`${b.date}T${b.time}:00`);
}

// A booking can only be cancelled more than 24 hours before it starts.
export function canCancelBooking(b, now = new Date()) {
  return bookingDateTime(b) - now > 24 * 3600 * 1000;
}
