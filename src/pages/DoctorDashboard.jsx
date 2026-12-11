import { useState, useMemo } from 'react';
import { useLocation } from 'react-router-dom';
import {
  LayoutDashboard, Calendar, Clock, CheckCircle2, XCircle,
  DollarSign, Search, Star, Building2, Mail, Phone, User, FileText,
  Plus, Trash2, Save,
} from 'lucide-react';
import DashboardLayout from '../components/layout/DashboardLayout';
import DoctorAvatar from '../components/ui/DoctorAvatar';
import Modal from '../components/ui/Modal';
import EmptyState from '../components/ui/EmptyState';
import { useAuth } from '../context/AuthContext';
import { useBooking } from '../context/BookingContext';
import {
  getStoredDoctors,
  saveStoredDoctors,
  getDoctorSchedule,
  formatDisplayDate,
  formatShortDate,
  formatTimeLabel,
  getBookingReference,
  isSlotBlocked,
  toggleBlockedSlot,
} from '../utils/demoStorage';
import { formatPrice } from '../utils/helpers';
import StatusBadge from '../components/ui/StatusBadge';
import { useLanguage } from '../context/LanguageContext';
import { getDoctorName, getSpecialtyName } from '../i18n/translations';

// Week starts on Saturday (Sat, Sun, Mon, Tue, Wed, Thu, Fri) — JS day indices.
const WEEK_ORDER = [6, 0, 1, 2, 3, 4, 5];
function cloneSchedule(schedule) {
  return JSON.parse(JSON.stringify(schedule));
}

// A range is invalid when end is not after start ('HH:MM' compares lexicographically).
function validateSchedule(schedule) {
  const errors = {};
  for (let d = 0; d <= 6; d++) {
    const day = schedule[d];
    if (!day?.active) continue;
    for (const range of day.ranges || []) {
      if (!range.start || !range.end || range.end <= range.start) {
        errors[d] = true;
        break;
      }
    }
  }
  return errors;
}

