import { useState, useMemo } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  LayoutDashboard, Stethoscope, Calendar, Plus, Pencil, Trash2,
  Search, CheckCircle2, XCircle, DollarSign, Users, Star,
  RotateCcw, Eye, AlertCircle, Clock, MessageSquare,
} from 'lucide-react';
import DashboardLayout from '../components/layout/DashboardLayout';
import DoctorAvatar from '../components/ui/DoctorAvatar';
import Modal from '../components/ui/Modal';
import EmptyState from '../components/ui/EmptyState';
import { useBooking } from '../context/BookingContext';
import { specialties } from '../data/mockData';
import {
  getStoredDoctors,
  saveStoredDoctors,
  resetStoredDoctors,
  generateAvailabilitySlots,
  formatDisplayDate,
  formatTimeLabel,
  getBookingReference,
  getContactMessages,
  deleteContactMessage,
} from '../utils/demoStorage';
import { splitLanguages, isValidEmail, clampRating, formatPrice, bookingDateTime } from '../utils/helpers';
import StatusBadge from '../components/ui/StatusBadge';
import { useLanguage } from '../context/LanguageContext';
import { getDoctorName, getSpecialtyName } from '../i18n/translations';

const emptyDoctorForm = {
  name: '',
  specialty: 'cardiology',
  experience: '5',
  price: '120',
  rating: '4.8',
  gender: 'female',
  phone: '+1 (555) 100-2000',
  email: '',
  clinicName: '',
  clinicAddress: '',
  languages: 'الإنجليزية',
  about: '',
};

