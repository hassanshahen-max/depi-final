import { useState, useEffect, useMemo } from 'react';
import { useParams, useNavigate, useLocation, Link } from 'react-router-dom';
import {
  Star, Clock, DollarSign, MapPin, Phone, Mail, GraduationCap,
  Globe, Building2, Calendar, CheckCircle2, ArrowLeft, Shield,
  AlertCircle, FileText, Quote,
} from 'lucide-react';
import { timeSlotLabels, testimonials } from '../data/mockData';
import { useAuth } from '../context/AuthContext';
import { useBooking } from '../context/BookingContext';
import { getStoredDoctors, formatShortDate, formatDisplayDate, getBookingReference, isSlotBlocked } from '../utils/demoStorage';
import { getRoleDashboard, formatPrice } from '../utils/helpers';
import DoctorAvatar from '../components/ui/DoctorAvatar';
import Modal from '../components/ui/Modal';
import StatusBadge from '../components/ui/StatusBadge';

export default function DoctorProfilePage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();
  const { addBooking, isSlotBooked } = useBooking();

  const doctor = useMemo(() => {
    const allDoctors = getStoredDoctors();
    return allDoctors.find((d) => String(d.id) === String(id));
  }, [id]);

  const [selectedDate, setSelectedDate] = useState('');
  const [selectedTime, setSelectedTime] = useState('');
  const [visitReason, setVisitReason] = useState('');
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [bookingResult, setBookingResult] = useState(null);
  const [confirmedBooking, setConfirmedBooking] = useState(null);

  useEffect(() => {
    if (location.hash === '#booking') {
      setTimeout(() => {
        const el = document.getElementById('booking');
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 100);
    } else {
      window.scrollTo(0, 0);
    }
  }, [id, location.hash]);

  const availableDates = useMemo(() => {
    if (!doctor?.availability) return [];
    return Object.keys(doctor.availability)
      .filter((d) => (doctor.availability[d] || []).length > 0)
      .sort();
  }, [doctor]);

  // Reset all booking state when navigating to a different doctor.
  useEffect(() => {
    setSelectedDate('');
    setSelectedTime('');
    setVisitReason('');
    setBookingResult(null);
    setConfirmedBooking(null);
    setShowConfirmation(false);
  }, [id]);

  useEffect(() => {
    if (availableDates.length > 0 && !selectedDate) {
      setSelectedDate(availableDates[0]);
    }
  }, [availableDates, selectedDate]);

  if (!doctor) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 pt-20 px-4">
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8 text-center max-w-md">
          <h1 className="text-2xl font-bold text-gray-900 mb-2">لم يتم العثور على الطبيب</h1>
          <p className="text-sm text-gray-600 mb-6">
            ملف الاختصاصي الذي تبحث عنه غير موجود أو ربما أُزيل.
          </p>
          <Link
            to="/doctors"
            className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-primary-600 rounded-xl hover:bg-primary-700 transition-colors"
          >
            تصفّح جميع الأطباء
          </Link>
        </div>
      </div>
    );
  }

  const availableSlots = selectedDate
    ? (doctor.availability?.[selectedDate] || []).filter((t) => !isSlotBlocked(doctor.id, selectedDate, t))
    : [];

  const handleInitiateBooking = () => {
    setBookingResult(null);
    if (!user) {
      navigate('/login', { state: { from: `/doctors/${doctor.id}#booking` } });
      return;
    }
    if (user.role !== 'patient') {
      setBookingResult({ success: false, error: 'role' });
      return;
    }
    if (!selectedDate || !selectedTime) return;
    setShowConfirmation(true);
  };

  const confirmBooking = () => {
    const result = addBooking({
      doctorId: doctor.id,
      doctorName: doctor.name,
      specialty: doctor.specialtyName,
      patientId: user.id,
      patientName: user.name,
      patientEmail: user.email,
      patientPhone: user.phone || '',
      date: selectedDate,
      time: selectedTime,
      price: doctor.price,
      clinicName: doctor.clinic?.name || 'عيادة ميدي كير',
      clinicAddress: doctor.clinic?.address || '',
      reason: visitReason.trim() || 'استشارة عامة لدى اختصاصي',
    });

    setBookingResult(result);
    setShowConfirmation(false);

    if (result.success) {
      setConfirmedBooking(result.booking);
      setSelectedTime('');
      setVisitReason('');
    }
  };

  const doctorReviews = testimonials.filter(
    (t) => t.specialty.toLowerCase() === doctor.specialtyName.toLowerCase()
  );
  const displayReviews = doctorReviews.length > 0 ? doctorReviews : testimonials.slice(0, 2);

  return (
    <div className="min-h-screen bg-gray-50 pt-20 lg:pt-24 pb-16">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Back button */}
        <button
          type="button"
          onClick={() => navigate('/doctors')}
          className="inline-flex items-center gap-2 text-sm font-medium text-gray-600 hover:text-primary-600 transition-colors mb-6 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          العودة إلى الأطباء
        </button>

        <div className="grid lg:grid-cols-3 gap-6 items-start">
          {/* Left Column - Doctor Details */}
          <div className="lg:col-span-2 space-y-6">
            {/* Header Card */}
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 lg:p-8 animate-fadeIn">
              <div className="flex flex-col sm:flex-row items-start gap-5">
                {doctor.image ? (
                  <img
                    src={doctor.image}
                    alt={doctor.name}
                    className="w-24 h-24 sm:w-28 sm:h-28 rounded-2xl object-cover shadow-md shrink-0"
                  />
                ) : (
                  <DoctorAvatar name={doctor.name} gender={doctor.gender} size="2xl" />
                )}

                <div className="flex-1 min-w-0 w-full">
                  <div className="flex items-start justify-between gap-3 flex-wrap">
                    <div>
                      <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-green-50 text-green-700 text-xs font-medium mb-2">
                        <Shield className="w-3.5 h-3.5" />
                        اختصاصي معتمد
                      </div>
                      <h1 className="text-2xl lg:text-3xl font-bold text-gray-900">{doctor.name}</h1>
                      <p className="text-primary-600 font-semibold mt-0.5">{doctor.specialtyName}</p>
                    </div>
                    <div className="flex items-center gap-1.5 bg-amber-50 border border-amber-100 px-3 py-1.5 rounded-xl">
                      <Star className="w-4 h-4 text-amber-500" fill="currentColor" />
                      <span className="font-bold text-amber-800">{doctor.rating}</span>
                      <span className="text-xs text-amber-700">({doctor.reviewCount} تقييمًا)</span>
                    </div>
                  </div>

                  <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm text-gray-600">
                    <div className="flex items-center gap-2 bg-gray-50 px-3.5 py-2.5 rounded-xl">
                      <Clock className="w-4 h-4 text-primary-600 shrink-0" />
                      <span>
                        <strong className="text-gray-900">{doctor.experience} سنة</strong> من الخبرة السريرية
                      </span>
                    </div>
                    <div className="flex items-center gap-2 bg-gray-50 px-3.5 py-2.5 rounded-xl">
                      <DollarSign className="w-4 h-4 text-primary-600 shrink-0" />
                      <span>
                        <strong className="text-gray-900">{formatPrice(doctor.price)}</strong> رسوم الاستشارة
                      </span>
                    </div>
                  </div>

                  {doctor.languages?.length > 0 && (
                    <div className="mt-4 flex flex-wrap items-center gap-2">
                      <span className="text-xs text-gray-400 font-medium">اللغات:</span>
                      {doctor.languages.map((lang) => (
                        <span
                          key={lang}
                          className="inline-flex items-center gap-1 px-2.5 py-1 bg-primary-50 text-primary-700 text-xs font-medium rounded-lg"
                        >
                          <Globe className="w-3 h-3" />
                          {lang}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* About */}
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 lg:p-8">
              <h2 className="text-lg font-semibold text-gray-900 mb-3">نبذة عن {doctor.name}</h2>
              <p className="text-sm text-gray-600 leading-relaxed">{doctor.about}</p>
            </div>

            {/* Education & Qualifications */}
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 lg:p-8">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">التعليم والمؤهلات</h2>
              <div className="space-y-3">
                {(doctor.education || []).map((edu, index) => (
                  <div key={index} className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-lg bg-primary-50 flex items-center justify-center shrink-0 mt-0.5">
                      <GraduationCap className="w-4 h-4 text-primary-600" />
                    </div>
                    <p className="text-sm text-gray-700 pt-1">{edu}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Clinic Information */}
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 lg:p-8">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">معلومات العيادة</h2>
              <div className="grid sm:grid-cols-2 gap-4">
                <div className="flex items-start gap-3 p-3.5 bg-gray-50 rounded-xl">
                  <Building2 className="w-5 h-5 text-primary-600 shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs font-medium text-gray-400 uppercase tracking-wider">العيادة</p>
                    <p className="text-sm font-semibold text-gray-900 mt-0.5">
                      {doctor.clinic?.name || 'العيادة الشريكة لميدي كير'}
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3 p-3.5 bg-gray-50 rounded-xl">
                  <Phone className="w-5 h-5 text-primary-600 shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs font-medium text-gray-400 uppercase tracking-wider">الهاتف</p>
                    <p className="text-sm font-medium text-gray-800 mt-0.5">
                      {doctor.clinic?.phone || doctor.phone}
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3 p-3.5 bg-gray-50 rounded-xl sm:col-span-2">
                  <MapPin className="w-5 h-5 text-primary-600 shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs font-medium text-gray-400 uppercase tracking-wider">العنوان</p>
                    <p className="text-sm text-gray-700 mt-0.5">
                      {doctor.clinic?.address || '٤٥٦ شارع المركز الطبي، نيويورك، نيويورك ١٠٠٠١'}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3 p-3.5 bg-gray-50 rounded-xl sm:col-span-2">
                  <Mail className="w-5 h-5 text-primary-600 shrink-0" />
                  <div>
                    <p className="text-xs font-medium text-gray-400 uppercase tracking-wider">البريد الإلكتروني المباشر</p>
                    <p className="text-sm text-gray-700">{doctor.email}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Patient Feedback */}
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 lg:p-8">
              <h2 className="text-lg font-semibold text-gray-900 mb-1">آراء عامة من مرضى المنصة</h2>
              <p className="text-xs text-gray-500 mb-4">هذه آراء عامة من مرضى المنصة، وليست تقييمات خاصة بهذا الطبيب.</p>
              <div className="grid sm:grid-cols-2 gap-4">
                {displayReviews.map((rev) => (
                  <div key={rev.id} className="p-4 rounded-xl bg-gray-50 border border-gray-100">
                    <Quote className="w-5 h-5 text-primary-300 mb-2" />
                    <p className="text-xs text-gray-600 leading-relaxed mb-3">«{rev.text}»</p>
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-gray-900">{rev.name}</span>
                      <div className="flex gap-0.5">
                        {Array.from({ length: rev.rating }, (_, i) => (
                          <Star key={i} className="w-3 h-3 text-amber-400" fill="currentColor" />
                        ))}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right Column - Sticky Booking Panel */}
          <div className="lg:col-span-1">
            <div className="sticky top-24" id="booking">
              <div className="bg-white rounded-2xl border border-gray-100 shadow-md p-6">
                <div className="flex items-center justify-between mb-1">
                  <h2 className="text-lg font-bold text-gray-900">احجز موعدًا</h2>
                  <span className="text-sm font-bold text-primary-600">{formatPrice(doctor.price)}</span>
                </div>
                <p className="text-xs text-gray-500 mb-5">اختر تاريخًا ووقتًا متاحين أدناه</p>

                {/* Date Picker */}
                <div className="mb-5">
                  <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-2.5">
                    ١. اختر التاريخ
                  </label>
                  <div className="grid grid-cols-2 gap-2 max-h-52 overflow-y-auto pe-1">
                    {availableDates.length > 0 ? (
                      availableDates.map((date) => {
                        const slotsForDay = doctor.availability[date] || [];
                        const openCount = slotsForDay.filter((t) => !isSlotBooked(doctor.id, date, t) && !isSlotBlocked(doctor.id, date, t)).length;
                        return (
                          <button
                            key={date}
                            type="button"
                            onClick={() => {
                              setSelectedDate(date);
                              setSelectedTime('');
                              setBookingResult(null);
                            }}
                            className={`p-2.5 text-start rounded-xl border transition-all cursor-pointer ${
                              selectedDate === date
                                ? 'border-primary-500 bg-primary-50 text-primary-800 shadow-sm'
                                : 'border-gray-200 text-gray-700 hover:border-primary-200 hover:bg-primary-50/40'
                            }`}
                          >
                            <div className="flex items-center gap-1.5 text-xs font-semibold">
                              <Calendar className="w-3.5 h-3.5 text-primary-600 shrink-0" />
                              <span className="truncate">{formatShortDate(date)}</span>
                            </div>
                            <p className="text-[11px] text-gray-500 mt-0.5 ps-5">
                              {openCount} {openCount === 1 ? 'موعد متاح' : 'مواعيد متاحة'}
                            </p>
                          </button>
                        );
                      })
                    ) : (
                      <p className="col-span-2 text-xs text-gray-500 text-center py-4">
                        لا توجد تواريخ قادمة متاحة.
                      </p>
                    )}
                  </div>
                </div>

                {/* Time Slots */}
                {selectedDate && (
                  <div className="mb-5 animate-fadeIn">
                    <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-2.5">
                      ٢. اختر الوقت
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      {availableSlots.map((time) => {
                        const booked = isSlotBooked(doctor.id, selectedDate, time);
                        const active = selectedTime === time;
                        return (
                          <button
                            key={time}
                            type="button"
                            disabled={booked}
                            onClick={() => {
                              setSelectedTime(time);
                              setBookingResult(null);
                            }}
                            className={`py-2 px-2.5 text-xs font-medium rounded-xl border transition-all ${
                              booked
                                ? 'border-gray-100 bg-gray-100 text-gray-400 cursor-not-allowed line-through'
                                : active
                                ? 'border-primary-500 bg-primary-600 text-white shadow-sm cursor-pointer'
                                : 'border-gray-200 text-gray-700 hover:border-primary-300 hover:bg-primary-50/50 cursor-pointer'
                            }`}
                          >
                            {timeSlotLabels[time] || time}
                            {booked ? ' (محجوز)' : ''}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Visit Reason */}
                {selectedDate && selectedTime && (
                  <div className="mb-5 animate-fadeIn">
                    <label htmlFor="visit-reason" className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1.5">
                      ٣. سبب الزيارة (اختياري)
                    </label>
                    <div className="relative">
                      <FileText className="absolute start-3 top-3 w-4 h-4 text-gray-400 pointer-events-none" />
                      <textarea
                        id="visit-reason"
                        rows={2}
                        value={visitReason}
                        onChange={(e) => setVisitReason(e.target.value)}
                        placeholder="صف بإيجاز الأعراض أو هدف الاستشارة..."
                        className="w-full ps-9 pe-3 py-2 text-xs border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500 resize-none"
                      />
                    </div>
                  </div>
                )}

                {/* Summary Box */}
                {selectedDate && selectedTime && (
                  <div className="mb-5 p-3.5 bg-primary-50 border border-primary-100 rounded-xl animate-fadeIn">
                    <p className="text-xs font-semibold text-primary-900 mb-1">الموعد المحدد</p>
                    <p className="text-xs text-primary-700">
                      {formatDisplayDate(selectedDate)} في{' '}
                      <strong>{timeSlotLabels[selectedTime] || selectedTime}</strong>
                    </p>
                    <p className="text-xs text-primary-700 mt-0.5">
                      الرسوم: <strong>{formatPrice(doctor.price)}</strong> • {doctor.clinic?.name}
                    </p>
                  </div>
                )}

                {/* Error Alert */}
                {bookingResult && !bookingResult.success && (
                  <div role="alert" className="mb-4 p-3 bg-red-50 border border-red-200 rounded-xl flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
                    <p className="text-xs text-red-700">
                      {bookingResult.error === 'This time slot is already booked'
                        ? 'تم حجز هذا الموعد بالفعل'
                        : bookingResult.error === 'role'
                        ? 'الحجز متاح لحسابات المرضى فقط. سجّل الدخول بحساب مريض للحجز.'
                        : bookingResult.error}
                    </p>
                  </div>
                )}

                {/* Book CTA */}
                <button
                  type="button"
                  onClick={handleInitiateBooking}
                  disabled={!selectedDate || !selectedTime || (user && user.role !== 'patient')}
                  className="w-full py-3 text-sm font-semibold text-white bg-gradient-to-r from-primary-600 to-accent-600 rounded-xl hover:from-primary-700 hover:to-accent-700 transition-all shadow-md hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                >
                  {user && user.role !== 'patient' ? 'الحجز للمرضى فقط' : user ? 'احجز موعدًا' : 'سجّل الدخول للحجز'}
                </button>

                <p className="text-[11px] text-gray-400 text-center mt-3">
                  إلغاء مجاني قبل ٢٤ ساعة من الموعد
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Confirm Booking Modal */}
      <Modal
        isOpen={showConfirmation}
        onClose={() => setShowConfirmation(false)}
        title="تأكيد موعدك"
      >
        <div className="space-y-4">
          <p className="text-sm text-gray-600">
            يرجى مراجعة تفاصيل الموعد قبل التأكيد:
          </p>

          <div className="p-4 bg-gray-50 rounded-xl space-y-2.5 border border-gray-100">
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">الطبيب</span>
              <span className="font-semibold text-gray-900">{doctor.name}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">التخصص</span>
              <span className="font-medium text-gray-900">{doctor.specialtyName}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">العيادة</span>
              <span className="font-medium text-gray-900">{doctor.clinic?.name}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">التاريخ</span>
              <span className="font-medium text-gray-900">{formatDisplayDate(selectedDate)}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">الوقت</span>
              <span className="font-medium text-gray-900">{timeSlotLabels[selectedTime] || selectedTime}</span>
            </div>
            {visitReason.trim() && (
              <div className="flex justify-between gap-4 text-sm">
                <span className="text-gray-500 shrink-0">السبب</span>
                <span className="font-medium text-gray-800 text-end">{visitReason.trim()}</span>
              </div>
            )}
            <div className="flex justify-between border-t border-gray-200 pt-2.5 mt-2">
              <span className="text-sm font-semibold text-gray-800">رسوم الاستشارة</span>
              <span className="text-base font-bold text-primary-600">{formatPrice(doctor.price)}</span>
            </div>
          </div>

          <div className="flex gap-3 pt-1">
            <button
              type="button"
              onClick={() => setShowConfirmation(false)}
              className="flex-1 py-2.5 text-sm font-medium text-gray-700 bg-gray-100 rounded-xl hover:bg-gray-200 transition-colors cursor-pointer"
            >
              رجوع
            </button>
            <button
              type="button"
              onClick={confirmBooking}
              className="flex-1 py-2.5 text-sm font-semibold text-white bg-gradient-to-r from-primary-600 to-accent-600 rounded-xl hover:from-primary-700 hover:to-accent-700 transition-all shadow-md cursor-pointer"
            >
              تأكيد الحجز
            </button>
          </div>
        </div>
      </Modal>

      {/* Success Booking Screen Modal */}
      <Modal
        isOpen={Boolean(confirmedBooking)}
        onClose={() => setConfirmedBooking(null)}
        title="تم إرسال طلب الحجز!"
      >
        {confirmedBooking && (
          <div className="text-center">
            <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-4">
              <CheckCircle2 className="w-9 h-9 text-green-600" />
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-1">تم إرسال طلب الحجز</h3>
            <p className="text-xs font-semibold text-primary-700 bg-primary-50 inline-block px-3 py-1 rounded-full mb-4">
              Reference: {getBookingReference(confirmedBooking.id)}
            </p>
            <p className="text-sm text-gray-600 mb-5">
              تم إرسال طلب موعدك مع <strong>{confirmedBooking.doctorName}</strong> إلى الطبيب، وهو الآن بانتظار قبول الطبيب.
            </p>

            <div className="text-start p-4 bg-gray-50 rounded-xl space-y-2 text-xs border border-gray-100 mb-6">
              <div className="flex justify-between">
                <span className="text-gray-500">المريض</span>
                <span className="font-medium text-gray-900">{confirmedBooking.patientName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">التاريخ والوقت</span>
                <span className="font-medium text-gray-900">
                  {formatDisplayDate(confirmedBooking.date)} • {timeSlotLabels[confirmedBooking.time] || confirmedBooking.time}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">الموقع</span>
                <span className="font-medium text-gray-900">{confirmedBooking.clinicName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">الحالة</span>
                <StatusBadge status={confirmedBooking.status} />
              </div>
            </div>

            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setConfirmedBooking(null)}
                className="flex-1 py-2.5 text-sm font-medium text-gray-700 bg-gray-100 rounded-xl hover:bg-gray-200 transition-colors cursor-pointer"
              >
                البقاء في الملف الشخصي
              </button>
              <button
                type="button"
                onClick={() => {
                  setConfirmedBooking(null);
                  navigate(getRoleDashboard(user?.role));
                }}
                className="flex-1 py-2.5 text-sm font-semibold text-white bg-gradient-to-r from-primary-600 to-accent-600 rounded-xl hover:from-primary-700 hover:to-accent-700 transition-all shadow-md cursor-pointer"
              >
                الانتقال إلى لوحة التحكم
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
