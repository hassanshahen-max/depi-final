import { useState, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Mail, Lock, Eye, EyeOff, Heart, AlertCircle,
  User, Phone, ArrowLeft, CheckCircle2,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';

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
  const { t } = useLanguage();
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
        if (!val) return 'auth.errNameRequired';
        if (val.length < 2) return 'auth.errNameShort';
        return '';
      case 'email':
        if (!val) return 'auth.errEmailRequired';
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)) return 'auth.errEmailInvalid';
        return '';
      case 'phone':
        if (!val) return 'auth.errPhoneRequired';
        if (val.replace(/\D/g, '').length < 7) return 'auth.errPhoneInvalid';
        return '';
      case 'password':
        if (!value) return 'auth.errPassRequired';
        if (value.length < 6) return 'auth.errPassShort';
        return '';
      case 'confirmPassword':
        if (!value) return 'auth.errConfirmRequired';
        if (value !== currentForm.password) return 'auth.errConfirmMismatch';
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
      });
      if (result.success) {
        navigate('/dashboard', { replace: true });
      } else {
        setServerError(
          result.error === 'Email already registered'
            ? 'auth.errEmailRegistered'
            : result.error || 'auth.errCreateFailed'
        );
      }
      setLoading(false);
    }, 350);
  };

  const inputClass = (field, hasRightIcon = false) =>
    `w-full ps-10 ${hasRightIcon ? 'pe-11' : 'pe-4'} py-3 text-sm border rounded-xl focus:outline-none focus:ring-2 transition-all ${
      errors[field] && touched[field]
        ? 'border-red-400 focus:ring-red-200 dark:focus:ring-red-800'
        : 'border-gray-200 dark:border-slate-700 focus:ring-primary-500 focus:border-transparent'
    }`;

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-primary-50 dark:from-slate-900 via-white dark:via-slate-950 to-accent-50 dark:to-slate-900 px-4 py-12">
      <div className="w-full max-w-md animate-fadeIn">
        <div className="flex items-center justify-between mb-6">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-gray-600 dark:text-slate-300 hover:text-primary-700 dark:hover:text-primary-300 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            {t('auth.backHome')}
          </Link>
          <Link to="/" className="inline-flex items-center gap-2">
            <div className="w-9 h-9 bg-gradient-to-br from-primary-500 to-accent-500 rounded-xl flex items-center justify-center shadow-md">
              <Heart className="w-5 h-5 text-white" fill="white" />
            </div>
            <span className="text-xl font-bold text-gray-900 dark:text-slate-100">
              Medi<span className="text-primary-600 dark:text-primary-400">Care</span>
            </span>
          </Link>
        </div>

        <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-xl border border-gray-100 dark:border-slate-800 p-7 sm:p-8">
          <h1 className="text-2xl font-bold text-gray-900 dark:text-slate-100 mb-1">{t('auth.registerTitle')}</h1>
          <p className="text-sm text-gray-500 dark:text-slate-400 mb-6">{t('auth.registerSubtitle')}</p>

          {serverError && (
            <div role="alert" className="mb-5 p-3.5 bg-red-50 dark:bg-red-950 border border-red-200 dark:border-red-800 rounded-xl flex items-center gap-2.5">
              <AlertCircle className="w-4 h-4 text-red-600 dark:text-red-400 shrink-0" />
              <p className="text-sm text-red-700 dark:text-red-300">{t(serverError)}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            <div>
              <label htmlFor="reg-name" className="block text-sm font-medium text-gray-700 dark:text-slate-200 mb-1.5">
                {t('auth.nameLabel')}
              </label>
              <div className="relative">
                <User className="absolute start-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 dark:text-slate-500 pointer-events-none" />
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
                  placeholder={t('auth.namePlaceholder')}
                  className={inputClass('name')}
                />
              </div>
              {errors.name && touched.name && (
                <p id="reg-name-error" role="alert" className="text-xs text-red-600 dark:text-red-400 mt-1">
                  {t(errors.name)}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="reg-email" className="block text-sm font-medium text-gray-700 dark:text-slate-200 mb-1.5">
                {t('auth.emailLabel')}
              </label>
              <div className="relative">
                <Mail className="absolute start-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 dark:text-slate-500 pointer-events-none" />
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
                <p id="reg-email-error" role="alert" className="text-xs text-red-600 dark:text-red-400 mt-1">
                  {t(errors.email)}
                </p>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="reg-phone" className="block text-sm font-medium text-gray-700 dark:text-slate-200 mb-1.5">
                  {t('auth.phoneLabel')}
                </label>
                <div className="relative">
                  <Phone className="absolute start-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 dark:text-slate-500 pointer-events-none" />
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
                  <p id="reg-phone-error" role="alert" className="text-xs text-red-600 dark:text-red-400 mt-1">
                    {t(errors.phone)}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="reg-gender" className="block text-sm font-medium text-gray-700 dark:text-slate-200 mb-1.5">
                  {t('auth.genderLabel')}
                </label>
                <select
                  id="reg-gender"
                  name="gender"
                  value={form.gender}
                  onChange={(e) => updateField('gender', e.target.value)}
                  className="w-full px-3.5 py-3 text-sm bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                >
                  <option value="prefer-not-to-say">{t('auth.genderPrefer')}</option>
                  <option value="female">{t('auth.genderFemale')}</option>
                  <option value="male">{t('auth.genderMale')}</option>
                </select>
              </div>
            </div>

            <div>
              <label htmlFor="reg-password" className="block text-sm font-medium text-gray-700 dark:text-slate-200 mb-1.5">
                {t('auth.passwordLabel')}
              </label>
              <div className="relative">
                <Lock className="absolute start-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 dark:text-slate-500 pointer-events-none" />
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
                  placeholder={t('auth.passwordPlaceholderReg')}
                  className={inputClass('password', true)}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((s) => !s)}
                  aria-pressed={showPassword}
                  aria-label={showPassword ? t('auth.hidePassword') : t('auth.showPassword')}
                  className="absolute end-3 top-1/2 -translate-y-1/2 p-1 text-gray-400 dark:text-slate-500 hover:text-gray-600 dark:hover:text-slate-300 rounded-md cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              <p id="reg-password-hint" className="text-[11px] text-gray-400 dark:text-slate-500 mt-1">
                {t('auth.passwordHint')}
              </p>
              {errors.password && touched.password && (
                <p id="reg-password-error" role="alert" className="text-xs text-red-600 dark:text-red-400 mt-1">
                  {t(errors.password)}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="reg-confirm-password" className="block text-sm font-medium text-gray-700 dark:text-slate-200 mb-1.5">
                {t('auth.confirmPasswordLabel')}
              </label>
              <div className="relative">
                <Lock className="absolute start-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 dark:text-slate-500 pointer-events-none" />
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
                  placeholder={t('auth.confirmPasswordPlaceholder')}
                  className={inputClass('confirmPassword', true)}
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword((s) => !s)}
                  aria-pressed={showConfirmPassword}
                  aria-label={showConfirmPassword ? t('auth.hideConfirmPassword') : t('auth.showConfirmPassword')}
                  className="absolute end-3 top-1/2 -translate-y-1/2 p-1 text-gray-400 dark:text-slate-500 hover:text-gray-600 dark:hover:text-slate-300 rounded-md cursor-pointer"
                >
                  {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {errors.confirmPassword && touched.confirmPassword && (
                <p id="reg-confirm-error" role="alert" className="text-xs text-red-600 dark:text-red-400 mt-1">
                  {t(errors.confirmPassword)}
                </p>
              )}
            </div>

            <div className="flex items-center gap-2 p-3 bg-gray-50 dark:bg-slate-800 rounded-xl text-xs text-gray-500 dark:text-slate-400">
              <CheckCircle2 className="w-4 h-4 text-primary-600 dark:text-primary-400 shrink-0" />
              <span>{t('auth.registerNote')}</span>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 text-sm font-semibold text-white bg-gradient-to-r from-primary-600 to-accent-600 rounded-xl hover:from-primary-700 hover:to-accent-700 transition-all shadow-md hover:shadow-lg disabled:opacity-60 cursor-pointer"
            >
              {loading ? t('auth.creating') : t('auth.registerBtn')}
            </button>
          </form>

          <p className="text-sm text-gray-500 dark:text-slate-400 text-center mt-6">
            {t('auth.hasAccount')}{' '}
            <Link to="/login" className="text-primary-600 dark:text-primary-400 font-semibold hover:text-primary-700 dark:hover:text-primary-300">
              {t('auth.loginLink')}
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
