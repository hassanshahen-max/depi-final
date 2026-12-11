import { useState, useRef } from 'react';
import { saveContactMessage } from '../utils/demoStorage';
import { useLanguage } from '../context/LanguageContext';
import {
  Mail, Phone, MapPin, Clock, Send, CheckCircle2,
  AlertCircle, MessageSquare, HelpCircle, ChevronDown,
} from 'lucide-react';

export default function ContactPage() {
  const { t } = useLanguage();
  const faqs = [
    { q: t('contact.faq1q'), a: t('contact.faq1a') },
    { q: t('contact.faq2q'), a: t('contact.faq2a') },
    { q: t('contact.faq3q'), a: t('contact.faq3a') },
  ];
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
        if (!val) return 'contact.errNameRequired';
        if (val.length < 2) return 'contact.errNameShort';
        return '';
      case 'email':
        if (!val) return 'contact.errEmailRequired';
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)) return 'contact.errEmailInvalid';
        return '';
      case 'subject':
        if (!val) return 'contact.errSubjectRequired';
        if (val.length < 3) return 'contact.errSubjectShort';
        return '';
      case 'message':
        if (!val) return 'contact.errMessageRequired';
        if (val.length < 10) return 'contact.errMessageShort';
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
    `w-full px-4 py-3 text-sm bg-white dark:bg-slate-900 border rounded-xl focus:outline-none focus:ring-2 transition-all ${
      errors[field] && touched[field]
        ? 'border-red-400 focus:ring-red-200 dark:focus:ring-red-800'
        : 'border-gray-200 dark:border-slate-700 focus:ring-primary-500 focus:border-transparent'
    }`;

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-slate-950 pt-20 lg:pt-24 pb-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-12 animate-fadeIn">
          <div className="inline-flex items-center gap-2 bg-primary-50 dark:bg-primary-950 border border-primary-100 dark:border-primary-800 rounded-full px-4 py-1.5 mb-4">
            <MessageSquare className="w-4 h-4 text-primary-600 dark:text-primary-400" />
            <span className="text-sm font-medium text-primary-700 dark:text-primary-300">{t('contact.badge')}</span>
          </div>
          <h1 className="text-3xl lg:text-4xl font-bold text-gray-900 dark:text-slate-100 mb-3">
            {t('contact.titleA')} <span className="gradient-text">{t('contact.titleB')}</span>
          </h1>
          <p className="text-gray-600 dark:text-slate-300 max-w-2xl mx-auto">
            {t('contact.subtitle')}
          </p>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Contact Information */}
          <div className="lg:col-span-1 space-y-4">
            {[
              {
                icon: MapPin,
                title: t('contact.info1Title'),
                lines: [t('contact.info1Line1'), t('contact.info1Line2')],
              },
              {
                icon: Phone,
                title: t('contact.info2Title'),
                lines: [t('contact.info2Line1'), t('contact.info2Line2')],
              },
              {
                icon: Mail,
                title: t('contact.info3Title'),
                lines: ['contact@medicare.com', 'support@medicare.com'],
              },
              {
                icon: Clock,
                title: t('contact.info4Title'),
                lines: [t('contact.info4Line1'), t('contact.info4Line2')],
              },
            ].map((item) => (
              <div
                key={item.title}
                className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-gray-100 dark:border-slate-800 shadow-sm hover:shadow-md transition-shadow"
              >
                <div className="flex items-start gap-4">
                  <div className="w-11 h-11 rounded-xl bg-primary-50 dark:bg-primary-950 flex items-center justify-center shrink-0">
                    <item.icon className="w-5 h-5 text-primary-600 dark:text-primary-400" />
                  </div>
                  <div>
                    <h2 className="font-semibold text-gray-900 dark:text-slate-100 mb-1 text-base">{item.title}</h2>
                    {item.lines.map((line) => (
                      <p key={line} className="text-sm text-gray-600 dark:text-slate-300">
                        {line}
                      </p>
                    ))}
                  </div>
                </div>
              </div>
            ))}

            {/* Quick FAQ */}
            <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-gray-100 dark:border-slate-800 shadow-sm">
              <div className="flex items-center gap-2 mb-4">
                <HelpCircle className="w-5 h-5 text-primary-600 dark:text-primary-400" />
                <h2 className="font-semibold text-gray-900 dark:text-slate-100">{t('contact.faqTitle')}</h2>
              </div>
              <div className="space-y-2">
                {faqs.map((item, idx) => (
                  <div key={item.q} className="border border-gray-100 dark:border-slate-800 rounded-xl overflow-hidden">
                    <button
                      type="button"
                      onClick={() => setOpenFaq(openFaq === idx ? -1 : idx)}
                      aria-expanded={openFaq === idx}
                      className="w-full flex items-center justify-between gap-2 p-3 text-start text-xs font-semibold text-gray-800 dark:text-slate-200 hover:bg-gray-50 dark:hover:bg-slate-800 transition-colors"
                    >
                      <span>{item.q}</span>
                      <ChevronDown
                        className={`w-4 h-4 text-gray-400 dark:text-slate-500 shrink-0 transition-transform ${
                          openFaq === idx ? 'rotate-180' : ''
                        }`}
                      />
                    </button>
                    {openFaq === idx && (
                      <div className="px-3 pb-3 text-xs text-gray-600 dark:text-slate-300 leading-relaxed bg-gray-50/60 dark:bg-slate-800/60">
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
            <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-gray-100 dark:border-slate-800 p-6 lg:p-8">
              {submitted ? (
                <div className="py-12 text-center max-w-md mx-auto animate-scaleIn" role="status" aria-live="polite">
                  <div className="w-16 h-16 rounded-full bg-green-100 dark:bg-green-900 flex items-center justify-center mx-auto mb-4">
                    <CheckCircle2 className="w-8 h-8 text-green-600 dark:text-green-400" />
                  </div>
                  <h2 className="text-2xl font-bold text-gray-900 dark:text-slate-100 mb-2">{t('contact.successTitle')}</h2>
                  <p className="text-sm text-gray-600 dark:text-slate-300 leading-relaxed mb-6">
                    {t('contact.successDesc')}
                  </p>
                  <button
                    type="button"
                    onClick={() => setSubmitted(false)}
                    className="px-6 py-2.5 text-sm font-semibold text-white bg-gradient-to-r from-primary-600 to-primary-500 rounded-xl hover:from-primary-700 hover:to-primary-600 transition-all shadow-md"
                  >
                    {t('contact.sendAnother')}
                  </button>
                </div>
              ) : (
                <>
                  <h2 id="contact-form-heading" className="text-xl font-semibold text-gray-900 dark:text-slate-100 mb-1">
                    {t('contact.formTitle')}
                  </h2>
                  <p className="text-sm text-gray-500 dark:text-slate-400 mb-6">
                    {t('contact.requiredNote')}
                  </p>

                  <form
                    onSubmit={handleSubmit}
                    noValidate
                    aria-labelledby="contact-form-heading"
                    className="space-y-5"
                  >
                    <div className="grid sm:grid-cols-2 gap-4">
                      <div>
                        <label htmlFor="contact-name" className="block text-sm font-medium text-gray-700 dark:text-slate-200 mb-1.5">
                          {t('contact.nameLabel')} <span className="text-red-500 dark:text-red-400" aria-hidden="true">*</span>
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
                          placeholder={t('contact.namePlaceholder')}
                          className={inputClass('name')}
                        />
                        {errors.name && touched.name && (
                          <p id="contact-name-error" role="alert" className="flex items-center gap-1 text-xs text-red-600 dark:text-red-400 mt-1.5">
                            <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                            {t(errors.name)}
                          </p>
                        )}
                      </div>

                      <div>
                        <label htmlFor="contact-email" className="block text-sm font-medium text-gray-700 dark:text-slate-200 mb-1.5">
                          {t('contact.emailLabel')} <span className="text-red-500 dark:text-red-400" aria-hidden="true">*</span>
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
                          <p id="contact-email-error" role="alert" className="flex items-center gap-1 text-xs text-red-600 dark:text-red-400 mt-1.5">
                            <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                            {t(errors.email)}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="grid sm:grid-cols-2 gap-4">
                      <div>
                        <label htmlFor="contact-phone" className="block text-sm font-medium text-gray-700 dark:text-slate-200 mb-1.5">
                          {t('contact.phoneLabel')} <span className="text-xs font-normal text-gray-400 dark:text-slate-500">{t('contact.phoneOptional')}</span>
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
                        <label htmlFor="contact-subject" className="block text-sm font-medium text-gray-700 dark:text-slate-200 mb-1.5">
                          {t('contact.subjectLabel')} <span className="text-red-500 dark:text-red-400" aria-hidden="true">*</span>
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
                          placeholder={t('contact.subjectPlaceholder')}
                          className={inputClass('subject')}
                        />
                        {errors.subject && touched.subject && (
                          <p id="contact-subject-error" role="alert" className="flex items-center gap-1 text-xs text-red-600 dark:text-red-400 mt-1.5">
                            <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                            {t(errors.subject)}
                          </p>
                        )}
                      </div>
                    </div>

                    <div>
                      <label htmlFor="contact-message" className="block text-sm font-medium text-gray-700 dark:text-slate-200 mb-1.5">
                        {t('contact.messageLabel')} <span className="text-red-500 dark:text-red-400" aria-hidden="true">*</span>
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
                        placeholder={t('contact.messagePlaceholder')}
                        className={inputClass('message')}
                      />
                      <p id="contact-message-hint" className="text-xs text-gray-400 dark:text-slate-500 mt-1">
                        {t('contact.messageHint')}
                      </p>
                      {errors.message && touched.message && (
                        <p id="contact-message-error" role="alert" className="flex items-center gap-1 text-xs text-red-600 dark:text-red-400 mt-1">
                          <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                          {t(errors.message)}
                        </p>
                      )}
                    </div>

                    <button
                      type="submit"
                      disabled={loading}
                      className="inline-flex items-center justify-center gap-2 px-7 py-3 text-sm font-semibold text-white bg-gradient-to-r from-primary-600 to-accent-600 rounded-xl hover:from-primary-700 hover:to-accent-700 transition-all shadow-md hover:shadow-lg disabled:opacity-60 cursor-pointer"
                    >
                      {loading ? (
                        t('contact.sending')
                      ) : (
                        <>
                          <Send className="w-4 h-4" />
                          {t('contact.send')}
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
