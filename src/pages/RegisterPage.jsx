import { useState, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Mail, Lock, Eye, EyeOff, Heart, AlertCircle,
  User, Phone, ArrowLeft, CheckCircle2,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function RegisterPage() {
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    gender: 'prefer-not-to-say',
    password: '',
    confirmPassword: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [serverError, setServerError] = useState('');
  const [loading, setLoading] = useState(false);

  const { register } = useAuth();
  const navigate = useNavigate();

  const fieldRefs = {
    name: useRef(null),
    email: useRef(null),
    phone: useRef(null),
    password: useRef(null),
    confirmPassword: useRef(null),
  };

  const validateField = (field, value, currentForm = form) => {
    const val = (value ?? '').trim();
    switch (field) {
      case 'name':
        if (!val) return 'الاسم الكامل مطلوب';
        if (val.length < 2) return 'يجب ألا يقل الاسم عن حرفين';
        return '';
      case 'email':
        if (!val) return 'البريد الإلكتروني مطلوب';
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)) return 'يرجى إدخال بريد إلكتروني صحيح';
        return '';
      case 'phone':
        if (!val) return 'رقم الهاتف مطلوب';
        if (val.replace(/\D/g, '').length < 7) return 'يرجى إدخال رقم هاتف صحيح';
        return '';
      case 'password':
        if (!value) return 'كلمة المرور مطلوبة';
        if (value.length < 6) return 'يجب ألا تقل كلمة المرور عن ٦ أحرف';
        return '';
      case 'confirmPassword':
        if (!value) return 'يرجى تأكيد كلمة المرور';
        if (value !== currentForm.password) return 'كلمتا المرور غير متطابقتين';
        return '';
      default:
        return '';
    }
  };

  const updateField = (field, value) => {
    const nextForm = { ...form, [field]: value };
    setForm(nextForm);
    if (errors[field] && !validateField(field, value, nextForm)) {
      setErrors((prev) => ({ ...prev, [field]: '' }));
    }
    if (field === 'password' && errors.confirmPassword && nextForm.confirmPassword === value) {
      setErrors((prev) => ({ ...prev, confirmPassword: '' }));
    }
  };

  const handleBlur = (field) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
    setErrors((prev) => ({ ...prev, [field]: validateField(field, form[field], form) }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setServerError('');

    const fieldsToCheck = ['name', 'email', 'phone', 'password', 'confirmPassword'];
    const newErrors = {};
    const newTouched = {};
    fieldsToCheck.forEach((f) => {
      newTouched[f] = true;
      const err = validateField(f, form[f], form);
      if (err) newErrors[f] = err;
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
      const result = register({
        name: form.name.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        gender: form.gender,
        password: form.password,
        address: 'نيويورك، نيويورك',
        dateOfBirth: '',
      });
      if (result.success) {
        navigate('/dashboard', { replace: true });
      } else {
        setServerError(
          result.error === 'Email already registered'
            ? 'هذا البريد الإلكتروني مسجل بالفعل'
            : result.error || 'تعذر إنشاء الحساب'
        );
      }
      setLoading(false);
    }, 350);
  };

  const inputClass = (field, hasRightIcon = false) =>
    `w-full ps-10 ${hasRightIcon ? 'pe-11' : 'pe-4'} py-3 text-sm border rounded-xl focus:outline-none focus:ring-2 transition-all ${
      errors[field] && touched[field]
        ? 'border-red-400 focus:ring-red-200'
        : 'border-gray-200 focus:ring-primary-500 focus:border-transparent'
    }`;

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-primary-50 via-white to-accent-50 px-4 py-12">
      <div className="w-full max-w-md animate-fadeIn">
        <div className="flex items-center justify-between mb-6">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-gray-600 hover:text-primary-700 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            العودة إلى الصفحة الرئيسية
          </Link>
          <Link to="/" className="inline-flex items-center gap-2">
            <div className="w-9 h-9 bg-gradient-to-br from-primary-500 to-accent-500 rounded-xl flex items-center justify-center shadow-md">
              <Heart className="w-5 h-5 text-white" fill="white" />
            </div>
            <span className="text-xl font-bold text-gray-900">
              Medi<span className="text-primary-600">Care</span>
            </span>
          </Link>
        </div>

        <div className="bg-white rounded-2xl shadow-xl border border-gray-100 p-7 sm:p-8">
          <h1 className="text-2xl font-bold text-gray-900 mb-1">إنشاء حساب مريض</h1>
          <p className="text-sm text-gray-500 mb-6">انضم إلى ميدي كير لحجز مواعيد العيادات وإدارتها</p>

          {serverError && (
            <div role="alert" className="mb-5 p-3.5 bg-red-50 border border-red-200 rounded-xl flex items-center gap-2.5">
              <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
              <p className="text-sm text-red-700">{serverError}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            <div>
              <label htmlFor="reg-name" className="block text-sm font-medium text-gray-700 mb-1.5">
                الاسم الكامل
              </label>
              <div className="relative">
                <User className="absolute start-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                <input
                  ref={fieldRefs.name}
                  id="reg-name"
                  name="name"
                  type="text"
                  autoComplete="name"
                  required
                  value={form.name}
                  onChange={(e) => updateField('name', e.target.value)}
                  onBlur={() => handleBlur('name')}
                  aria-invalid={Boolean(errors.name && touched.name)}
                  aria-describedby={errors.name && touched.name ? 'reg-name-error' : undefined}
                  placeholder="أحمد علي"
                  className={inputClass('name')}
                />
              </div>
              {errors.name && touched.name && (
                <p id="reg-name-error" role="alert" className="text-xs text-red-600 mt-1">
                  {errors.name}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="reg-email" className="block text-sm font-medium text-gray-700 mb-1.5">
                البريد الإلكتروني
              </label>
              <div className="relative">
                <Mail className="absolute start-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                <input
                  ref={fieldRefs.email}
                  id="reg-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  autoCorrect="off"
                  autoCapitalize="none"
                  spellCheck={false}
                  required
                  value={form.email}
                  onChange={(e) => updateField('email', e.target.value)}
                  onBlur={() => handleBlur('email')}
                  aria-invalid={Boolean(errors.email && touched.email)}
                  aria-describedby={errors.email && touched.email ? 'reg-email-error' : undefined}
                  placeholder="alex@example.com"
                  className={inputClass('email')}
                />
              </div>
              {errors.email && touched.email && (
                <p id="reg-email-error" role="alert" className="text-xs text-red-600 mt-1">
                  {errors.email}
                </p>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="reg-phone" className="block text-sm font-medium text-gray-700 mb-1.5">
                  رقم الهاتف
                </label>
                <div className="relative">
                  <Phone className="absolute start-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                  <input
                    ref={fieldRefs.phone}
                    id="reg-phone"
                    name="phone"
                    type="tel"
                    autoComplete="tel"
                    required
                    value={form.phone}
                    onChange={(e) => updateField('phone', e.target.value)}
                    onBlur={() => handleBlur('phone')}
                    aria-invalid={Boolean(errors.phone && touched.phone)}
                    aria-describedby={errors.phone && touched.phone ? 'reg-phone-error' : undefined}
                    placeholder="+1 (555) 234-5678"
                    className={inputClass('phone')}
                  />
                </div>
                {errors.phone && touched.phone && (
                  <p id="reg-phone-error" role="alert" className="text-xs text-red-600 mt-1">
                    {errors.phone}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="reg-gender" className="block text-sm font-medium text-gray-700 mb-1.5">
                  الجنس
                </label>
                <select
                  id="reg-gender"
                  name="gender"
                  value={form.gender}
                  onChange={(e) => updateField('gender', e.target.value)}
                  className="w-full px-3.5 py-3 text-sm bg-white border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                >
                  <option value="prefer-not-to-say">أفضل عدم الإفصاح</option>
                  <option value="female">أنثى</option>
                  <option value="male">ذكر</option>
                </select>
              </div>
            </div>

            <div>
              <label htmlFor="reg-password" className="block text-sm font-medium text-gray-700 mb-1.5">
                كلمة المرور
              </label>
              <div className="relative">
                <Lock className="absolute start-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                <input
                  ref={fieldRefs.password}
                  id="reg-password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  required
                  value={form.password}
                  onChange={(e) => updateField('password', e.target.value)}
                  onBlur={() => handleBlur('password')}
                  aria-invalid={Boolean(errors.password && touched.password)}
                  aria-describedby={errors.password && touched.password ? 'reg-password-error' : 'reg-password-hint'}
                  placeholder="٦ أحرف على الأقل"
                  className={inputClass('password', true)}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((s) => !s)}
                  aria-pressed={showPassword}
                  aria-label={showPassword ? 'إخفاء كلمة المرور' : 'إظهار كلمة المرور'}
                  className="absolute end-3 top-1/2 -translate-y-1/2 p-1 text-gray-400 hover:text-gray-600 rounded-md cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              <p id="reg-password-hint" className="text-[11px] text-gray-400 mt-1">
                يجب ألا يقل الطول عن ٦ أحرف.
              </p>
              {errors.password && touched.password && (
                <p id="reg-password-error" role="alert" className="text-xs text-red-600 mt-1">
                  {errors.password}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="reg-confirm-password" className="block text-sm font-medium text-gray-700 mb-1.5">
                تأكيد كلمة المرور
              </label>
              <div className="relative">
                <Lock className="absolute start-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                <input
                  ref={fieldRefs.confirmPassword}
                  id="reg-confirm-password"
                  name="confirmPassword"
                  type={showConfirmPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  required
                  value={form.confirmPassword}
                  onChange={(e) => updateField('confirmPassword', e.target.value)}
                  onBlur={() => handleBlur('confirmPassword')}
                  aria-invalid={Boolean(errors.confirmPassword && touched.confirmPassword)}
                  aria-describedby={
                    errors.confirmPassword && touched.confirmPassword ? 'reg-confirm-error' : undefined
                  }
                  placeholder="أعد إدخال كلمة المرور"
                  className={inputClass('confirmPassword', true)}
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword((s) => !s)}
                  aria-pressed={showConfirmPassword}
                  aria-label={showConfirmPassword ? 'إخفاء تأكيد كلمة المرور' : 'إظهار تأكيد كلمة المرور'}
                  className="absolute end-3 top-1/2 -translate-y-1/2 p-1 text-gray-400 hover:text-gray-600 rounded-md cursor-pointer"
                >
                  {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {errors.confirmPassword && touched.confirmPassword && (
                <p id="reg-confirm-error" role="alert" className="text-xs text-red-600 mt-1">
                  {errors.confirmPassword}
                </p>
              )}
            </div>

            <div className="flex items-center gap-2 p-3 bg-gray-50 rounded-xl text-xs text-gray-500">
              <CheckCircle2 className="w-4 h-4 text-primary-600 shrink-0" />
              <span>يحفظ التسجيل التجريبي ملفك الشخصي محليًا في متصفحك.</span>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 text-sm font-semibold text-white bg-gradient-to-r from-primary-600 to-accent-600 rounded-xl hover:from-primary-700 hover:to-accent-700 transition-all shadow-md hover:shadow-lg disabled:opacity-60 cursor-pointer"
            >
              {loading ? 'جارٍ إنشاء الحساب...' : 'إنشاء حساب'}
            </button>
          </form>

          <p className="text-sm text-gray-500 text-center mt-6">
            لديك حساب بالفعل؟{' '}
            <Link to="/login" className="text-primary-600 font-semibold hover:text-primary-700">
              تسجيل الدخول
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