export default function AdminDashboard() {
  const { lang, t } = useLanguage();
  const location = useLocation();
  const { getAllBookings, acceptBooking, cancelBooking } = useBooking();
  const sidebarItems = [
    { path: '/admin-dashboard', label: t('admin.nav.overview'), icon: LayoutDashboard },
    { path: '/admin-dashboard/doctors', label: t('admin.nav.doctors'), icon: Stethoscope },
    { path: '/admin-dashboard/appointments', label: t('admin.nav.appointments'), icon: Calendar },
    { path: '/admin-dashboard/messages', label: t('admin.nav.messages'), icon: MessageSquare },
  ];

  const [doctorsList, setDoctorsList] = useState(() => getStoredDoctors());
  const doctorsById = useMemo(() => {
    const map = {};
    doctorsList.forEach((d) => { map[d.id] = d; });
    return map;
  }, [doctorsList]);
  const [doctorSearch, setDoctorSearch] = useState('');
  const [doctorSpecialtyFilter, setDoctorSpecialtyFilter] = useState('');

  const [bookingSearch, setBookingSearch] = useState('');
  const [bookingStatusFilter, setBookingStatusFilter] = useState('all');

  const [showDoctorModal, setShowDoctorModal] = useState(false);
  const [editingDoctor, setEditingDoctor] = useState(null);
  const [doctorForm, setDoctorForm] = useState(emptyDoctorForm);
  const [formErrors, setFormErrors] = useState({});

  const [doctorToDelete, setDoctorToDelete] = useState(null);
  const [bookingToCancel, setBookingToCancel] = useState(null);
  const [messages, setMessages] = useState(() => getContactMessages());

  const allBookings = useMemo(() => {
    return [...getAllBookings()].sort((a, b) =>
      `${b.date}${b.time}`.localeCompare(`${a.date}${a.time}`)
    );
  }, [getAllBookings]);

  const stats = useMemo(() => {
    const active = allBookings.filter((b) => b.status !== 'cancelled');
    const revenue = allBookings
      .filter((b) => b.status === 'accepted')
      .reduce((sum, b) => sum + (Number(b.price) || 0), 0);
    return {
      totalDoctors: doctorsList.length,
      totalBookings: allBookings.length,
      activeBookings: active.length,
      revenue,
    };
  }, [doctorsList, allBookings]);

  const filteredDoctors = useMemo(() => {
    return doctorsList.filter((d) => {
      if (doctorSpecialtyFilter && d.specialty !== doctorSpecialtyFilter) return false;
      if (doctorSearch.trim()) {
        const q = doctorSearch.toLowerCase();
        return (
          d.name.toLowerCase().includes(q) ||
          (d.nameEn || '').toLowerCase().includes(q) ||
          d.specialtyName.toLowerCase().includes(q) ||
          (d.specialtyNameEn || '').toLowerCase().includes(q) ||
          d.clinic?.name?.toLowerCase().includes(q) ||
          d.email?.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [doctorsList, doctorSearch, doctorSpecialtyFilter]);

  const filteredBookings = useMemo(() => {
    return allBookings.filter((b) => {
      if (bookingStatusFilter !== 'all' && b.status !== bookingStatusFilter) return false;
      if (bookingSearch.trim()) {
        const q = bookingSearch.toLowerCase();
        const doc = doctorsById[b.doctorId];
        return (
          b.patientName?.toLowerCase().includes(q) ||
          b.doctorName?.toLowerCase().includes(q) ||
          (doc?.nameEn || '').toLowerCase().includes(q) ||
          b.specialty?.toLowerCase().includes(q) ||
          (doc?.specialtyNameEn || '').toLowerCase().includes(q) ||
          getBookingReference(b.id).toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [allBookings, bookingSearch, bookingStatusFilter, doctorsById]);

  const specialtyBreakdown = useMemo(() => {
    return specialties
      .map((s) => ({
        ...s,
        count: doctorsList.filter((d) => d.specialty === s.id).length,
      }))
      .filter((s) => s.count > 0)
      .sort((a, b) => b.count - a.count);
  }, [doctorsList]);

  const activeSection = location.pathname.includes('/doctors')
    ? 'doctors'
    : location.pathname.includes('/appointments')
    ? 'appointments'
    : location.pathname.includes('/messages')
    ? 'messages'
    : 'overview';

  const pageTitle =
    activeSection === 'doctors'
      ? t('admin.doctorsTitle')
      : activeSection === 'appointments'
      ? t('admin.appointmentsTitle')
      : activeSection === 'messages'
      ? t('admin.messagesTitle')
      : t('admin.title');

  const openAddDoctor = () => {
    setEditingDoctor(null);
    setDoctorForm(emptyDoctorForm);
    setFormErrors({});
    setShowDoctorModal(true);
  };

  const openEditDoctor = (doctor) => {
    setEditingDoctor(doctor);
    setDoctorForm({
      name: doctor.name || '',
      specialty: doctor.specialty || 'cardiology',
      experience: String(doctor.experience || 5),
      price: String(doctor.price || 120),
      rating: String(doctor.rating || 4.8),
      gender: doctor.gender || 'female',
      phone: doctor.phone || '',
      email: doctor.email || '',
      clinicName: doctor.clinic?.name || '',
      clinicAddress: doctor.clinic?.address || '',
      languages: (doctor.languages || ['الإنجليزية']).join('، '),
      about: doctor.about || '',
    });
    setFormErrors({});
    setShowDoctorModal(true);
  };

  const validateDoctorForm = () => {
    const errs = {};
    if (!doctorForm.name.trim()) errs.name = 'admin.errName';
    if (!doctorForm.email.trim()) errs.email = 'admin.errEmail';
    else if (!isValidEmail(doctorForm.email)) errs.email = 'admin.errEmailInvalid';
    if (!doctorForm.clinicName.trim()) errs.clinicName = 'admin.errClinic';
    if (!doctorForm.price || Number(doctorForm.price) <= 0) errs.price = 'admin.errPrice';
    if (!doctorForm.experience || Number(doctorForm.experience) < 0 || Number(doctorForm.experience) > 60) errs.experience = 'admin.errExperience';
    if (!doctorForm.rating || Number(doctorForm.rating) < 1 || Number(doctorForm.rating) > 5) errs.rating = 'admin.errRating';
    if (!doctorForm.about.trim()) errs.about = 'admin.errAbout';
    setFormErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSaveDoctor = (e) => {
    e.preventDefault();
    if (!validateDoctorForm()) return;

    const specObj = specialties.find((s) => s.id === doctorForm.specialty) || specialties[0];
    const parsedLanguages = splitLanguages(doctorForm.languages);

    if (editingDoctor) {
      const updated = doctorsList.map((d) =>
        d.id === editingDoctor.id
          ? {
              ...d,
              name: doctorForm.name.trim(),
              ...(lang === 'en' ? { nameEn: doctorForm.name.trim() } : {}),
              specialty: specObj.id,
              specialtyName: specObj.name,
              specialtyNameEn: specObj.nameEn,
              experience: Number(doctorForm.experience),
              price: Number(doctorForm.price),
              rating: clampRating(doctorForm.rating),
              gender: doctorForm.gender,
              phone: doctorForm.phone.trim(),
              email: doctorForm.email.trim(),
              about: doctorForm.about.trim(),
              languages: parsedLanguages.length ? parsedLanguages : ['الإنجليزية'],
              clinic: {
                ...d.clinic,
                name: doctorForm.clinicName.trim(),
                address: doctorForm.clinicAddress.trim() || d.clinic?.address || '٤٥٦ جادة الصحة، نيويورك، نيويورك',
                phone: doctorForm.phone.trim(),
              },
            }
          : d
      );
      setDoctorsList(updated);
      saveStoredDoctors(updated);
    } else {
      const nextId = doctorsList.reduce((max, d) => Math.max(max, Number(d.id) || 0), 0) + 1;
      const doctorName = doctorForm.name.trim();
      const prefixedName =
        lang === 'en'
          ? doctorName.startsWith('Dr.')
            ? doctorName
            : `Dr. ${doctorName}`
          : doctorName.startsWith('د.') || doctorName.startsWith('Dr.')
          ? doctorName
          : `د. ${doctorName}`;
      const newDoctor = {
        id: nextId,
        name: prefixedName,
        ...(lang === 'en' ? { nameEn: prefixedName } : {}),
        specialty: specObj.id,
        specialtyName: specObj.name,
        specialtyNameEn: specObj.nameEn,
        experience: Number(doctorForm.experience),
        rating: clampRating(doctorForm.rating),
        reviewCount: 24,
        price: Number(doctorForm.price),
        image: null,
        gender: doctorForm.gender,
        phone: doctorForm.phone.trim(),
        email: doctorForm.email.trim(),
        about: doctorForm.about.trim(),
        education: [
          'دكتوراه في الطب - جامعة طبية معتمدة',
          `معتمد من المجلس التخصصي - ${specObj.name}`,
        ],
        languages: parsedLanguages.length ? parsedLanguages : ['الإنجليزية'],
        clinic: {
          name: doctorForm.clinicName.trim(),
          address: doctorForm.clinicAddress.trim() || '٤٥٦ شارع المركز الطبي، نيويورك، نيويورك ١٠٠٠١',
          phone: doctorForm.phone.trim(),
        },
        availability: generateAvailabilitySlots({ id: nextId }),
        featured: false,
      };
      const updated = [newDoctor, ...doctorsList];
      setDoctorsList(updated);
      saveStoredDoctors(updated);
    }

    setShowDoctorModal(false);
    setEditingDoctor(null);
  };

  const doctorToDeleteFutureCount = useMemo(() => {
    if (!doctorToDelete) return 0;
    const now = new Date();
    return getAllBookings().filter(
      (b) => String(b.doctorId) === String(doctorToDelete.id) && b.status !== 'cancelled' && bookingDateTime(b) > now
    ).length;
  }, [doctorToDelete, getAllBookings]);

  const handleConfirmDeleteDoctor = () => {
    if (!doctorToDelete) return;
    if (doctorToDeleteFutureCount > 0) return; // blocked: future bookings exist
    const updated = doctorsList.filter((d) => d.id !== doctorToDelete.id);
    setDoctorsList(updated);
    saveStoredDoctors(updated);
    setDoctorToDelete(null);
  };

  const handleResetDoctors = () => {
    const defaults = resetStoredDoctors();
    setDoctorsList(defaults);
  };

  return (
    <DashboardLayout sidebarItems={sidebarItems} title={pageTitle}>
      {/* OVERVIEW SECTION */}
      {activeSection === 'overview' && (
        <div className="space-y-6 animate-fadeIn">
          {/* Top Metrics */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { label: t('admin.statDoctors'), value: stats.totalDoctors, icon: Stethoscope, color: 'text-primary-600 dark:text-primary-400 bg-primary-50 dark:bg-primary-950' },
              { label: t('admin.statBookings'), value: stats.totalBookings, icon: Calendar, color: 'text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950' },
              { label: t('admin.statActive'), value: stats.activeBookings, icon: Users, color: 'text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950' },
              { label: t('admin.statRevenue'), value: formatPrice(stats.revenue), icon: DollarSign, color: 'text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-950' },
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

          <div className="grid lg:grid-cols-3 gap-6">
            {/* Specialty Distribution */}
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-gray-100 dark:border-slate-800 shadow-sm p-6">
              <h2 className="text-base font-bold text-gray-900 dark:text-slate-100 mb-4">{t('admin.specBreakdown')}</h2>
              <div className="space-y-3">
                {specialtyBreakdown.slice(0, 7).map((s) => (
                  <div key={s.id}>
                    <div className="flex justify-between text-xs mb-1">
                      <span className="font-medium text-gray-700 dark:text-slate-200">{getSpecialtyName(s, lang)}</span>
                      <span className="font-semibold text-gray-900 dark:text-slate-100">{s.count}</span>
                    </div>
                    <div className="h-2 bg-gray-100 dark:bg-slate-800 rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-primary-500 to-accent-500"
                        style={{ width: `${(s.count / Math.max(1, doctorsList.length)) * 100}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Recent Bookings */}
            <div className="lg:col-span-2 bg-white dark:bg-slate-900 rounded-2xl border border-gray-100 dark:border-slate-800 shadow-sm p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-base font-bold text-gray-900 dark:text-slate-100">{t('admin.recentBookings')}</h2>
                <Link
                  to="/admin-dashboard/appointments"
                  className="text-xs font-semibold text-primary-600 dark:text-primary-400 hover:text-primary-700 dark:hover:text-primary-300"
                >
                  {t('admin.manageAll')}
                </Link>
              </div>

              {allBookings.length > 0 ? (
                <div className="divide-y divide-gray-100 dark:divide-slate-800">
                  {allBookings.slice(0, 5).map((b) => (
                    <div key={b.id} className="py-3 flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-gray-900 dark:text-slate-100 truncate">
                          {b.patientName} → {doctorsById[b.doctorId] ? getDoctorName(doctorsById[b.doctorId], lang) : b.doctorName}
                        </p>
                        <p className="text-xs text-gray-500 dark:text-slate-400">
                          {formatDisplayDate(b.date)} • {formatTimeLabel(b.time)} • {formatPrice(b.price)}
                        </p>
                      </div>
                      <StatusBadge status={b.status} />
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-gray-500 dark:text-slate-400 py-8 text-center">{t('admin.noBookings')}</p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* MANAGE DOCTORS SECTION */}
      {activeSection === 'doctors' && (
        <div className="space-y-6 animate-fadeIn">
          {/* Toolbar */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-gray-100 dark:border-slate-800 shadow-sm p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div className="flex flex-col sm:flex-row gap-3 flex-1">
              <form className="relative flex-1" onSubmit={(e) => e.preventDefault()}>
                <label htmlFor="admin-doctor-search" className="sr-only">{t('admin.doctorSearchLabel')}</label>
                <Search className="absolute start-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 dark:text-slate-500" />
                <input
                  id="admin-doctor-search"
                  type="text"
                  placeholder={t('admin.doctorSearchPlaceholder')}
                  value={doctorSearch}
                  onChange={(e) => setDoctorSearch(e.target.value)}
                  className="w-full ps-9 pe-3 py-2 text-sm bg-gray-50 dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500"
                />
              </form>

              <select
                value={doctorSpecialtyFilter}
                onChange={(e) => setDoctorSpecialtyFilter(e.target.value)}
                className="px-3 py-2 text-sm bg-gray-50 dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500"
              >
                <option value="">{t('admin.allSpecialties')}</option>
                {specialties.map((s) => (
                  <option key={s.id} value={s.id}>{getSpecialtyName(s, lang)}</option>
                ))}
              </select>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleResetDoctors}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-gray-600 dark:text-slate-300 bg-gray-100 dark:bg-slate-800 hover:bg-gray-200 dark:hover:bg-slate-700 rounded-xl transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                {t('admin.reset')}
              </button>
              <button
                type="button"
                onClick={openAddDoctor}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-gradient-to-r from-primary-600 to-accent-600 hover:from-primary-700 hover:to-accent-700 rounded-xl transition-all shadow-sm cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                {t('admin.addDoctor')}
              </button>
            </div>
          </div>

          {/* Doctors List */}
          {filteredDoctors.length > 0 ? (
            <div className="grid md:grid-cols-2 gap-4">
              {filteredDoctors.map((doc) => (
                <div
                  key={doc.id}
                  className="bg-white dark:bg-slate-900 rounded-2xl border border-gray-100 dark:border-slate-800 shadow-sm p-5 flex items-start justify-between gap-4 hover:shadow-md transition-shadow"
                >
                  <div className="flex items-start gap-3.5 min-w-0">
                    <DoctorAvatar name={getDoctorName(doc, lang)} gender={doc.gender} size="md" />
                    <div className="min-w-0">
                      <h3 className="font-semibold text-gray-900 dark:text-slate-100 truncate">{getDoctorName(doc, lang)}</h3>
                      <p className="text-xs font-medium text-primary-600 dark:text-primary-400">{getSpecialtyName(doc.specialty, lang)}</p>
                      <p className="text-xs text-gray-500 dark:text-slate-400 truncate mt-1">{doc.clinic?.name}</p>
                      <div className="flex items-center gap-3 mt-2 text-xs text-gray-600 dark:text-slate-300">
                        <span className="inline-flex items-center gap-1">
                          <Star className="w-3 h-3 text-amber-500 dark:text-amber-400" fill="currentColor" />
                          {doc.rating}
                        </span>
                        <span>{formatPrice(doc.price)} {t('admin.perVisit')}</span>
                        <span>{t('admin.years', { n: doc.experience })}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <Link
                      to={`/doctors/${doc.id}`}
                      aria-label={t('admin.viewProfile')}
                      title={t('admin.viewProfile')}
                      className="p-2 text-gray-500 dark:text-slate-400 hover:text-primary-600 dark:hover:text-primary-400 hover:bg-primary-50 dark:hover:bg-primary-950 rounded-lg transition-colors"
                    >
                      <Eye className="w-4 h-4" />
                    </Link>
                    <button
                      type="button"
                      onClick={() => openEditDoctor(doc)}
                      aria-label={t('admin.editDoctor')}
                      title={t('admin.editDoctor')}
                      className="p-2 text-gray-500 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950 rounded-lg transition-colors cursor-pointer"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDoctorToDelete(doc)}
                      aria-label={t('admin.removeDoctor')}
                      title={t('admin.removeDoctor')}
                      className="p-2 text-gray-500 dark:text-slate-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-950 rounded-lg transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-gray-100 dark:border-slate-800 shadow-sm">
              <EmptyState
                icon={Stethoscope}
                title={t('admin.noDoctorsMatch')}
                description={t('admin.noDoctorsDesc')}
              />
            </div>
          )}
        </div>
      )}

      {/* MANAGE APPOINTMENTS SECTION */}
      {activeSection === 'appointments' && (
        <div className="space-y-6 animate-fadeIn">
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-gray-100 dark:border-slate-800 shadow-sm p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex flex-wrap gap-2">
              {[
                { key: 'all', label: t('admin.filterAll') },
                { key: 'confirmed', label: t('admin.filterPending') },
                { key: 'accepted', label: t('admin.filterAccepted') },
                { key: 'cancelled', label: t('admin.filterCancelled') },
              ].map((item) => (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => setBookingStatusFilter(item.key)}
                  className={`px-4 py-2 text-xs font-semibold rounded-xl transition-all cursor-pointer ${
                    bookingStatusFilter === item.key
                      ? 'bg-primary-600 text-white shadow-sm'
                      : 'bg-gray-50 dark:bg-slate-800 text-gray-600 dark:text-slate-300 hover:bg-gray-100 dark:hover:bg-slate-800'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>

            <form className="relative w-full md:w-72" onSubmit={(e) => e.preventDefault()}>
              <label htmlFor="admin-booking-search" className="sr-only">{t('admin.bookingSearchLabel')}</label>
              <Search className="absolute start-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 dark:text-slate-500" />
              <input
                id="admin-booking-search"
                type="text"
                placeholder={t('admin.bookingSearchPlaceholder')}
                value={bookingSearch}
                onChange={(e) => setBookingSearch(e.target.value)}
                className="w-full ps-9 pe-3 py-2 text-sm bg-gray-50 dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500"
              />
            </form>
          </div>

          {filteredBookings.length > 0 ? (
            <div className="space-y-3">
              {filteredBookings.map((b) => (
                <div
                  key={b.id}
                  className="bg-white dark:bg-slate-900 rounded-2xl border border-gray-100 dark:border-slate-800 shadow-sm p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                >
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-semibold text-primary-700 dark:text-primary-300 bg-primary-50 dark:bg-primary-950 px-2.5 py-0.5 rounded-full">
                        {getBookingReference(b.id)}
                      </span>
                      <StatusBadge status={b.status} />
                    </div>
                    <p className="text-sm font-semibold text-gray-900 dark:text-slate-100">
                      {t('admin.patient')} {b.patientName} • {t('admin.doctor')} {doctorsById[b.doctorId] ? getDoctorName(doctorsById[b.doctorId], lang) : b.doctorName} ({getSpecialtyName(b.specialty, lang)})
                    </p>
                    <div className="flex flex-wrap gap-4 text-xs text-gray-500 dark:text-slate-400">
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5 text-primary-500" />
                        {formatDisplayDate(b.date)}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5 text-primary-500" />
                        {formatTimeLabel(b.time)}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <DollarSign className="w-3.5 h-3.5 text-primary-500" />
                        {formatPrice(b.price)}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    {b.status === 'confirmed' && (
                      <button
                        type="button"
                        onClick={() => acceptBooking(b.id)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl transition-colors cursor-pointer"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        {t('admin.acceptBtn')}
                      </button>
                    )}
                    {b.status !== 'cancelled' && (
                      <button
                        type="button"
                        onClick={() => setBookingToCancel(b)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950 hover:bg-red-100 dark:hover:bg-red-900 rounded-xl transition-colors cursor-pointer"
                      >
                        <XCircle className="w-3.5 h-3.5" />
                        {t('admin.cancelBtn')}
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-gray-100 dark:border-slate-800 shadow-sm">
              <EmptyState
                icon={Calendar}
                title={t('admin.noAppointments')}
                description={t('admin.noAppointmentsDesc')}
              />
            </div>
          )}
        </div>
      )}

            {/* CONTACT MESSAGES SECTION */}
      {activeSection === 'messages' && (
        <div className="space-y-4 animate-fadeIn">
          <p className="text-sm text-gray-500 dark:text-slate-400">
            {t('admin.messagesNote')}
          </p>
          {messages.length > 0 ? (
            <div className="space-y-3">
              {messages.map((m) => (
                <div key={m.id} className="bg-white dark:bg-slate-900 rounded-2xl border border-gray-100 dark:border-slate-800 shadow-sm p-5">
                  <div className="flex items-start justify-between gap-4">
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-gray-900 dark:text-slate-100">{m.name} • {m.email}</p>
                      <p className="text-xs text-gray-500 dark:text-slate-400 mt-0.5">
                        {m.subject} • {m.submittedAt ? new Date(m.submittedAt).toLocaleDateString(lang === 'en' ? 'en-US' : 'ar-EG') : ''}
                        {m.phone ? ` • ${m.phone}` : ''}
                      </p>
                      <p className="text-sm text-gray-700 dark:text-slate-200 mt-2">{m.message}</p>
                    </div>
                    <button
                      type="button"
                      aria-label={t('admin.deleteMessage')}
                      onClick={() => setMessages(deleteContactMessage(m.id))}
                      className="p-2 text-gray-500 dark:text-slate-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-950 rounded-lg transition-colors cursor-pointer shrink-0"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-gray-100 dark:border-slate-800 shadow-sm">
              <EmptyState
                icon={MessageSquare}
                title={t('admin.noMessages')}
                description={t('admin.noMessagesDesc')}
              />
            </div>
          )}
        </div>
      )}

{/* Add / Edit Doctor Modal */}
      <Modal
        isOpen={showDoctorModal}
        onClose={() => setShowDoctorModal(false)}
        title={editingDoctor ? t('admin.editTitle', { name: getDoctorName(editingDoctor, lang) }) : t('admin.addTitle')}
        maxWidth="max-w-2xl"
      >
        <form onSubmit={handleSaveDoctor} noValidate className="space-y-4">
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="doc-name" className="block text-xs font-semibold text-gray-700 dark:text-slate-200 mb-1">
                {t('admin.fName')}
              </label>
              <input
                id="doc-name"
                type="text"
                value={doctorForm.name}
                onChange={(e) => setDoctorForm((p) => ({ ...p, name: e.target.value }))}
                placeholder={t('admin.fNamePlaceholder')}
                className="w-full px-3.5 py-2 text-sm border border-gray-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500"
              />
              {formErrors.name && (
                <p className="text-xs text-red-600 dark:text-red-400 mt-1 flex items-center gap-1">
                  <AlertCircle className="w-3 h-3" /> {t(formErrors.name)}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="doc-specialty" className="block text-xs font-semibold text-gray-700 dark:text-slate-200 mb-1">
                {t('admin.fSpecialty')}
              </label>
              <select
                id="doc-specialty"
                value={doctorForm.specialty}
                onChange={(e) => setDoctorForm((p) => ({ ...p, specialty: e.target.value }))}
                className="w-full px-3.5 py-2 text-sm bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500"
              >
                {specialties.map((s) => (
                  <option key={s.id} value={s.id}>{getSpecialtyName(s, lang)}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid sm:grid-cols-4 gap-3">
            <div>
              <label htmlFor="doc-exp" className="block text-xs font-semibold text-gray-700 dark:text-slate-200 mb-1">
                {t('admin.fExperience')}
              </label>
              <input
                id="doc-exp"
                type="number"
                min="0"
                value={doctorForm.experience}
                onChange={(e) => setDoctorForm((p) => ({ ...p, experience: e.target.value }))}
                className="w-full px-3 py-2 text-sm border border-gray-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500"
              />
              {formErrors.experience && <p className="text-xs text-red-600 dark:text-red-400 mt-1">{t(formErrors.experience)}</p>}
            </div>

            <div>
              <label htmlFor="doc-price" className="block text-xs font-semibold text-gray-700 dark:text-slate-200 mb-1">
                {t('admin.fPrice')}
              </label>
              <input
                id="doc-price"
                type="number"
                min="1"
                value={doctorForm.price}
                onChange={(e) => setDoctorForm((p) => ({ ...p, price: e.target.value }))}
                className="w-full px-3 py-2 text-sm border border-gray-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500"
              />
              {formErrors.price && <p className="text-xs text-red-600 dark:text-red-400 mt-1">{t(formErrors.price)}</p>}
            </div>

            <div>
              <label htmlFor="doc-rating" className="block text-xs font-semibold text-gray-700 dark:text-slate-200 mb-1">
                {t('admin.fRating')}
              </label>
              <input
                id="doc-rating"
                type="number"
                step="0.1"
                min="1"
                max="5"
                value={doctorForm.rating}
                onChange={(e) => setDoctorForm((p) => ({ ...p, rating: e.target.value }))}
                className="w-full px-3 py-2 text-sm border border-gray-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500"
              />
              {formErrors.rating && <p className="text-xs text-red-600 dark:text-red-400 mt-1">{t(formErrors.rating)}</p>}
            </div>

            <div>
              <label htmlFor="doc-gender" className="block text-xs font-semibold text-gray-700 dark:text-slate-200 mb-1">
                {t('admin.fAvatar')}
              </label>
              <select
                id="doc-gender"
                value={doctorForm.gender}
                onChange={(e) => setDoctorForm((p) => ({ ...p, gender: e.target.value }))}
                className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500"
              >
                <option value="female">{t('admin.fAvatarFemale')}</option>
                <option value="male">{t('admin.fAvatarMale')}</option>
              </select>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="doc-email" className="block text-xs font-semibold text-gray-700 dark:text-slate-200 mb-1">
                {t('admin.fEmail')}
              </label>
              <input
                id="doc-email"
                type="email"
                value={doctorForm.email}
                onChange={(e) => setDoctorForm((p) => ({ ...p, email: e.target.value }))}
                placeholder="doctor@medicare.com"
                className="w-full px-3.5 py-2 text-sm border border-gray-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500"
              />
              {formErrors.email && <p className="text-xs text-red-600 dark:text-red-400 mt-1">{t(formErrors.email)}</p>}
            </div>

            <div>
              <label htmlFor="doc-phone" className="block text-xs font-semibold text-gray-700 dark:text-slate-200 mb-1">
                {t('admin.fPhone')}
              </label>
              <input
                id="doc-phone"
                type="tel"
                value={doctorForm.phone}
                onChange={(e) => setDoctorForm((p) => ({ ...p, phone: e.target.value }))}
                className="w-full px-3.5 py-2 text-sm border border-gray-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500"
              />
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="doc-clinic" className="block text-xs font-semibold text-gray-700 dark:text-slate-200 mb-1">
                {t('admin.fClinic')}
              </label>
              <input
                id="doc-clinic"
                type="text"
                value={doctorForm.clinicName}
                onChange={(e) => setDoctorForm((p) => ({ ...p, clinicName: e.target.value }))}
                placeholder={t('admin.fClinicPlaceholder')}
                className="w-full px-3.5 py-2 text-sm border border-gray-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500"
              />
              {formErrors.clinicName && <p className="text-xs text-red-600 dark:text-red-400 mt-1">{t(formErrors.clinicName)}</p>}
            </div>

            <div>
              <label htmlFor="doc-langs" className="block text-xs font-semibold text-gray-700 dark:text-slate-200 mb-1">
                {t('admin.fLanguages')}
              </label>
              <input
                id="doc-langs"
                type="text"
                value={doctorForm.languages}
                onChange={(e) => setDoctorForm((p) => ({ ...p, languages: e.target.value }))}
                placeholder={t('admin.fLanguagesPlaceholder')}
                className="w-full px-3.5 py-2 text-sm border border-gray-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500"
              />
            </div>
          </div>

          <div>
            <label htmlFor="doc-address" className="block text-xs font-semibold text-gray-700 dark:text-slate-200 mb-1">
              {t('admin.fAddress')}
            </label>
            <input
              id="doc-address"
              type="text"
              value={doctorForm.clinicAddress}
              onChange={(e) => setDoctorForm((p) => ({ ...p, clinicAddress: e.target.value }))}
              placeholder={t('admin.fAddressPlaceholder')}
              className="w-full px-3.5 py-2 text-sm border border-gray-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
          </div>

          <div>
            <label htmlFor="doc-about" className="block text-xs font-semibold text-gray-700 dark:text-slate-200 mb-1">
              {t('admin.fAbout')}
            </label>
            <textarea
              id="doc-about"
              rows={3}
              value={doctorForm.about}
              onChange={(e) => setDoctorForm((p) => ({ ...p, about: e.target.value }))}
              placeholder={t('admin.fAboutPlaceholder')}
              className="w-full px-3.5 py-2 text-sm border border-gray-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
            {formErrors.about && <p className="text-xs text-red-600 dark:text-red-400 mt-1">{t(formErrors.about)}</p>}
          </div>

          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={() => setShowDoctorModal(false)}
              className="flex-1 py-2.5 text-sm font-medium text-gray-700 dark:text-slate-200 bg-gray-100 dark:bg-slate-800 rounded-xl hover:bg-gray-200 dark:hover:bg-slate-700 transition-colors cursor-pointer"
            >
              {t('admin.cancelBtn2')}
            </button>
            <button
              type="submit"
              className="flex-1 py-2.5 text-sm font-semibold text-white bg-gradient-to-r from-primary-600 to-accent-600 rounded-xl hover:from-primary-700 hover:to-accent-700 transition-all shadow-md cursor-pointer"
            >
              {editingDoctor ? t('admin.saveChanges') : t('admin.addBtn')}
            </button>
          </div>
        </form>
      </Modal>

      {/* Delete Doctor Confirmation Modal */}
      <Modal
        isOpen={Boolean(doctorToDelete)}
        onClose={() => setDoctorToDelete(null)}
        title={t('admin.deleteTitle')}
      >
        {doctorToDelete && (
          <div className="space-y-4">
            <p className="text-sm text-gray-600 dark:text-slate-300">
              {t('admin.deleteDescPre')} <strong>{getDoctorName(doctorToDelete, lang)}</strong> {t('admin.deleteDescPost')}
            </p>
            {doctorToDeleteFutureCount > 0 ? (
              <p role="alert" className="text-sm text-red-700 dark:text-red-300 bg-red-50 dark:bg-red-950 border border-red-200 dark:border-red-800 rounded-xl p-3">
                {doctorToDeleteFutureCount === 1 ? t('admin.deleteBlockedOne') : t('admin.deleteBlockedMany', { n: doctorToDeleteFutureCount })}
              </p>
            ) : (
              <p className="text-sm text-gray-500 dark:text-slate-400">{t('admin.deleteNoFuture')}</p>
            )}
            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setDoctorToDelete(null)}
                className="flex-1 py-2.5 text-sm font-medium text-gray-700 dark:text-slate-200 bg-gray-100 dark:bg-slate-800 rounded-xl hover:bg-gray-200 dark:hover:bg-slate-700 transition-colors cursor-pointer"
              >
                {t('admin.keepBtn')}
              </button>
              <button
                type="button"
                onClick={handleConfirmDeleteDoctor}
                disabled={doctorToDeleteFutureCount > 0}
                className="flex-1 py-2.5 text-sm font-semibold text-white bg-red-600 rounded-xl hover:bg-red-700 transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {t('admin.confirmDelete')}
              </button>
            </div>
          </div>
        )}
      </Modal>

      {/* Cancel Appointment Modal */}
      <Modal
        isOpen={Boolean(bookingToCancel)}
        onClose={() => setBookingToCancel(null)}
        title={t('admin.cancelApptTitle')}
      >
        {bookingToCancel && (
          <div className="space-y-4">
            <p className="text-sm text-gray-600 dark:text-slate-300">
              {t('admin.cancelApptDescPre')} <strong>{getBookingReference(bookingToCancel.id)}</strong> {t('admin.cancelApptDescMid')}{' '}
              <strong>{bookingToCancel.patientName}</strong>?
            </p>
            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setBookingToCancel(null)}
                className="flex-1 py-2.5 text-sm font-medium text-gray-700 dark:text-slate-200 bg-gray-100 dark:bg-slate-800 rounded-xl hover:bg-gray-200 dark:hover:bg-slate-700 transition-colors cursor-pointer"
              >
                {t('admin.keepAppt')}
              </button>
              <button
                type="button"
                onClick={() => {
                  cancelBooking(bookingToCancel.id);
                  setBookingToCancel(null);
                }}
                className="flex-1 py-2.5 text-sm font-semibold text-white bg-red-600 rounded-xl hover:bg-red-700 transition-colors cursor-pointer"
              >
                {t('admin.confirmCancelAppt')}
              </button>
            </div>
          </div>
        )}
      </Modal>
    </DashboardLayout>
  );
}
