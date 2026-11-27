import { useState, useRef } from 'react';
import {
  Mail, Phone, MapPin, Clock, Send, CheckCircle2,
  AlertCircle, MessageSquare, HelpCircle, ChevronDown,
} from 'lucide-react';

const faqs = [
  {
    q: 'How do I book an appointment on MediCare?',
    a: 'Browse our Doctors page, open any doctor profile, choose an available date and time slot, and click Book Appointment. You can confirm immediately once signed in.',
  },
  {
    q: 'Can I cancel or reschedule a booked appointment?',
    a: 'Yes! Open your Patient Dashboard, locate your upcoming appointment, and click Cancel Appointment. Cancelled time slots immediately become available again.',
  },
  {
    q: 'How can I test the Doctor and Admin dashboards?',
    a: 'Visit the Sign In page and use the one-click Quick Demo Login buttons for Patient, Doctor, or Admin roles.',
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
        if (!val) return 'Full name is required';
        if (val.length < 2) return 'Please enter at least 2 characters';
        return '';
      case 'email':
        if (!val) return 'Email address is required';
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)) return 'Please enter a valid email address';
        return '';
      case 'subject':
        if (!val) return 'Subject is required';
        if (val.length < 3) return 'Subject must be at least 3 characters';
        return '';
      case 'message':
        if (!val) return 'Message is required';
        if (val.length < 10) return 'Please enter at least 10 characters so we can assist you';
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
      const existing = JSON.parse(localStorage.getItem('medicare_contact_messages') || '[]');
      existing.push({
        id: `msg-${Date.now()}`,
        ...form,
        submittedAt: new Date().toISOString(),
      });
      localStorage.setItem('medicare_contact_messages', JSON.stringify(existing));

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
            <span className="text-sm font-medium text-primary-700">24/7 Patient Support</span>
          </div>
          <h1 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-3">
            Get In <span className="gradient-text">Touch</span>
          </h1>
          <p className="text-gray-600 max-w-2xl mx-auto">
            Have questions about booking an appointment, clinic locations, or specialist availability?
            Send our care coordination team a message and we will respond promptly.
          </p>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Contact Information */}
          <div className="lg:col-span-1 space-y-4">
            {[
              {
                icon: MapPin,
                title: 'Main Medical Hub',
                lines: ['456 Health Avenue, Medical District', 'New York, NY 10001'],
              },
              {
                icon: Phone,
                title: 'Phone Support',
                lines: ['+1 (555) 123-4567 (Appointments)', '+1 (555) 123-4568 (Patient Desk)'],
              },
              {
                icon: Mail,
                title: 'Email Us',
                lines: ['contact@medicare.com', 'support@medicare.com'],
              },
              {
                icon: Clock,
                title: 'Operating Hours',
                lines: ['Mon – Fri: 8:00 AM – 8:00 PM', 'Sat – Sun: 9:00 AM – 5:00 PM'],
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
                <h2 className="font-semibold text-gray-900">Quick Answers</h2>
              </div>
              <div className="space-y-2">
                {faqs.map((item, idx) => (
                  <div key={item.q} className="border border-gray-100 rounded-xl overflow-hidden">
                    <button
                      type="button"
                      onClick={() => setOpenFaq(openFaq === idx ? -1 : idx)}
                      aria-expanded={openFaq === idx}
                      className="w-full flex items-center justify-between gap-2 p-3 text-left text-xs font-semibold text-gray-800 hover:bg-gray-50 transition-colors"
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
                  <h2 className="text-2xl font-bold text-gray-900 mb-2">Message Received!</h2>
                  <p className="text-sm text-gray-600 leading-relaxed mb-6">
                    Thank you for contacting MediCare. Our patient support coordinator will reply to your email within 24 hours.
                  </p>
                  <button
                    type="button"
                    onClick={() => setSubmitted(false)}
                    className="px-6 py-2.5 text-sm font-semibold text-white bg-gradient-to-r from-primary-600 to-primary-500 rounded-xl hover:from-primary-700 hover:to-primary-600 transition-all shadow-md"
                  >
                    Send Another Message
                  </button>
                </div>
              ) : (
                <>
                  <h2 id="contact-form-heading" className="text-xl font-semibold text-gray-900 mb-1">
                    Send Us a Message
                  </h2>
                  <p className="text-sm text-gray-500 mb-6">
                    Fields marked with <span className="text-red-500">*</span> are required.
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
                          Full Name <span className="text-red-500" aria-hidden="true">*</span>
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
                          placeholder="Jane Doe"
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
                          Email Address <span className="text-red-500" aria-hidden="true">*</span>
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
                          Phone Number <span className="text-xs font-normal text-gray-400">(Optional)</span>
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
                          Subject <span className="text-red-500" aria-hidden="true">*</span>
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
                          placeholder="Appointment inquiry, feedback..."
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
                        Message <span className="text-red-500" aria-hidden="true">*</span>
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
                        placeholder="Write your question or request in detail..."
                        className={inputClass('message')}
                      />
                      <p id="contact-message-hint" className="text-xs text-gray-400 mt-1">
                        Minimum 10 characters. Do not share sensitive medical records.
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
                        'Sending Message...'
                      ) : (
                        <>
                          <Send className="w-4 h-4" />
                          Send Message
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
