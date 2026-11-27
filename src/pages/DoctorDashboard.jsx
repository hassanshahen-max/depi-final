import { useState, useMemo } from 'react';
import { useLocation } from 'react-router-dom';
import {
  LayoutDashboard, Calendar, Clock, CheckCircle2, XCircle,
  DollarSign, Search, Star, Building2, Mail, Phone, User, FileText,
} from 'lucide-react';
import DashboardLayout from '../components/layout/DashboardLayout';
import DoctorAvatar from '../components/ui/DoctorAvatar';
import Modal from '../components/ui/Modal';
import EmptyState from '../components/ui/EmptyState';
import { useAuth } from '../context/AuthContext';
import { useBooking } from '../context/BookingContext';
import { timeSlotLabels } from '../data/mockData';
import {
  getStoredDoctors,
  formatDisplayDate,
  formatShortDate,
  getBookingReference,
} from '../utils/demoStorage';

const sidebarItems = [
  { path: '/doctor-dashboard', label: 'Overview', icon: LayoutDashboard },
  { path: '/doctor-dashboard/appointments', label: 'Appointments', icon: Calendar },
  { path: '/doctor-dashboard/schedule', label: 'My Schedule', icon: Clock },
];

function StatusBadge({ status }) {
  const styles = {
    confirmed: 'bg-amber-50 text-amber-700 border-amber-200',
    accepted: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    cancelled: 'bg-red-50 text-red-700 border-red-200',
  };
  const labels = {
    confirmed: 'Pending Review',
    accepted: 'Accepted',
    cancelled: 'Cancelled',
  };
  return (
    <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold border ${styles[status] || styles.confirmed}`}>
      {labels[status] || status}
    </span>
  );
}

export default function DoctorDashboard() {
  const location = useLocation();
  const { user } = useAuth();
  const { getDoctorBookings, acceptBooking, cancelBooking } = useBooking();

  const [statusFilter, setStatusFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [bookingToCancel, setBookingToCancel] = useState(null);

  const doctorId = user?.doctorId || 1;

  const doctorProfile = useMemo(() => {
    const allDoctors = getStoredDoctors();
    return allDoctors.find((d) => d.id === doctorId) || allDoctors[0];
  }, [doctorId]);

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
      .filter((b) => b.status !== 'cancelled')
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
      ? 'Appointment Management'
      : activeSection === 'schedule'
      ? 'My Availability Schedule'
      : 'Doctor Dashboard';

  const handleConfirmCancel = () => {
    if (!bookingToCancel) return;
    cancelBooking(bookingToCancel.id);
    setBookingToCancel(null);
  };

  const renderAppointmentRow = (booking) => (
    <div
      key={booking.id}
      className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 hover:shadow-md transition-all"
    >
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold text-primary-700 bg-primary-50 px-2.5 py-0.5 rounded-full">
              {getBookingReference(booking.id)}
            </span>
            <StatusBadge status={booking.status} />
            <span className="text-xs font-semibold text-gray-700 bg-gray-100 px-2.5 py-0.5 rounded-full">
              ${booking.price}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <User className="w-4 h-4 text-gray-400" />
            <h3 className="text-base font-semibold text-gray-900">{booking.patientName}</h3>
          </div>

          <div className="flex flex-wrap gap-x-5 gap-y-1.5 text-xs text-gray-600">
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-primary-500" />
              {formatDisplayDate(booking.date)}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-primary-500" />
              {timeSlotLabels[booking.time] || booking.time}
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
            <div className="flex items-start gap-1.5 text-xs text-gray-500">
              <FileText className="w-3.5 h-3.5 text-gray-400 shrink-0 mt-0.5" />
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
              Accept
            </button>
          )}
          {booking.status !== 'cancelled' && (
            <button
              type="button"
              onClick={() => setBookingToCancel(booking)}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-red-600 bg-red-50 hover:bg-red-100 rounded-xl transition-colors cursor-pointer"
            >
              <XCircle className="w-3.5 h-3.5" />
              Cancel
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
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <DoctorAvatar name={doctorProfile.name} gender={doctorProfile.gender} size="xl" />
                <div>
                  <h2 className="text-xl font-bold text-gray-900">{doctorProfile.name}</h2>
                  <p className="text-sm font-medium text-primary-600">{doctorProfile.specialtyName}</p>
                  <div className="flex flex-wrap items-center gap-3 mt-1.5 text-xs text-gray-500">
                    <span className="inline-flex items-center gap-1 text-amber-600 font-semibold">
                      <Star className="w-3.5 h-3.5 text-amber-500" fill="currentColor" />
                      {doctorProfile.rating} ({doctorProfile.reviewCount} reviews)
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Building2 className="w-3.5 h-3.5" />
                      {doctorProfile.clinic?.name}
                    </span>
                  </div>
                </div>
              </div>
              <div className="bg-primary-50 px-4 py-3 rounded-xl text-left sm:text-right">
                <p className="text-xs text-primary-700 font-medium">Consultation Fee</p>
                <p className="text-2xl font-bold text-primary-800">${doctorProfile.price}</p>
              </div>
            </div>
          )}

          {/* Statistics Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { label: 'Total Appointments', value: stats.total, icon: Calendar, color: 'text-blue-600 bg-blue-50' },
              { label: 'Pending Review', value: stats.pending, icon: Clock, color: 'text-amber-600 bg-amber-50' },
              { label: 'Accepted Visits', value: stats.accepted, icon: CheckCircle2, color: 'text-emerald-600 bg-emerald-50' },
              { label: 'Est. Revenue', value: `$${stats.revenue}`, icon: DollarSign, color: 'text-primary-600 bg-primary-50' },
            ].map((stat) => (
              <div key={stat.label} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
                <div className={`w-10 h-10 rounded-xl ${stat.color} flex items-center justify-center mb-3`}>
                  <stat.icon className="w-5 h-5" />
                </div>
                <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
                <p className="text-xs text-gray-500 mt-0.5">{stat.label}</p>
              </div>
            ))}
          </div>

          {/* Pending / Recent Appointments */}
          <div className="space-y-3">
            <h2 className="text-lg font-bold text-gray-900">Patient Appointment Requests</h2>
            {doctorBookings.length > 0 ? (
              <div className="space-y-3">
                {doctorBookings.map((b) => renderAppointmentRow(b))}
              </div>
            ) : (
              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm">
                <EmptyState
                  icon={Calendar}
                  title="No appointments yet"
                  description="Patient bookings assigned to your profile will appear here."
                />
              </div>
            )}
          </div>
        </div>
      )}

      {/* APPOINTMENTS MANAGEMENT SECTION */}
      {activeSection === 'appointments' && (
        <div className="space-y-6 animate-fadeIn">
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex flex-wrap gap-2">
              {[
                { key: 'all', label: 'All', count: stats.total },
                { key: 'confirmed', label: 'Pending Review', count: stats.pending },
                { key: 'accepted', label: 'Accepted', count: stats.accepted },
                { key: 'cancelled', label: 'Cancelled', count: stats.cancelled },
              ].map((item) => (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => setStatusFilter(item.key)}
                  className={`px-4 py-2 text-xs font-semibold rounded-xl transition-all cursor-pointer ${
                    statusFilter === item.key
                      ? 'bg-primary-600 text-white shadow-sm'
                      : 'bg-gray-50 text-gray-600 hover:bg-gray-100'
                  }`}
                >
                  {item.label} ({item.count})
                </button>
              ))}
            </div>

            <div className="relative w-full md:w-64">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search patient or ref..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-3 py-2 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500"
              />
            </div>
          </div>

          {filteredBookings.length > 0 ? (
            <div className="space-y-4">
              {filteredBookings.map((b) => renderAppointmentRow(b))}
            </div>
          ) : (
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm">
              <EmptyState
                icon={Calendar}
                title="No matching appointments"
                description="Try changing your status filter or search query."
              />
            </div>
          )}
        </div>
      )}

      {/* SCHEDULE SECTION */}
      {activeSection === 'schedule' && doctorProfile && (
        <div className="space-y-4 animate-fadeIn">
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-1">14-Day Slot Availability</h2>
            <p className="text-sm text-gray-500 mb-6">
              Slots currently booked by patients are highlighted in teal.
            </p>

            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {Object.entries(doctorProfile.availability || {})
                .sort(([a], [b]) => a.localeCompare(b))
                .map(([date, slots]) => (
                  <div key={date} className="p-4 rounded-xl border border-gray-100 bg-gray-50/70">
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-sm font-semibold text-gray-900">{formatShortDate(date)}</span>
                      <span className="text-xs text-gray-500">{slots.length} slots</span>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {slots.map((time) => {
                        const booked = doctorBookings.find(
                          (b) => b.date === date && b.time === time && b.status !== 'cancelled'
                        );
                        return (
                          <span
                            key={time}
                            title={booked ? `Booked by ${booked.patientName}` : 'Available'}
                            className={`px-2 py-1 rounded-lg text-[11px] font-medium ${
                              booked
                                ? 'bg-primary-600 text-white'
                                : 'bg-white text-gray-600 border border-gray-200'
                            }`}
                          >
                            {timeSlotLabels[time] || time}
                          </span>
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
        title="Cancel Patient Appointment"
      >
        {bookingToCancel && (
          <div className="space-y-4">
            <p className="text-sm text-gray-600">
              Cancel appointment for <strong>{bookingToCancel.patientName}</strong> on{' '}
              <strong>{formatDisplayDate(bookingToCancel.date)}</strong> at{' '}
              <strong>{timeSlotLabels[bookingToCancel.time] || bookingToCancel.time}</strong>?
            </p>
            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setBookingToCancel(null)}
                className="flex-1 py-2.5 text-sm font-medium text-gray-700 bg-gray-100 rounded-xl hover:bg-gray-200 transition-colors cursor-pointer"
              >
                Keep
              </button>
              <button
                type="button"
                onClick={handleConfirmCancel}
                className="flex-1 py-2.5 text-sm font-semibold text-white bg-red-600 rounded-xl hover:bg-red-700 transition-colors cursor-pointer"
              >
                Cancel Appointment
              </button>
            </div>
          </div>
        )}
      </Modal>
    </DashboardLayout>
  );
}
