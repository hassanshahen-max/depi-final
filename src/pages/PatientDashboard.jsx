import { useState, useMemo } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  LayoutDashboard, Calendar, User, Clock, MapPin, DollarSign,
  CheckCircle2, XCircle, AlertCircle, Search, ArrowRight,
  Stethoscope, Phone, Mail, FileText,
} from 'lucide-react';
import DashboardLayout from '../components/layout/DashboardLayout';
import Modal from '../components/ui/Modal';
import EmptyState from '../components/ui/EmptyState';
import { useAuth } from '../context/AuthContext';
import { useBooking } from '../context/BookingContext';
import { timeSlotLabels } from '../data/mockData';
import { formatLocalDate, formatDisplayDate, getBookingReference } from '../utils/demoStorage';

const sidebarItems = [
  { path: '/dashboard', label: 'Overview', icon: LayoutDashboard },
  { path: '/dashboard/appointments', label: 'My Appointments', icon: Calendar },
  { path: '/dashboard/profile', label: 'My Profile', icon: User },
];

function StatusBadge({ status }) {
  const styles = {
    confirmed: 'bg-teal-50 text-teal-700 border-teal-200',
    accepted: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    cancelled: 'bg-red-50 text-red-700 border-red-200',
  };
  const labels = {
    confirmed: 'Confirmed',
    accepted: 'Doctor Accepted',
    cancelled: 'Cancelled',
  };
  return (
    <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold border ${styles[status] || styles.confirmed}`}>
      {labels[status] || status}
    </span>
  );
}

export default function PatientDashboard() {
  const location = useLocation();
  const { user, updateProfile } = useAuth();
  const { getUserBookings, cancelBooking } = useBooking();

  const [tab, setTab] = useState('upcoming');
  const [searchQuery, setSearchQuery] = useState('');
  const [bookingToCancel, setBookingToCancel] = useState(null);

  // Profile form state
  const [profileForm, setProfileForm] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    dateOfBirth: user?.dateOfBirth || '',
    gender: user?.gender || 'prefer-not-to-say',
    address: user?.address || '',
  });
  const [profileErrors, setProfileErrors] = useState({});
  const [profileSaved, setProfileSaved] = useState(false);

  const todayStr = formatLocalDate(new Date());
  const userBookings = useMemo(() => {
    if (!user) return [];
    return getUserBookings(user.id);
  }, [user, getUserBookings]);

  const upcomingBookings = useMemo(
    () =>
      userBookings
        .filter((b) => b.date >= todayStr && b.status !== 'cancelled')
        .sort((a, b) => `${a.date}${a.time}`.localeCompare(`${b.date}${b.time}`)),
    [userBookings, todayStr]
  );

  const pastBookings = useMemo(
    () =>
      userBookings
        .filter((b) => b.date < todayStr && b.status !== 'cancelled')
        .sort((a, b) => `${b.date}${b.time}`.localeCompare(`${a.date}${a.time}`)),
    [userBookings, todayStr]
  );

  const cancelledBookings = useMemo(
    () =>
      userBookings
        .filter((b) => b.status === 'cancelled')
        .sort((a, b) => `${b.date}${b.time}`.localeCompare(`${a.date}${a.time}`)),
    [userBookings]
  );

  const activeSection = location.pathname.includes('/appointments')
    ? 'appointments'
    : location.pathname.includes('/profile')
    ? 'profile'
    : 'overview';

  const pageTitle =
    activeSection === 'appointments'
      ? 'My Appointments'
      : activeSection === 'profile'
      ? 'My Profile'
      : `Welcome back, ${user?.name?.split(' ')[0] || 'Patient'}`;

  const filteredAppointments = useMemo(() => {
    const base =
      tab === 'upcoming'
        ? upcomingBookings
        : tab === 'past'
        ? pastBookings
        : tab === 'cancelled'
        ? cancelledBookings
        : [...userBookings].sort((a, b) => `${b.date}${b.time}`.localeCompare(`${a.date}${a.time}`));

    if (!searchQuery.trim()) return base;
    const q = searchQuery.toLowerCase();
    return base.filter(
      (b) =>
        b.doctorName?.toLowerCase().includes(q) ||
        b.specialty?.toLowerCase().includes(q) ||
        getBookingReference(b.id).toLowerCase().includes(q)
    );
  }, [tab, upcomingBookings, pastBookings, cancelledBookings, userBookings, searchQuery]);

  const handleConfirmCancel = () => {
    if (!bookingToCancel) return;
    cancelBooking(bookingToCancel.id);
    setBookingToCancel(null);
  };

  const handleProfileSave = (e) => {
    e.preventDefault();
    const errs = {};
    if (!profileForm.name.trim()) errs.name = 'Full name is required';
    if (!profileForm.phone.trim()) errs.phone = 'Phone number is required';
    setProfileErrors(errs);
    if (Object.keys(errs).length > 0) return;

    updateProfile({
      name: profileForm.name.trim(),
      phone: profileForm.phone.trim(),
      dateOfBirth: profileForm.dateOfBirth,
      gender: profileForm.gender,
      address: profileForm.address.trim(),
    });
    setProfileSaved(true);
    setTimeout(() => setProfileSaved(false), 3000);
  };

  const renderAppointmentCard = (booking) => {
    const isUpcoming = booking.date >= todayStr && booking.status !== 'cancelled';
    return (
      <div
        key={booking.id}
        className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 hover:shadow-md transition-all"
      >
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold text-primary-700 bg-primary-50 px-2.5 py-0.5 rounded-full">
                {getBookingReference(booking.id)}
              </span>
              <StatusBadge status={booking.status} />
            </div>

            <div>
              <Link
                to={`/doctors/${booking.doctorId}`}
                className="text-lg font-semibold text-gray-900 hover:text-primary-600 transition-colors"
              >
                {booking.doctorName}
              </Link>
              <p className="text-sm font-medium text-primary-600">{booking.specialty}</p>
            </div>

            <div className="flex flex-wrap gap-x-5 gap-y-1.5 text-xs text-gray-600 pt-1">
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-primary-500" />
                {formatDisplayDate(booking.date)}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-primary-500" />
                {timeSlotLabels[booking.time] || booking.time}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <DollarSign className="w-3.5 h-3.5 text-primary-500" />
                ${booking.price}
              </span>
              {booking.clinicName && (
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-primary-500" />
                  {booking.clinicName}
                </span>
              )}
            </div>

            {booking.reason && (
              <div className="flex items-start gap-1.5 text-xs text-gray-500 pt-1">
                <FileText className="w-3.5 h-3.5 text-gray-400 shrink-0 mt-0.5" />
                <span>{booking.reason}</span>
              </div>
            )}
          </div>

          <div className="flex sm:flex-col items-center sm:items-end gap-2 shrink-0">
            <Link
              to={`/doctors/${booking.doctorId}`}
              className="px-3.5 py-2 text-xs font-medium text-primary-700 bg-primary-50 hover:bg-primary-100 rounded-xl transition-colors"
            >
              Doctor Profile
            </Link>
            {isUpcoming && (
              <button
                type="button"
                onClick={() => setBookingToCancel(booking)}
                className="px-3.5 py-2 text-xs font-medium text-red-600 bg-red-50 hover:bg-red-100 rounded-xl transition-colors cursor-pointer"
              >
                Cancel Appointment
              </button>
            )}
          </div>
        </div>
      </div>
    );
  };

  return (
    <DashboardLayout sidebarItems={sidebarItems} title={pageTitle}>
      {/* OVERVIEW SECTION */}
      {activeSection === 'overview' && (
        <div className="space-y-6 animate-fadeIn">
          {/* Quick CTA Banner */}
          <div className="bg-gradient-to-r from-primary-600 to-accent-600 rounded-2xl p-6 text-white shadow-lg flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-bold mb-1">Need to see a specialist?</h2>
              <p className="text-sm text-primary-50">
                Browse 16+ verified doctors across 12 medical specialties and book instantly.
              </p>
            </div>
            <Link
              to="/doctors"
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-white text-primary-700 text-sm font-semibold rounded-xl hover:bg-primary-50 transition-colors shrink-0 shadow-sm"
            >
              Book Appointment
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { label: 'Upcoming Visits', value: upcomingBookings.length, icon: Calendar, color: 'text-primary-600 bg-primary-50' },
              { label: 'Past Visits', value: pastBookings.length, icon: CheckCircle2, color: 'text-emerald-600 bg-emerald-50' },
              { label: 'Cancelled', value: cancelledBookings.length, icon: XCircle, color: 'text-red-600 bg-red-50' },
              { label: 'Total Bookings', value: userBookings.length, icon: Stethoscope, color: 'text-blue-600 bg-blue-50' },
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

          {/* Next Upcoming Appointment */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-gray-900">Upcoming Appointments</h2>
              <Link
                to="/dashboard/appointments"
                className="text-sm font-medium text-primary-600 hover:text-primary-700 inline-flex items-center gap-1"
              >
                View All <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            {upcomingBookings.length > 0 ? (
              <div className="space-y-3">
                {upcomingBookings.slice(0, 3).map((b) => renderAppointmentCard(b))}
              </div>
            ) : (
              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm">
                <EmptyState
                  icon={Calendar}
                  title="No upcoming appointments"
                  description="You don't have any scheduled visits right now. Browse doctors to book your next consultation."
                  action={
                    <Link
                      to="/doctors"
                      className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-primary-600 rounded-xl hover:bg-primary-700 transition-colors"
                    >
                      Find a Doctor
                    </Link>
                  }
                />
              </div>
            )}
          </div>

          {/* Past Visits Preview */}
          {pastBookings.length > 0 && (
            <div className="space-y-3">
              <h2 className="text-lg font-bold text-gray-900">Recent Past Visits</h2>
              <div className="space-y-3">
                {pastBookings.slice(0, 2).map((b) => renderAppointmentCard(b))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* APPOINTMENTS SECTION */}
      {activeSection === 'appointments' && (
        <div className="space-y-6 animate-fadeIn">
          {/* Tabs & Search */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex flex-wrap gap-2">
              {[
                { key: 'upcoming', label: 'Upcoming', count: upcomingBookings.length },
                { key: 'past', label: 'Past', count: pastBookings.length },
                { key: 'cancelled', label: 'Cancelled', count: cancelledBookings.length },
                { key: 'all', label: 'All', count: userBookings.length },
              ].map((item) => (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => setTab(item.key)}
                  className={`px-4 py-2 text-xs font-semibold rounded-xl transition-all cursor-pointer ${
                    tab === item.key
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
                placeholder="Search doctor or ref..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-3 py-2 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500"
              />
            </div>
          </div>

          {filteredAppointments.length > 0 ? (
            <div className="space-y-4">
              {filteredAppointments.map((b) => renderAppointmentCard(b))}
            </div>
          ) : (
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm">
              <EmptyState
                icon={Calendar}
                title={`No ${tab === 'all' ? '' : tab + ' '}appointments found`}
                description="Schedule an appointment with any of our verified specialists."
                action={
                  <Link
                    to="/doctors"
                    className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-primary-600 rounded-xl hover:bg-primary-700 transition-colors"
                  >
                    Browse Doctors
                  </Link>
                }
              />
            </div>
          )}
        </div>
      )}

      {/* PROFILE SECTION */}
      {activeSection === 'profile' && (
        <div className="max-w-2xl animate-fadeIn">
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 lg:p-8">
            <div className="flex items-center gap-4 pb-6 mb-6 border-b border-gray-100">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center shadow-md">
                <span className="text-white text-2xl font-bold">{user?.name?.charAt(0) || 'P'}</span>
              </div>
              <div>
                <h2 className="text-xl font-bold text-gray-900">{user?.name}</h2>
                <p className="text-sm text-gray-500 flex items-center gap-1.5 mt-0.5">
                  <Mail className="w-3.5 h-3.5" />
                  {user?.email}
                </p>
                <span className="inline-block mt-1.5 px-2.5 py-0.5 bg-primary-50 text-primary-700 text-xs font-medium rounded-full capitalize">
                  {user?.role} Account
                </span>
              </div>
            </div>

            {profileSaved && (
              <div role="status" className="mb-5 p-3.5 bg-emerald-50 border border-emerald-200 rounded-xl flex items-center gap-2 text-sm text-emerald-700">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                Profile updated successfully!
              </div>
            )}

            <form onSubmit={handleProfileSave} noValidate className="space-y-4">
              <div>
                <label htmlFor="profile-name" className="block text-sm font-medium text-gray-700 mb-1.5">
                  Full Name
                </label>
                <input
                  id="profile-name"
                  type="text"
                  value={profileForm.name}
                  onChange={(e) => setProfileForm((p) => ({ ...p, name: e.target.value }))}
                  className="w-full px-4 py-2.5 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500"
                />
                {profileErrors.name && (
                  <p className="text-xs text-red-600 mt-1 flex items-center gap-1">
                    <AlertCircle className="w-3.5 h-3.5" />
                    {profileErrors.name}
                  </p>
                )}
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="profile-phone" className="block text-sm font-medium text-gray-700 mb-1.5">
                    Phone Number
                  </label>
                  <div className="relative">
                    <Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input
                      id="profile-phone"
                      type="tel"
                      value={profileForm.phone}
                      onChange={(e) => setProfileForm((p) => ({ ...p, phone: e.target.value }))}
                      className="w-full pl-10 pr-4 py-2.5 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500"
                    />
                  </div>
                  {profileErrors.phone && (
                    <p className="text-xs text-red-600 mt-1">{profileErrors.phone}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="profile-dob" className="block text-sm font-medium text-gray-700 mb-1.5">
                    Date of Birth
                  </label>
                  <input
                    id="profile-dob"
                    type="date"
                    value={profileForm.dateOfBirth}
                    onChange={(e) => setProfileForm((p) => ({ ...p, dateOfBirth: e.target.value }))}
                    className="w-full px-4 py-2.5 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="profile-gender" className="block text-sm font-medium text-gray-700 mb-1.5">
                  Gender
                </label>
                <select
                  id="profile-gender"
                  value={profileForm.gender}
                  onChange={(e) => setProfileForm((p) => ({ ...p, gender: e.target.value }))}
                  className="w-full px-4 py-2.5 text-sm bg-white border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500"
                >
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                  <option value="prefer-not-to-say">Prefer not to say</option>
                </select>
              </div>

              <div>
                <label htmlFor="profile-address" className="block text-sm font-medium text-gray-700 mb-1.5">
                  Home Address
                </label>
                <textarea
                  id="profile-address"
                  rows={2}
                  value={profileForm.address}
                  onChange={(e) => setProfileForm((p) => ({ ...p, address: e.target.value }))}
                  className="w-full px-4 py-2.5 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500"
                />
              </div>

              <button
                type="submit"
                className="px-6 py-2.5 text-sm font-semibold text-white bg-gradient-to-r from-primary-600 to-accent-600 rounded-xl hover:from-primary-700 hover:to-accent-700 transition-all shadow-md cursor-pointer"
              >
                Save Changes
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Cancel Appointment Modal */}
      <Modal
        isOpen={Boolean(bookingToCancel)}
        onClose={() => setBookingToCancel(null)}
        title="Cancel Appointment"
      >
        {bookingToCancel && (
          <div className="space-y-4">
            <p className="text-sm text-gray-600">
              Are you sure you want to cancel your appointment with{' '}
              <strong>{bookingToCancel.doctorName}</strong> on{' '}
              <strong>{formatDisplayDate(bookingToCancel.date)}</strong> at{' '}
              <strong>{timeSlotLabels[bookingToCancel.time] || bookingToCancel.time}</strong>?
            </p>
            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setBookingToCancel(null)}
                className="flex-1 py-2.5 text-sm font-medium text-gray-700 bg-gray-100 rounded-xl hover:bg-gray-200 transition-colors cursor-pointer"
              >
                Keep Appointment
              </button>
              <button
                type="button"
                onClick={handleConfirmCancel}
                className="flex-1 py-2.5 text-sm font-semibold text-white bg-red-600 rounded-xl hover:bg-red-700 transition-colors cursor-pointer"
              >
                Confirm Cancel
              </button>
            </div>
          </div>
        )}
      </Modal>
    </DashboardLayout>
  );
}
