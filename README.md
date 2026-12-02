# MediCare — حجز المواعيد الطبية / Medical Appointment Booking

MediCare is a front-end demo for booking medical appointments. It is an Arabic (RTL)
React app with a public doctor directory, a booking flow, and separate dashboards
for patients, doctors, and admins. There is no backend: all data is mock data
stored in the browser's `localStorage`.

MediCare هو مشروع واجهة أمامية تجريبي لحجز المواعيد الطبية، باللغة العربية
(من اليمين إلى اليسار). يضم دليل أطباء عامًا، ومسار حجز، ولوحات تحكم منفصلة
للمرضى والأطباء والمديرين. لا يوجد خادم خلفي: جميع البيانات تجريبية ومحفوظة
في `localStorage` في المتصفح.

## Stack / التقنيات

- React 19 + Vite 8
- React Router 7
- Tailwind CSS 4
- lucide-react (icons / الأيقونات)
- No backend, no database, no new dependencies

## Getting started / التشغيل

```bash
npm install
npm run dev        # development server / خادم التطوير
npm run build      # production build / بناء الإنتاج
npm run preview    # preview the production build
npm run lint       # oxlint
npm test           # node:test unit tests for the storage/date helpers
```

## Demo accounts / الحسابات التجريبية

All demo accounts use the password `demo123`. Use the quick-fill buttons on
the login page, then press "تسجيل الدخول".

| Role / الدور | Email / البريد الإلكتروني | Password / كلمة المرور |
| --- | --- | --- |
| Patient / مريض | `patient@demo.com` | `demo123` |
| Doctor / طبيب | `doctor@demo.com` | `demo123` |
| Admin / مدير | `admin@demo.com` | `demo123` |

You can also register a new patient account from the Register page.

## Features / الميزات

- Browse 16 doctors in 12 specialties, search, filter by specialty / price /
  rating, and sort.
- Doctor profiles with a 14-day booking calendar (deterministic availability,
  Sundays closed, no random slots).
- Booking with duplicate-slot protection; a booking starts as
  "بانتظار قبول الطبيب" until the doctor accepts it.
- Cancellation is only allowed more than 24 hours before the appointment.
- Patient dashboard: upcoming / past / cancelled appointments and profile editing.
- Doctor dashboard: accept / cancel appointments, and block or unblock time
  slots from the schedule view (blocked slots are hidden from patients).
- Admin dashboard: doctor CRUD (a doctor with future bookings cannot be
  deleted), all appointments, and contact messages.
- Contact form: messages are saved locally and visible to the admin.

## Limitations / حدود النسخة التجريبية

- **Local only:** data lives in `localStorage` in one browser only. Clearing
  browser data, using another browser, or opening the app in private mode
  resets the demo data.
- **No real authentication:** demo accounts and registered users are stored
  in plain text in `localStorage`. Do not use real passwords.
- **No email / SMS / payment:** booking confirmations, contact replies, and
  payments are not sent or processed. The contact form only saves the message
  locally for the admin to read.
- **Demo data:** doctor availability is generated deterministically for the
  next 14 days; reviews shown on doctor profiles are general platform
  reviews, not per-doctor reviews.
- Availability, bookings, and contact messages are per-browser and are not
  shared between users.
