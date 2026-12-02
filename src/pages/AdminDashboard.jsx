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
import { specialties, timeSlotLabels } from '../data/mockData';
import {
  getStoredDoctors,
  saveStoredDoctors,
  resetStoredDoctors,
  generateAvailabilitySlots,
  formatDisplayDate,
  getBookingReference,
  getContactMessages,
  deleteContactMessage,
} from '../utils/demoStorage';
import { splitLanguages, isValidEmail, clampRating, formatPrice, bookingDateTime } from '../utils/helpers';
import StatusBadge from '../components/ui/StatusBadge';

const sidebarItems = [
  { path: '/admin-dashboard', label: 'نظرة عامة', icon: LayoutDashboard },
  { path: '/admin-dashboard/doctors', label: 'إدارة الأطباء', icon: Stethoscope },
  { path: '/admin-dashboard/appointments', label: 'جميع المواعيد', icon: Calendar },
  { path: '/admin-dashboard/messages', label: 'رسائل التواصل', icon: MessageSquare },
];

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
  const location = useLocation();
  const { getAllBookings, acceptBooking, cancelBooking } = useBooking();

  const [doctorsList, setDoctorsList] = useState(() => getStoredDoctors());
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
          d.specialtyName.toLowerCase().includes(q) ||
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
        return (
          b.patientName?.toLowerCase().includes(q) ||
          b.doctorName?.toLowerCase().includes(q) ||
          b.specialty?.toLowerCase().includes(q) ||
          getBookingReference(b.id).toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [allBookings, bookingSearch, bookingStatusFilter]);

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
      ? 'إدارة الأطباء'
      : activeSection === 'appointments'
      ? 'إدارة المواعيد'
      : activeSection === 'messages'
      ? 'رسائل التواصل'
      : 'نظرة عامة للإدارة';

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
    if (!doctorForm.name.trim()) errs.name = 'اسم الطبيب مطلوب';
    if (!doctorForm.email.trim()) errs.email = 'البريد الإلكتروني مطلوب';
    else if (!isValidEmail(doctorForm.email)) errs.email = 'يرجى إدخال بريد إلكتروني صحيح';
    if (!doctorForm.clinicName.trim()) errs.clinicName = 'اسم العيادة مطلوب';
    if (!doctorForm.price || Number(doctorForm.price) <= 0) errs.price = 'يرجى إدخال رسوم صحيحة';
    if (!doctorForm.experience || Number(doctorForm.experience) < 0 || Number(doctorForm.experience) > 60) errs.experience = 'يرجى إدخال مدة خبرة صحيحة (٠–٦٠ سنة)';
    if (!doctorForm.rating || Number(doctorForm.rating) < 1 || Number(doctorForm.rating) > 5) errs.rating = 'يجب أن يكون التقييم بين ١ و٥';
    if (!doctorForm.about.trim()) errs.about = 'النبذة التعريفية مطلوبة';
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
              specialty: specObj.id,
              specialtyName: specObj.name,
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
      const newDoctor = {
        id: nextId,
        name: doctorName.startsWith('د.') || doctorName.startsWith('Dr.')
          ? doctorName
          : `د. ${doctorName}`,
        specialty: specObj.id,
        specialtyName: specObj.name,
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
        availability: generateAvailabilitySlots(nextId),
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
              { label: 'إجمالي الأطباء', value: stats.totalDoctors, icon: Stethoscope, color: 'text-primary-600 bg-primary-50' },
              { label: 'إجمالي المواعيد', value: stats.totalBookings, icon: Calendar, color: 'text-blue-600 bg-blue-50' },
              { label: 'الحجوزات النشطة', value: stats.activeBookings, icon: Users, color: 'text-emerald-600 bg-emerald-50' },
              { label: 'قيمة الحجوزات المقبولة', value: formatPrice(stats.revenue), icon: DollarSign, color: 'text-amber-600 bg-amber-50' },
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

          <div className="grid lg:grid-cols-3 gap-6">
            {/* Specialty Distribution */}
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
              <h2 className="text-base font-bold text-gray-900 mb-4">الأطباء حسب التخصص</h2>
              <div className="space-y-3">
                {specialtyBreakdown.slice(0, 7).map((s) => (
                  <div key={s.id}>
                    <div className="flex justify-between text-xs mb-1">
                      <span className="font-medium text-gray-700">{s.name}</span>
                      <span className="font-semibold text-gray-900">{s.count}</span>
                    </div>
                    <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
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
            <div className="lg:col-span-2 bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-base font-bold text-gray-900">المواعيد الأخيرة</h2>
                <Link
                  to="/admin-dashboard/appointments"
                  className="text-xs font-semibold text-primary-600 hover:text-primary-700"
                >
                  إدارة الكل ←
                </Link>
              </div>

              {allBookings.length > 0 ? (
                <div className="divide-y divide-gray-100">
                  {allBookings.slice(0, 5).map((b) => (
                    <div key={b.id} className="py-3 flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-gray-900 truncate">
                          {b.patientName} → {b.doctorName}
                        </p>
                        <p className="text-xs text-gray-500">
                          {formatDisplayDate(b.date)} • {timeSlotLabels[b.time] || b.time} • {formatPrice(b.price)}
                        </p>
                      </div>
                      <StatusBadge status={b.status} />
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-gray-500 py-8 text-center">لا توجد حجوزات مسجلة حتى الآن.</p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* MANAGE DOCTORS SECTION */}
      {activeSection === 'doctors' && (
        <div className="space-y-6 animate-fadeIn">
          {/* Toolbar */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div className="flex flex-col sm:flex-row gap-3 flex-1">
              <form className="relative flex-1" onSubmit={(e) => e.preventDefault()}>
                <label htmlFor="admin-doctor-search" className="sr-only">ابحث عن الأطباء</label>
                <Search className="absolute start-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  id="admin-doctor-search"
                  type="text"
                  placeholder="ابحث عن الأطباء بالاسم أو العيادة أو البريد الإلكتروني..."
                  value={doctorSearch}
                  onChange={(e) => setDoctorSearch(e.target.value)}
                  className="w-full ps-9 pe-3 py-2 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500"
                />
              </form>

              <select
                value={doctorSpecialtyFilter}
                onChange={(e) => setDoctorSpecialtyFilter(e.target.value)}
                className="px-3 py-2 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500"
              >
                <option value="">جميع التخصصات</option>
                {specialties.map((s) => (
                  <option key={s.id} value={s.id}>{s.name}</option>
                ))}
              </select>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleResetDoctors}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-gray-600 bg-gray-100 hover:bg-gray-200 rounded-xl transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                استعادة الإعدادات الافتراضية
              </button>
              <button
                type="button"
                onClick={openAddDoctor}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-gradient-to-r from-primary-600 to-accent-600 hover:from-primary-700 hover:to-accent-700 rounded-xl transition-all shadow-sm cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                إضافة طبيب
              </button>
            </div>
          </div>

          {/* Doctors List */}
          {filteredDoctors.length > 0 ? (
            <div className="grid md:grid-cols-2 gap-4">
              {filteredDoctors.map((doc) => (
                <div
                  key={doc.id}
                  className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 flex items-start justify-between gap-4 hover:shadow-md transition-shadow"
                >
                  <div className="flex items-start gap-3.5 min-w-0">
                    <DoctorAvatar name={doc.name} gender={doc.gender} size="md" />
                    <div className="min-w-0">
                      <h3 className="font-semibold text-gray-900 truncate">{doc.name}</h3>
                      <p className="text-xs font-medium text-primary-600">{doc.specialtyName}</p>
                      <p className="text-xs text-gray-500 truncate mt-1">{doc.clinic?.name}</p>
                      <div className="flex items-center gap-3 mt-2 text-xs text-gray-600">
                        <span className="inline-flex items-center gap-1">
                          <Star className="w-3 h-3 text-amber-500" fill="currentColor" />
                          {doc.rating}
                        </span>
                        <span>{formatPrice(doc.price)} / زيارة</span>
                        <span>{doc.experience} سنة</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <Link
                      to={`/doctors/${doc.id}`}
                      aria-label="عرض الملف الشخصي"
                      title="عرض الملف الشخصي"
                      className="p-2 text-gray-500 hover:text-primary-600 hover:bg-primary-50 rounded-lg transition-colors"
                    >
                      <Eye className="w-4 h-4" />
                    </Link>
                    <button
                      type="button"
                      onClick={() => openEditDoctor(doc)}
                      aria-label="تعديل الطبيب"
                      title="تعديل الطبيب"
                      className="p-2 text-gray-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors cursor-pointer"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDoctorToDelete(doc)}
                      aria-label="إزالة الطبيب"
                      title="إزالة الطبيب"
                      className="p-2 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm">
              <EmptyState
                icon={Stethoscope}
                title="لا يوجد أطباء مطابقون لبحثك"
                description="جرّب مسح عامل التصفية أو أضف اختصاصيًا جديدًا."
              />
            </div>
          )}
        </div>
      )}

      {/* MANAGE APPOINTMENTS SECTION */}
      {activeSection === 'appointments' && (
        <div className="space-y-6 animate-fadeIn">
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex flex-wrap gap-2">
              {[
                { key: 'all', label: 'الكل' },
                { key: 'confirmed', label: 'بانتظار قبول الطبيب' },
                { key: 'accepted', label: 'مقبول' },
                { key: 'cancelled', label: 'ملغى' },
              ].map((item) => (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => setBookingStatusFilter(item.key)}
                  className={`px-4 py-2 text-xs font-semibold rounded-xl transition-all cursor-pointer ${
                    bookingStatusFilter === item.key
                      ? 'bg-primary-600 text-white shadow-sm'
                      : 'bg-gray-50 text-gray-600 hover:bg-gray-100'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>

            <form className="relative w-full md:w-72" onSubmit={(e) => e.preventDefault()}>
              <label htmlFor="admin-booking-search" className="sr-only">ابحث عن مريض أو طبيب أو رقم مرجعي</label>
              <Search className="absolute start-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                id="admin-booking-search"
                type="text"
                placeholder="ابحث عن مريض أو طبيب أو رقم مرجعي..."
                value={bookingSearch}
                onChange={(e) => setBookingSearch(e.target.value)}
                className="w-full ps-9 pe-3 py-2 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500"
              />
            </form>
          </div>

          {filteredBookings.length > 0 ? (
            <div className="space-y-3">
              {filteredBookings.map((b) => (
                <div
                  key={b.id}
                  className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                >
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-semibold text-primary-700 bg-primary-50 px-2.5 py-0.5 rounded-full">
                        {getBookingReference(b.id)}
                      </span>
                      <StatusBadge status={b.status} />
                    </div>
                    <p className="text-sm font-semibold text-gray-900">
                      المريض: {b.patientName} • الطبيب: {b.doctorName} ({b.specialty})
                    </p>
                    <div className="flex flex-wrap gap-4 text-xs text-gray-500">
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5 text-primary-500" />
                        {formatDisplayDate(b.date)}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5 text-primary-500" />
                        {timeSlotLabels[b.time] || b.time}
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
                        قبول
                      </button>
                    )}
                    {b.status !== 'cancelled' && (
                      <button
                        type="button"
                        onClick={() => setBookingToCancel(b)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-red-600 bg-red-50 hover:bg-red-100 rounded-xl transition-colors cursor-pointer"
                      >
                        <XCircle className="w-3.5 h-3.5" />
                        إلغاء
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm">
              <EmptyState
                icon={Calendar}
                title="لم يتم العثور على مواعيد"
                description="لا توجد حجوزات تطابق عوامل التصفية الحالية."
              />
            </div>
          )}
        </div>
      )}

            {/* CONTACT MESSAGES SECTION */}
      {activeSection === 'messages' && (
        <div className="space-y-4 animate-fadeIn">
          <p className="text-sm text-gray-500">
            رسائل التواصل المحفوظة محليًا في هذا المتصفح (نسخة تجريبية — لا يتم إرسال بريد إلكتروني فعلي).
          </p>
          {messages.length > 0 ? (
            <div className="space-y-3">
              {messages.map((m) => (
                <div key={m.id} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
                  <div className="flex items-start justify-between gap-4">
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-gray-900">{m.name} • {m.email}</p>
                      <p className="text-xs text-gray-500 mt-0.5">
                        {m.subject} • {m.submittedAt ? new Date(m.submittedAt).toLocaleDateString('ar-EG') : ''}
                        {m.phone ? ` • ${m.phone}` : ''}
                      </p>
                      <p className="text-sm text-gray-700 mt-2">{m.message}</p>
                    </div>
                    <button
                      type="button"
                      aria-label="حذف الرسالة"
                      onClick={() => setMessages(deleteContactMessage(m.id))}
                      className="p-2 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors cursor-pointer shrink-0"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm">
              <EmptyState
                icon={MessageSquare}
                title="لا توجد رسائل تواصل"
                description="لم يرسل أحد رسالة عبر نموذج التواصل بعد."
              />
            </div>
          )}
        </div>
      )}

{/* Add / Edit Doctor Modal */}
      <Modal
        isOpen={showDoctorModal}
        onClose={() => setShowDoctorModal(false)}
        title={editingDoctor ? `تعديل ${editingDoctor.name}` : 'إضافة طبيب جديد'}
        maxWidth="max-w-2xl"
      >
        <form onSubmit={handleSaveDoctor} noValidate className="space-y-4">
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="doc-name" className="block text-xs font-semibold text-gray-700 mb-1">
                الاسم الكامل *
              </label>
              <input
                id="doc-name"
                type="text"
                value={doctorForm.name}
                onChange={(e) => setDoctorForm((p) => ({ ...p, name: e.target.value }))}
                placeholder="د. أحمد علي"
                className="w-full px-3.5 py-2 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500"
              />
              {formErrors.name && (
                <p className="text-xs text-red-600 mt-1 flex items-center gap-1">
                  <AlertCircle className="w-3 h-3" /> {formErrors.name}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="doc-specialty" className="block text-xs font-semibold text-gray-700 mb-1">
                التخصص *
              </label>
              <select
                id="doc-specialty"
                value={doctorForm.specialty}
                onChange={(e) => setDoctorForm((p) => ({ ...p, specialty: e.target.value }))}
                className="w-full px-3.5 py-2 text-sm bg-white border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500"
              >
                {specialties.map((s) => (
                  <option key={s.id} value={s.id}>{s.name}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid sm:grid-cols-4 gap-3">
            <div>
              <label htmlFor="doc-exp" className="block text-xs font-semibold text-gray-700 mb-1">
                الخبرة (بالسنوات) *
              </label>
              <input
                id="doc-exp"
                type="number"
                min="0"
                value={doctorForm.experience}
                onChange={(e) => setDoctorForm((p) => ({ ...p, experience: e.target.value }))}
                className="w-full px-3 py-2 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500"
              />
              {formErrors.experience && <p className="text-xs text-red-600 mt-1">{formErrors.experience}</p>}
            </div>

            <div>
              <label htmlFor="doc-price" className="block text-xs font-semibold text-gray-700 mb-1">
                رسوم الكشف (دولار) *
              </label>
              <input
                id="doc-price"
                type="number"
                min="1"
                value={doctorForm.price}
                onChange={(e) => setDoctorForm((p) => ({ ...p, price: e.target.value }))}
                className="w-full px-3 py-2 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500"
              />
              {formErrors.price && <p className="text-xs text-red-600 mt-1">{formErrors.price}</p>}
            </div>

            <div>
              <label htmlFor="doc-rating" className="block text-xs font-semibold text-gray-700 mb-1">
                التقييم
              </label>
              <input
                id="doc-rating"
                type="number"
                step="0.1"
                min="1"
                max="5"
                value={doctorForm.rating}
                onChange={(e) => setDoctorForm((p) => ({ ...p, rating: e.target.value }))}
                className="w-full px-3 py-2 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500"
              />
              {formErrors.rating && <p className="text-xs text-red-600 mt-1">{formErrors.rating}</p>}
            </div>

            <div>
              <label htmlFor="doc-gender" className="block text-xs font-semibold text-gray-700 mb-1">
                نمط الصورة الرمزية
              </label>
              <select
                id="doc-gender"
                value={doctorForm.gender}
                onChange={(e) => setDoctorForm((p) => ({ ...p, gender: e.target.value }))}
                className="w-full px-3 py-2 text-sm bg-white border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500"
              >
                <option value="female">أنثى</option>
                <option value="male">ذكر</option>
              </select>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="doc-email" className="block text-xs font-semibold text-gray-700 mb-1">
                البريد الإلكتروني *
              </label>
              <input
                id="doc-email"
                type="email"
                value={doctorForm.email}
                onChange={(e) => setDoctorForm((p) => ({ ...p, email: e.target.value }))}
                placeholder="doctor@medicare.com"
                className="w-full px-3.5 py-2 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500"
              />
              {formErrors.email && <p className="text-xs text-red-600 mt-1">{formErrors.email}</p>}
            </div>

            <div>
              <label htmlFor="doc-phone" className="block text-xs font-semibold text-gray-700 mb-1">
                الهاتف
              </label>
              <input
                id="doc-phone"
                type="tel"
                value={doctorForm.phone}
                onChange={(e) => setDoctorForm((p) => ({ ...p, phone: e.target.value }))}
                className="w-full px-3.5 py-2 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500"
              />
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="doc-clinic" className="block text-xs font-semibold text-gray-700 mb-1">
                اسم العيادة *
              </label>
              <input
                id="doc-clinic"
                type="text"
                value={doctorForm.clinicName}
                onChange={(e) => setDoctorForm((p) => ({ ...p, clinicName: e.target.value }))}
                placeholder="عيادة رعاية القلب"
                className="w-full px-3.5 py-2 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500"
              />
              {formErrors.clinicName && <p className="text-xs text-red-600 mt-1">{formErrors.clinicName}</p>}
            </div>

            <div>
              <label htmlFor="doc-langs" className="block text-xs font-semibold text-gray-700 mb-1">
                اللغات (افصل بينها بفواصل)
              </label>
              <input
                id="doc-langs"
                type="text"
                value={doctorForm.languages}
                onChange={(e) => setDoctorForm((p) => ({ ...p, languages: e.target.value }))}
                placeholder="الإنجليزية، الإسبانية"
                className="w-full px-3.5 py-2 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500"
              />
            </div>
          </div>

          <div>
            <label htmlFor="doc-address" className="block text-xs font-semibold text-gray-700 mb-1">
              عنوان العيادة
            </label>
            <input
              id="doc-address"
              type="text"
              value={doctorForm.clinicAddress}
              onChange={(e) => setDoctorForm((p) => ({ ...p, clinicAddress: e.target.value }))}
              placeholder="٤٥٦ شارع المركز الطبي، نيويورك، نيويورك ١٠٠٠١"
              className="w-full px-3.5 py-2 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
          </div>

          <div>
            <label htmlFor="doc-about" className="block text-xs font-semibold text-gray-700 mb-1">
              نبذة تعريفية *
            </label>
            <textarea
              id="doc-about"
              rows={3}
              value={doctorForm.about}
              onChange={(e) => setDoctorForm((p) => ({ ...p, about: e.target.value }))}
              placeholder="نبذة عن الاختصاصي ومجالات تركيزه السريري..."
              className="w-full px-3.5 py-2 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
            {formErrors.about && <p className="text-xs text-red-600 mt-1">{formErrors.about}</p>}
          </div>

          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={() => setShowDoctorModal(false)}
              className="flex-1 py-2.5 text-sm font-medium text-gray-700 bg-gray-100 rounded-xl hover:bg-gray-200 transition-colors cursor-pointer"
            >
              إلغاء
            </button>
            <button
              type="submit"
              className="flex-1 py-2.5 text-sm font-semibold text-white bg-gradient-to-r from-primary-600 to-accent-600 rounded-xl hover:from-primary-700 hover:to-accent-700 transition-all shadow-md cursor-pointer"
            >
              {editingDoctor ? 'حفظ التغييرات' : 'إضافة طبيب'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Delete Doctor Confirmation Modal */}
      <Modal
        isOpen={Boolean(doctorToDelete)}
        onClose={() => setDoctorToDelete(null)}
        title="إزالة الطبيب"
      >
        {doctorToDelete && (
          <div className="space-y-4">
            <p className="text-sm text-gray-600">
              هل تريد بالتأكيد إزالة <strong>{doctorToDelete.name}</strong> من قائمة الأطباء النشطين؟
            </p>
            {doctorToDeleteFutureCount > 0 ? (
              <p role="alert" className="text-sm text-red-700 bg-red-50 border border-red-200 rounded-xl p-3">
                لا يمكن إزالة هذا الطبيب لأنه لديه {doctorToDeleteFutureCount} {doctorToDeleteFutureCount === 1 ? 'موعد قادم' : 'مواعيد قادمة'} غير ملغاة. ألغِ تلك المواعيد أولًا، ثم أعد المحاولة.
              </p>
            ) : (
              <p className="text-sm text-gray-500">ليس لهذا الطبيب مواعيد قادمة غير ملغاة.</p>
            )}
            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setDoctorToDelete(null)}
                className="flex-1 py-2.5 text-sm font-medium text-gray-700 bg-gray-100 rounded-xl hover:bg-gray-200 transition-colors cursor-pointer"
              >
                الإبقاء على الطبيب
              </button>
              <button
                type="button"
                onClick={handleConfirmDeleteDoctor}
                disabled={doctorToDeleteFutureCount > 0}
                className="flex-1 py-2.5 text-sm font-semibold text-white bg-red-600 rounded-xl hover:bg-red-700 transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
              >
                إزالة الطبيب
              </button>
            </div>
          </div>
        )}
      </Modal>

      {/* Cancel Appointment Modal */}
      <Modal
        isOpen={Boolean(bookingToCancel)}
        onClose={() => setBookingToCancel(null)}
        title="إلغاء الموعد"
      >
        {bookingToCancel && (
          <div className="space-y-4">
            <p className="text-sm text-gray-600">
              إلغاء الموعد <strong>{getBookingReference(bookingToCancel.id)}</strong> للمريض{' '}
              <strong>{bookingToCancel.patientName}</strong>?
            </p>
            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setBookingToCancel(null)}
                className="flex-1 py-2.5 text-sm font-medium text-gray-700 bg-gray-100 rounded-xl hover:bg-gray-200 transition-colors cursor-pointer"
              >
                إبقاء
              </button>
              <button
                type="button"
                onClick={() => {
                  cancelBooking(bookingToCancel.id);
                  setBookingToCancel(null);
                }}
                className="flex-1 py-2.5 text-sm font-semibold text-white bg-red-600 rounded-xl hover:bg-red-700 transition-colors cursor-pointer"
              >
                تأكيد الإلغاء
              </button>
            </div>
          </div>
        )}
      </Modal>
    </DashboardLayout>
  );
}
