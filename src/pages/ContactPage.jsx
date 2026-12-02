import { useState, useRef } from 'react';
import { saveContactMessage } from '../utils/demoStorage';
import {
  Mail, Phone, MapPin, Clock, Send, CheckCircle2,
  AlertCircle, MessageSquare, HelpCircle, ChevronDown,
} from 'lucide-react';

const faqs = [
  {
    q: 'كيف أحجز موعدًا عبر ميدي كير؟',
    a: 'تصفّح صفحة الأطباء، وافتح ملف أي طبيب، ثم اختر تاريخًا ووقتًا متاحين واضغط على «احجز موعدًا». يمكنك تأكيد الحجز فور تسجيل الدخول.',
  },
  {
    q: 'هل يمكنني إلغاء موعد محجوز أو تغيير موعده؟',
    a: 'لا توجد إعادة جدولة مباشرة. يمكنك إلغاء الموعد من لوحة المريض إذا كان قبل أكثر من ٢٤ ساعة من موعده، ثم حجز موعد جديد. وتصبح الأوقات الملغاة متاحة مجددًا فورًا.',
  },
  {
    q: 'كيف يمكنني تجربة لوحتي الطبيب والإدارة؟',
    a: 'انتقل إلى صفحة تسجيل الدخول، واضغط أحد أزرار تعبئة الحساب التجريبي (المريض أو الطبيب أو المدير)، ثم اضغط «تسجيل الدخول».',
  },
];