export default function DoctorDashboard() {
  const { lang, t } = useLanguage();
  const location = useLocation();
  const { user } = useAuth();
  const { getDoctorBookings, acceptBooking, cancelBooking } = useBooking();
  const sidebarItems = [
    { path: '/doctor-dashboard', label: t('doctor.nav.overview'), icon: LayoutDashboard },
    { path: '/doctor-dashboard/appointments', label: t('doctor.nav.appointments'), icon: Calendar },
    { path: '/doctor-dashboard/schedule', label: t('doctor.nav.schedule'), icon: Clock },
  ];

  const [statusFilter, setStatusFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [bookingToCancel, setBookingToCancel] = useState(null);
  const [, setBlockedTick] = useState(0);

  const doctorId = user?.doctorId || 1;

  // Local copy of the stored doctors; re-read after the schedule is saved so
  // the derived availability regenerates from the new schedule.
  const [doctorsList, setDoctorsList] = useState(() => getStoredDoctors());

  const doctorProfile = useMemo(() => {
    return doctorsList.find((d) => d.id === doctorId) || doctorsList[0];
  }, [doctorsList, doctorId]);

  // Weekly schedule editor state (draft; saved via the button below).
  const [scheduleDraft, setScheduleDraft] = useState(() =>
    cloneSchedule(getDoctorSchedule(doctorProfile))
  );
  const [scheduleErrors, setScheduleErrors] = useState({});
  const [scheduleSaved, setScheduleSaved] = useState(false);

  const updateDay = (dayIdx, patch) => {
    setScheduleSaved(false);
    setScheduleDraft((prev) => ({ ...prev, [dayIdx]: { ...prev[dayIdx], ...patch } }));
  };

  const updateRange = (dayIdx, rangeIdx, patch) => {
    setScheduleSaved(false);
    setScheduleDraft((prev) => {
      const day = prev[dayIdx];
      const ranges = (day.ranges || []).map((r, i) => (i === rangeIdx ? { ...r, ...patch } : r));
      return { ...prev, [dayIdx]: { ...day, ranges } };
    });
  };

  const addRange = (dayIdx) => {
    setScheduleSaved(false);
    setScheduleDraft((prev) => {
      const day = prev[dayIdx];
      return {
        ...prev,
        [dayIdx]: { ...day, ranges: [...(day.ranges || []), { start: '09:00', end: '10:00' }] },
      };
    });
  };

  const removeRange = (dayIdx, rangeIdx) => {
    setScheduleSaved(false);
    setScheduleDraft((prev) => {
      const day = prev[dayIdx];
      return {
        ...prev,
        [dayIdx]: { ...day, ranges: (day.ranges || []).filter((_, i) => i !== rangeIdx) },
      };
    });
  };

  const handleSaveSchedule = () => {
    const errors = validateSchedule(scheduleDraft);
    setScheduleErrors(errors);
    if (Object.keys(errors).length > 0) return;
    const all = getStoredDoctors();
    const updated = all.map((d) =>
      d.id === doctorId ? { ...d, schedule: cloneSchedule(scheduleDraft) } : d
    );
    saveStoredDoctors(updated);
    setDoctorsList(getStoredDoctors());
    setScheduleSaved(true);
    window.setTimeout(() => setScheduleSaved(false), 4000);
  };

  const doctorBookings = useMemo(() => {
    return [...getDoctorBookings(doctorId)].sort((a, b) =>
      `${a.date}${a.time}`.localeCompare(`${b.date}${b.time}`)
    );
  }, [doctorId, getDoctorBookings]);

  const stats = useMemo(() => {
    const pending = doctorBookings.filter((b) => b.status === 'confirmed').length;
    const accepted = doctorBookings.filter((b) => b.status === 'accepted').length;
    const cancelled = doctorBookings.filter((b) => b.status === 'cancelled').length;
    const revenue = doctorBookings
      .filter((b) => b.status === 'accepted')
      .reduce((sum, b) => sum + (Number(b.price) || 0), 0);
    return { total: doctorBookings.length, pending, accepted, cancelled, revenue };
  }, [doctorBookings]);

  const filteredBookings = useMemo(() => {
    return doctorBookings.filter((b) => {
      if (statusFilter !== 'all' && b.status !== statusFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          b.patientName?.toLowerCase().includes(q) ||
          b.patientEmail?.toLowerCase().includes(q) ||
          b.date?.includes(q) ||
          getBookingReference(b.id).toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [doctorBookings, statusFilter, searchQuery]);

  const activeSection = location.pathname.includes('/appointments')
    ? 'appointments'
    : location.pathname.includes('/schedule')
    ? 'schedule'
    : 'overview';

  const pageTitle =
    activeSection === 'appointments'
      ? t('doctor.appointmentsTitle')
      : activeSection === 'schedule'
      ? t('doctor.scheduleTitle')
      : t('doctor.title');

  const handleConfirmCancel = () => {
    if (!bookingToCancel) return;
    cancelBooking(bookingToCancel.id);
    setBookingToCancel(null);
  };

  const renderAppointmentRow = (booking) => (
    <div
      key={booking.id}
      className="bg-white dark:bg-slate-900 rounded-2xl border border-gray-100 dark:border-slate-800 shadow-sm p-5 hover:shadow-md transition-all"
    >
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold text-primary-700 dark:text-primary-300 bg-primary-50 dark:bg-primary-950 px-2.5 py-0.5 rounded-full">
              {getBookingReference(booking.id)}
            </span>
            <StatusBadge status={booking.status} />
            <span className="text-xs font-semibold text-gray-700 dark:text-slate-200 bg-gray-100 dark:bg-slate-800 px-2.5 py-0.5 rounded-full">
              {formatPrice(booking.price)}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <User className="w-4 h-4 text-gray-400 dark:text-slate-500" />
            <h3 className="text-base font-semibold text-gray-900 dark:text-slate-100">{booking.patientName}</h3>
          </div>

          <div className="flex flex-wrap gap-x-5 gap-y-1.5 text-xs text-gray-600 dark:text-slate-300">
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-primary-500" />
              {formatDisplayDate(booking.date)}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-primary-500" />
              {formatTimeLabel(booking.time)}
            </span>
            {booking.patientEmail && (
              <span className="inline-flex items-center gap-1.5">
                <Mail className="w-3.5 h-3.5 text-primary-500" />
                {booking.patientEmail}
              </span>
            )}
            {booking.patientPhone && (
              <span className="inline-flex items-center gap-1.5">
                <Phone className="w-3.5 h-3.5 text-primary-500" />
                {booking.patientPhone}
              </span>
            )}
          </div>

          {booking.reason && (
            <div className="flex items-start gap-1.5 text-xs text-gray-500 dark:text-slate-400">
              <FileText className="w-3.5 h-3.5 text-gray-400 dark:text-slate-500 shrink-0 mt-0.5" />
              <span>{booking.reason}</span>
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {booking.status === 'confirmed' && (
            <button
              type="button"
              onClick={() => acceptBooking(booking.id)}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl transition-colors shadow-sm cursor-pointer"
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              {t('doctor.acceptBtn')}
            </button>
          )}
          {booking.status !== 'cancelled' && (
            <button
              type="button"
              onClick={() => setBookingToCancel(booking)}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950 hover:bg-red-100 dark:hover:bg-red-900 rounded-xl transition-colors cursor-pointer"
            >
              <XCircle className="w-3.5 h-3.5" />
              {t('doctor.cancelBtn')}
            </button>
          )}
        </div>
      </div>
    </div>
  );

  return (
    <DashboardLayout sidebarItems={sidebarItems} title={pageTitle}>
      {/* OVERVIEW SECTION */}
      {activeSection === 'overview' && (
        <div className="space-y-6 animate-fadeIn">
          {/* Doctor Info Banner */}
          {doctorProfile && (
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-gray-100 dark:border-slate-800 shadow-sm p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <DoctorAvatar name={getDoctorName(doctorProfile, lang)} gender={doctorProfile.gender} size="xl" />
                <div>
                  <h2 className="text-xl font-bold text-gray-900 dark:text-slate-100">{getDoctorName(doctorProfile, lang)}</h2>
                  <p className="text-sm font-medium text-primary-600 dark:text-primary-400">{getSpecialtyName(doctorProfile.specialty, lang)}</p>
                  <div className="flex flex-wrap items-center gap-3 mt-1.5 text-xs text-gray-500 dark:text-slate-400">
                    <span className="inline-flex items-center gap-1 text-amber-600 dark:text-amber-400 font-semibold">
                      <Star className="w-3.5 h-3.5 text-amber-500 dark:text-amber-400" fill="currentColor" />
                      {doctorProfile.rating} {t('doctor.reviews', { n: doctorProfile.reviewCount })}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Building2 className="w-3.5 h-3.5" />
                      {doctorProfile.clinic?.name}
                    </span>
                  </div>
                </div>
              </div>
              <div className="bg-primary-50 dark:bg-primary-950 px-4 py-3 rounded-xl text-start sm:text-end">
                <p className="text-xs text-primary-700 dark:text-primary-300 font-medium">{t('doctor.feeLabel')}</p>
                <p className="text-2xl font-bold text-primary-800 dark:text-primary-200">{formatPrice(doctorProfile.price)}</p>
              </div>
            </div>
          )}

          {/* Statistics Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { label: t('doctor.statTotal'), value: stats.total, icon: Calendar, color: 'text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950' },
              { label: t('doctor.statPending'), value: stats.pending, icon: Clock, color: 'text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-950' },
              { label: t('doctor.statAccepted'), value: stats.accepted, icon: CheckCircle2, color: 'text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950' },
              { label: t('doctor.statRevenue'), value: formatPrice(stats.revenue), icon: DollarSign, color: 'text-primary-600 dark:text-primary-400 bg-primary-50 dark:bg-primary-950' },
            ].map((stat) => (
              <div key={stat.label} className="bg-white dark:bg-slate-900 rounded-2xl border border-gray-100 dark:border-slate-800 shadow-sm p-5">
                <div className={`w-10 h-10 rounded-xl ${stat.color} flex items-center justify-center mb-3`}>
                  <stat.icon className="w-5 h-5" />
                </div>
                <p className="text-2xl font-bold text-gray-900 dark:text-slate-100">{stat.value}</p>
                <p className="text-xs text-gray-500 dark:text-slate-400 mt-0.5">{stat.label}</p>
              </div>
            ))}
          </div>

          {/* Pending / Recent Appointments */}
          <div className="space-y-3">
            <h2 className="text-lg font-bold text-gray-900 dark:text-slate-100">{t('doctor.requestsTitle')}</h2>
            {doctorBookings.length > 0 ? (
              <div className="space-y-3">
                {doctorBookings.map((b) => renderAppointmentRow(b))}
              </div>
            ) : (
              <div className="bg-white dark:bg-slate-900 rounded-2xl border border-gray-100 dark:border-slate-800 shadow-sm">
                <EmptyState
                  icon={Calendar}
                  title={t('doctor.noBookings')}
                  description={t('doctor.noBookingsDesc')}
                />
              </div>
            )}
          </div>
        </div>
      )}

      {/* APPOINTMENTS MANAGEMENT SECTION */}
      {activeSection === 'appointments' && (
        <div className="space-y-6 animate-fadeIn">
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-gray-100 dark:border-slate-800 shadow-sm p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex flex-wrap gap-2">
              {[
                { key: 'all', label: t('doctor.filterAll'), count: stats.total },
                { key: 'confirmed', label: t('doctor.filterPending'), count: stats.pending },
                { key: 'accepted', label: t('doctor.filterAccepted'), count: stats.accepted },
                { key: 'cancelled', label: t('doctor.filterCancelled'), count: stats.cancelled },
              ].map((item) => (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => setStatusFilter(item.key)}
                  className={`px-4 py-2 text-xs font-semibold rounded-xl transition-all cursor-pointer ${
                    statusFilter === item.key
                      ? 'bg-primary-600 text-white shadow-sm'
                      : 'bg-gray-50 dark:bg-slate-800 text-gray-600 dark:text-slate-300 hover:bg-gray-100 dark:hover:bg-slate-800'
                  }`}
                >
                  {item.label} ({item.count})
                </button>
              ))}
            </div>

            <form className="relative w-full md:w-64" onSubmit={(e) => e.preventDefault()}>
              <label htmlFor="doctor-search" className="sr-only">{t('doctor.searchLabel')}</label>
              <Search className="absolute start-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 dark:text-slate-500" />
              <input
                id="doctor-search"
                type="text"
                placeholder={t('doctor.searchPlaceholder')}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full ps-9 pe-3 py-2 text-sm bg-gray-50 dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500"
              />
            </form>
          </div>

          {filteredBookings.length > 0 ? (
            <div className="space-y-4">
              {filteredBookings.map((b) => renderAppointmentRow(b))}
            </div>
          ) : (
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-gray-100 dark:border-slate-800 shadow-sm">
              <EmptyState
                icon={Calendar}
                title={t('doctor.noMatch')}
                description={t('doctor.noMatchDesc')}
              />
            </div>
          )}
        </div>
      )}

      {/* SCHEDULE SECTION */}
      {activeSection === 'schedule' && doctorProfile && (
        <div className="space-y-4 animate-fadeIn">
          {/* Weekly schedule editor */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-gray-100 dark:border-slate-800 shadow-sm p-6">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-slate-100 mb-1">{t('doctor.schedule.heading')}</h2>
            <p className="text-sm text-gray-500 dark:text-slate-400 mb-6">
              {t('doctor.schedule.desc')}
            </p>

            <div className="space-y-3">
              {WEEK_ORDER.map((dayIdx) => {
                const day = scheduleDraft[dayIdx] || { active: false, ranges: [] };
                const hasError = Boolean(scheduleErrors[dayIdx]);
                return (
                  <div
                    key={dayIdx}
                    className={`p-4 rounded-xl border ${hasError ? 'border-red-300 bg-red-50/50 dark:bg-red-950/50' : 'border-gray-100 dark:border-slate-800 bg-gray-50/70 dark:bg-slate-800/70'}`}
                  >
                    <div className="flex flex-wrap items-center gap-3">
                      <label className="flex items-center gap-2 cursor-pointer min-w-28">
                        <input
                          type="checkbox"
                          checked={Boolean(day.active)}
                          onChange={(e) => updateDay(dayIdx, { active: e.target.checked })}
                          className="w-4 h-4 accent-primary-600 cursor-pointer"
                        />
                        <span className="text-sm font-semibold text-gray-900 dark:text-slate-100">{t(`weekday.${dayIdx}`)}</span>
                      </label>

                      {!day.active && (
                        <span className="text-xs text-gray-400 dark:text-slate-500">{t('doctor.schedule.dayOff')}</span>
                      )}

                      {day.active && (
                        <div className="flex flex-wrap items-center gap-2">
                          {(day.ranges || []).map((range, rangeIdx) => (
                            <span key={rangeIdx} className="inline-flex items-center gap-1.5 bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-700 rounded-lg px-2 py-1">
                              <input
                                type="time"
                                aria-label={t('doctor.schedule.rangeStart', { n: rangeIdx + 1, day: t(`weekday.${dayIdx}`) })}
                                value={range.start}
                                onChange={(e) => updateRange(dayIdx, rangeIdx, { start: e.target.value })}
                                className="text-xs border border-gray-200 dark:border-slate-700 rounded-md px-1.5 py-1 focus:outline-none focus:ring-2 focus:ring-primary-500"
                              />
                              <span className="text-xs text-gray-400 dark:text-slate-500">{t('doctor.schedule.to')}</span>
                              <input
                                type="time"
                                aria-label={t('doctor.schedule.rangeEnd', { n: rangeIdx + 1, day: t(`weekday.${dayIdx}`) })}
                                value={range.end}
                                onChange={(e) => updateRange(dayIdx, rangeIdx, { end: e.target.value })}
                                className="text-xs border border-gray-200 dark:border-slate-700 rounded-md px-1.5 py-1 focus:outline-none focus:ring-2 focus:ring-primary-500"
                              />
                              <button
                                type="button"
                                onClick={() => removeRange(dayIdx, rangeIdx)}
                                aria-label={t('doctor.schedule.removeRange', { n: rangeIdx + 1, day: t(`weekday.${dayIdx}`) })}
                                className="p-1 text-gray-400 dark:text-slate-500 hover:text-red-600 dark:hover:text-red-400 rounded-md transition-colors cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </span>
                          ))}
                          <button
                            type="button"
                            onClick={() => addRange(dayIdx)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-primary-700 dark:text-primary-300 bg-primary-50 dark:bg-primary-950 hover:bg-primary-100 dark:hover:bg-primary-900 rounded-lg transition-colors cursor-pointer"
                          >
                            <Plus className="w-3.5 h-3.5" />
                            {t('doctor.schedule.addRange')}
                          </button>
                        </div>
                      )}
                    </div>
                    {hasError && (
                      <p role="alert" className="text-xs text-red-600 dark:text-red-400 mt-2">
                        {t('doctor.schedule.error')}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center gap-3 mt-6">
              <button
                type="button"
                onClick={handleSaveSchedule}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-gradient-to-r from-primary-600 to-accent-600 rounded-xl hover:from-primary-700 hover:to-accent-700 transition-all shadow-md cursor-pointer"
              >
                <Save className="w-4 h-4" />
                {t('doctor.schedule.save')}
              </button>
              {scheduleSaved && (
                <span role="status" className="inline-flex items-center gap-1.5 text-sm font-medium text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950 border border-emerald-200 dark:border-emerald-800 rounded-xl px-3 py-2">
                  <CheckCircle2 className="w-4 h-4" />
                  {t('doctor.schedule.saved')}
                </span>
              )}
            </div>
          </div>

          {/* Per-slot blocking (existing behaviour, kept) */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-gray-100 dark:border-slate-800 shadow-sm p-6">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-slate-100 mb-1">{t('doctor.schedule.availTitle')}</h2>
            <p className="text-sm text-gray-500 dark:text-slate-400 mb-6">
              {t('doctor.schedule.availDesc')}
            </p>

            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {Object.entries(doctorProfile.availability || {})
                .sort(([a], [b]) => a.localeCompare(b))
                .map(([date, slots]) => (
                  <div key={date} className="p-4 rounded-xl border border-gray-100 dark:border-slate-800 bg-gray-50/70 dark:bg-slate-800/70">
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-sm font-semibold text-gray-900 dark:text-slate-100">{formatShortDate(date)}</span>
                      <span className="text-xs text-gray-500 dark:text-slate-400">{t('doctor.schedule.slotsCount', { n: slots.length })}</span>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {slots.map((time) => {
                        const booked = doctorBookings.find(
                          (b) => b.date === date && b.time === time && b.status !== 'cancelled'
                        );
                        const blocked = isSlotBlocked(doctorProfile.id, date, time);
                        return (
                          <button
                            key={time}
                            type="button"
                            disabled={Boolean(booked)}
                            aria-pressed={blocked}
                            aria-label={booked ? t('doctor.schedule.bookedBy', { name: booked.patientName }) : blocked ? t('doctor.schedule.blockedLabel', { time: formatTimeLabel(time) }) : t('doctor.schedule.freeLabel', { time: formatTimeLabel(time) })}
                            title={booked ? t('doctor.schedule.bookedBy', { name: booked.patientName }) : blocked ? t('doctor.schedule.blockedTitle') : t('doctor.schedule.freeTitle')}
                            onClick={() => {
                              toggleBlockedSlot(doctorProfile.id, date, time);
                              setBlockedTick((t) => t + 1);
                            }}
                            className={`px-2 py-1 rounded-lg text-[11px] font-medium ${
                              booked
                                ? 'bg-primary-600 text-white cursor-default'
                                : blocked
                                ? 'bg-gray-200 dark:bg-slate-700 text-gray-400 dark:text-slate-500 border border-gray-300 dark:border-slate-600 line-through cursor-pointer'
                                : 'bg-white dark:bg-slate-900 text-gray-600 dark:text-slate-300 border border-gray-200 dark:border-slate-700 hover:border-primary-300 cursor-pointer'
                            }`}
                          >
                            {formatTimeLabel(time)}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
            </div>
          </div>
        </div>
      )}

      {/* Cancel Modal */}
      <Modal
        isOpen={Boolean(bookingToCancel)}
        onClose={() => setBookingToCancel(null)}
        title={t('doctor.cancelTitle')}
      >
        {bookingToCancel && (
          <div className="space-y-4">
            <p className="text-sm text-gray-600 dark:text-slate-300">
              {t('doctor.cancelDescPre')} <strong>{bookingToCancel.patientName}</strong> {t('doctor.cancelDescMid')}{' '}
              <strong>{formatDisplayDate(bookingToCancel.date)}</strong> {t('doctor.cancelDescPost')}{' '}
              <strong>{formatTimeLabel(bookingToCancel.time)}</strong>?
            </p>
            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setBookingToCancel(null)}
                className="flex-1 py-2.5 text-sm font-medium text-gray-700 dark:text-slate-200 bg-gray-100 dark:bg-slate-800 rounded-xl hover:bg-gray-200 dark:hover:bg-slate-700 transition-colors cursor-pointer"
              >
                {t('doctor.keepBtn')}
              </button>
              <button
                type="button"
                onClick={handleConfirmCancel}
                className="flex-1 py-2.5 text-sm font-semibold text-white bg-red-600 rounded-xl hover:bg-red-700 transition-colors cursor-pointer"
              >
                {t('doctor.confirmCancel')}
              </button>
            </div>
          </div>
        )}
      </Modal>
    </DashboardLayout>
  );
}