export default function ContactPage() {
  const [form, setForm] = useState({ name: '', email: '', phone: '', subject: '', message: '' });
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [openFaq, setOpenFaq] = useState(0);

  const fieldRefs = {
    name: useRef(null),
    email: useRef(null),
    subject: useRef(null),
    message: useRef(null),
  };

  const validateField = (field, value) => {
    const val = (value ?? '').trim();
    switch (field) {
      case 'name':
        if (!val) return 'الاسم الكامل مطلوب';
        if (val.length < 2) return 'يرجى إدخال حرفين على الأقل';
        return '';
      case 'email':
        if (!val) return 'البريد الإلكتروني مطلوب';
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)) return 'يرجى إدخال بريد إلكتروني صحيح';
        return '';
      case 'subject':
        if (!val) return 'الموضوع مطلوب';
        if (val.length < 3) return 'يجب ألا يقل الموضوع عن ٣ أحرف';
        return '';
      case 'message':
        if (!val) return 'الرسالة مطلوبة';
        if (val.length < 10) return 'يرجى إدخال ١٠ أحرف على الأقل لنتمكن من مساعدتك';
        return '';
      default:
        return '';
    }
  };

  const handleChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      const nextErr = validateField(field, value);
      if (!nextErr) {
        setErrors((prev) => ({ ...prev, [field]: '' }));
      }
    }
  };

  const handleBlur = (field) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
    const err = validateField(field, form[field]);
    setErrors((prev) => ({ ...prev, [field]: err }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const fieldsToCheck = ['name', 'email', 'subject', 'message'];
    const newErrors = {};
    const newTouched = {};

    fieldsToCheck.forEach((field) => {
      newTouched[field] = true;
      const err = validateField(field, form[field]);
      if (err) newErrors[field] = err;
    });

    setTouched((prev) => ({ ...prev, ...newTouched }));
    setErrors(newErrors);

    const firstInvalid = fieldsToCheck.find((f) => newErrors[f]);
    if (firstInvalid) {
      fieldRefs[firstInvalid]?.current?.focus();
      return;
    }

    setLoading(true);
    setTimeout(() => {
      saveContactMessage({
        id: `msg-${Date.now()}`,
        ...form,
        submittedAt: new Date().toISOString(),
      });

      setSubmitted(true);
      setLoading(false);
      setForm({ name: '', email: '', phone: '', subject: '', message: '' });
      setTouched({});
      setErrors({});
    }, 500);
  };

  const inputClass = (field) =>
    `w-full px-4 py-3 text-sm bg-white border rounded-xl focus:outline-none focus:ring-2 transition-all ${
      errors[field] && touched[field]
        ? 'border-red-400 focus:ring-red-200'
        : 'border-gray-200 focus:ring-primary-500 focus:border-transparent'
    }`;

  return (
    <div className="min-h-screen bg-gray-50 pt-20 lg:pt-24 pb-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-12 animate-fadeIn">
          <div className="inline-flex items-center gap-2 bg-primary-50 border border-primary-100 rounded-full px-4 py-1.5 mb-4">
            <MessageSquare className="w-4 h-4 text-primary-600" />
            <span className="text-sm font-medium text-primary-700">دعم المرضى على مدار الساعة</span>
          </div>
          <h1 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-3">
            تواصل <span className="gradient-text">معنا</span>
          </h1>
          <p className="text-gray-600 max-w-2xl mx-auto">
            هل لديك أسئلة حول حجز المواعيد أو مواقع العيادات أو توفر الاختصاصيين؟
            أرسل رسالة إلى فريق تنسيق الرعاية وسنرد عليك في أقرب وقت.
          </p>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Contact Information */}
          <div className="lg:col-span-1 space-y-4">
            {[
              {
                icon: MapPin,
                title: 'المركز الطبي الرئيسي',
                lines: ['٤٥٦ جادة الصحة، الحي الطبي', 'نيويورك، نيويورك ١٠٠٠١'],
              },
              {
                icon: Phone,
                title: 'الدعم الهاتفي',
                lines: ['+1 (555) 123-4567 (للمواعيد)', '+1 (555) 123-4568 (مكتب المرضى)'],
              },
              {
                icon: Mail,
                title: 'راسلنا عبر البريد الإلكتروني',
                lines: ['contact@medicare.com', 'support@medicare.com'],
              },
              {
                icon: Clock,
                title: 'ساعات العمل',
                lines: ['الاثنين – الجمعة: ٨:٠٠ صباحًا – ٨:٠٠ مساءً', 'السبت – الأحد: ٩:٠٠ صباحًا – ٥:٠٠ مساءً'],
              },
            ].map((item) => (
              <div
                key={item.title}
                className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm hover:shadow-md transition-shadow"
              >
                <div className="flex items-start gap-4">
                  <div className="w-11 h-11 rounded-xl bg-primary-50 flex items-center justify-center shrink-0">
                    <item.icon className="w-5 h-5 text-primary-600" />
                  </div>
                  <div>
                    <h2 className="font-semibold text-gray-900 mb-1 text-base">{item.title}</h2>
                    {item.lines.map((line) => (
                      <p key={line} className="text-sm text-gray-600">
                        {line}
                      </p>
                    ))}
                  </div>
                </div>
              </div>
            ))}

            {/* Quick FAQ */}
            <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm">
              <div className="flex items-center gap-2 mb-4">
                <HelpCircle className="w-5 h-5 text-primary-600" />
                <h2 className="font-semibold text-gray-900">إجابات سريعة</h2>
              </div>
              <div className="space-y-2">
                {faqs.map((item, idx) => (
                  <div key={item.q} className="border border-gray-100 rounded-xl overflow-hidden">
                    <button
                      type="button"
                      onClick={() => setOpenFaq(openFaq === idx ? -1 : idx)}
                      aria-expanded={openFaq === idx}
                      className="w-full flex items-center justify-between gap-2 p-3 text-start text-xs font-semibold text-gray-800 hover:bg-gray-50 transition-colors"
                    >
                      <span>{item.q}</span>
                      <ChevronDown
                        className={`w-4 h-4 text-gray-400 shrink-0 transition-transform ${
                          openFaq === idx ? 'rotate-180' : ''
                        }`}
                      />
                    </button>
                    {openFaq === idx && (
                      <div className="px-3 pb-3 text-xs text-gray-600 leading-relaxed bg-gray-50/60">
                        {item.a}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Contact Form */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 lg:p-8">
              {submitted ? (
                <div className="py-12 text-center max-w-md mx-auto animate-scaleIn" role="status" aria-live="polite">
                  <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-4">
                    <CheckCircle2 className="w-8 h-8 text-green-600" />
                  </div>
                  <h2 className="text-2xl font-bold text-gray-900 mb-2">تم استلام الرسالة!</h2>
                  <p className="text-sm text-gray-600 leading-relaxed mb-6">
                    شكرًا لتواصلك مع ميدي كير. هذه نسخة تجريبية: تم حفظ رسالتك محليًا في هذا المتصفح فقط، وهي ظاهرة في لوحة الإدارة ضمن «رسائل التواصل». لن يتم إرسال بريد إلكتروني فعلي.
                  </p>
                  <button
                    type="button"
                    onClick={() => setSubmitted(false)}
                    className="px-6 py-2.5 text-sm font-semibold text-white bg-gradient-to-r from-primary-600 to-primary-500 rounded-xl hover:from-primary-700 hover:to-primary-600 transition-all shadow-md"
                  >
                    إرسال رسالة أخرى
                  </button>
                </div>
              ) : (
                <>
                  <h2 id="contact-form-heading" className="text-xl font-semibold text-gray-900 mb-1">
                    أرسل لنا رسالة
                  </h2>
                  <p className="text-sm text-gray-500 mb-6">
                    الحقول المميزة بـ <span className="text-red-500">*</span> مطلوبة.
                  </p>

                  <form
                    onSubmit={handleSubmit}
                    noValidate
                    aria-labelledby="contact-form-heading"
                    className="space-y-5"
                  >
                    <div className="grid sm:grid-cols-2 gap-4">
                      <div>
                        <label htmlFor="contact-name" className="block text-sm font-medium text-gray-700 mb-1.5">
                          الاسم الكامل <span className="text-red-500" aria-hidden="true">*</span>
                        </label>
                        <input
                          ref={fieldRefs.name}
                          id="contact-name"
                          name="name"
                          type="text"
                          autoComplete="name"
                          required
                          value={form.name}
                          onChange={(e) => handleChange('name', e.target.value)}
                          onBlur={() => handleBlur('name')}
                          aria-invalid={Boolean(errors.name && touched.name)}
                          aria-describedby={errors.name && touched.name ? 'contact-name-error' : undefined}
                          placeholder="منى أحمد"
                          className={inputClass('name')}
                        />
                        {errors.name && touched.name && (
                          <p id="contact-name-error" role="alert" className="flex items-center gap-1 text-xs text-red-600 mt-1.5">
                            <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                            {errors.name}
                          </p>
                        )}
                      </div>

                      <div>
                        <label htmlFor="contact-email" className="block text-sm font-medium text-gray-700 mb-1.5">
                          البريد الإلكتروني <span className="text-red-500" aria-hidden="true">*</span>
                        </label>
                        <input
                          ref={fieldRefs.email}
                          id="contact-email"
                          name="email"
                          type="email"
                          autoComplete="email"
                          autoCorrect="off"
                          autoCapitalize="none"
                          spellCheck={false}
                          required
                          value={form.email}
                          onChange={(e) => handleChange('email', e.target.value)}
                          onBlur={() => handleBlur('email')}
                          aria-invalid={Boolean(errors.email && touched.email)}
                          aria-describedby={errors.email && touched.email ? 'contact-email-error' : undefined}
                          placeholder="jane@example.com"
                          className={inputClass('email')}
                        />
                        {errors.email && touched.email && (
                          <p id="contact-email-error" role="alert" className="flex items-center gap-1 text-xs text-red-600 mt-1.5">
                            <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                            {errors.email}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="grid sm:grid-cols-2 gap-4">
                      <div>
                        <label htmlFor="contact-phone" className="block text-sm font-medium text-gray-700 mb-1.5">
                          رقم الهاتف <span className="text-xs font-normal text-gray-400">(اختياري)</span>
                        </label>
                        <input
                          id="contact-phone"
                          name="phone"
                          type="tel"
                          autoComplete="tel"
                          value={form.phone}
                          onChange={(e) => handleChange('phone', e.target.value)}
                          placeholder="+1 (555) 234-5678"
                          className={inputClass('phone')}
                        />
                      </div>

                      <div>
                        <label htmlFor="contact-subject" className="block text-sm font-medium text-gray-700 mb-1.5">
                          الموضوع <span className="text-red-500" aria-hidden="true">*</span>
                        </label>
                        <input
                          ref={fieldRefs.subject}
                          id="contact-subject"
                          name="subject"
                          type="text"
                          required
                          value={form.subject}
                          onChange={(e) => handleChange('subject', e.target.value)}
                          onBlur={() => handleBlur('subject')}
                          aria-invalid={Boolean(errors.subject && touched.subject)}
                          aria-describedby={errors.subject && touched.subject ? 'contact-subject-error' : undefined}
                          placeholder="استفسار عن موعد، أو ملاحظات..."
                          className={inputClass('subject')}
                        />
                        {errors.subject && touched.subject && (
                          <p id="contact-subject-error" role="alert" className="flex items-center gap-1 text-xs text-red-600 mt-1.5">
                            <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                            {errors.subject}
                          </p>
                        )}
                      </div>
                    </div>

                    <div>
                      <label htmlFor="contact-message" className="block text-sm font-medium text-gray-700 mb-1.5">
                        الرسالة <span className="text-red-500" aria-hidden="true">*</span>
                      </label>
                      <textarea
                        ref={fieldRefs.message}
                        id="contact-message"
                        name="message"
                        required
                        rows={5}
                        value={form.message}
                        onChange={(e) => handleChange('message', e.target.value)}
                        onBlur={() => handleBlur('message')}
                        aria-invalid={Boolean(errors.message && touched.message)}
                        aria-describedby={errors.message && touched.message ? 'contact-message-error' : 'contact-message-hint'}
                        placeholder="اكتب سؤالك أو طلبك بالتفصيل..."
                        className={inputClass('message')}
                      />
                      <p id="contact-message-hint" className="text-xs text-gray-400 mt-1">
                        ١٠ أحرف على الأقل. لا تشارك سجلات طبية حساسة.
                      </p>
                      {errors.message && touched.message && (
                        <p id="contact-message-error" role="alert" className="flex items-center gap-1 text-xs text-red-600 mt-1">
                          <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                          {errors.message}
                        </p>
                      )}
                    </div>

                    <button
                      type="submit"
                      disabled={loading}
                      className="inline-flex items-center justify-center gap-2 px-7 py-3 text-sm font-semibold text-white bg-gradient-to-r from-primary-600 to-accent-600 rounded-xl hover:from-primary-700 hover:to-accent-700 transition-all shadow-md hover:shadow-lg disabled:opacity-60 cursor-pointer"
                    >
                      {loading ? (
                        'جارٍ إرسال الرسالة...'
                      ) : (
                        <>
                          <Send className="w-4 h-4" />
                          إرسال الرسالة
                        </>
                      )}
                    </button>
                  </form>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
