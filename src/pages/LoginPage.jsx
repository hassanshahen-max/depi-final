import { useState, useRef } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Mail, Lock, Eye, EyeOff, Heart, AlertCircle, ArrowLeft, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getRoleDashboard } from '../utils/helpers';
import { useLanguage } from '../context/LanguageContext';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [serverError, setServerError] = useState('');
  const [loading, setLoading] = useState(false);

  const { login } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();
  const location = useLocation();

  const emailRef = useRef(null);
  const passwordRef = useRef(null);

  const validateField = (field, value) => {
    const val = (value ?? '').trim();
    if (field === 'email') {
      if (!val) return 'auth.errEmailRequired';
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)) return 'auth.errEmailInvalid';
      return '';
    }
    if (field === 'password') {
      if (!value) return 'auth.errPassRequired';
      if (value.length < 6) return 'auth.errPassShort';
      return '';
    }
    return '';
  };

  const handleBlur = (field, value) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
    setFieldErrors((prev) => ({ ...prev, [field]: validateField(field, value) }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setServerError('');

    const emailErr = validateField('email', email);
    const passwordErr = validateField('password', password);
    setTouched({ email: true, password: true });
    setFieldErrors({ email: emailErr, password: passwordErr });

    if (emailErr) {
      emailRef.current?.focus();
      return;
    }
    if (passwordErr) {
      passwordRef.current?.focus();
      return;
    }

    setLoading(true);
    setTimeout(() => {
      const result = login(email.trim(), password);
      if (result.success) {
        const from = location.state?.from;
        if (from) {
          navigate(from, { replace: true });
        } else {
          navigate(getRoleDashboard(result.user.role), { replace: true });
        }
      } else {
        setServerError(
          result.error === 'Invalid email or password'
            ? 'auth.errInvalid'
            : result.error
        );
      }
      setLoading(false);
    }, 350);
  };

  const fillDemo = (role) => {
    const creds = {
      patient: { email: 'patient@demo.com', password: 'demo123' },
      doctor: { email: 'doctor@demo.com', password: 'demo123' },
      admin: { email: 'admin@demo.com', password: 'demo123' },
    };
    setEmail(creds[role].email);
    setPassword(creds[role].password);
    setFieldErrors({});
    setServerError('');
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-primary-50 dark:from-slate-900 via-white dark:via-slate-950 to-accent-50 dark:to-slate-900 px-4 py-12">
      <div className="w-full max-w-md animate-fadeIn">
        {/* Back to Home & Logo */}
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
          <h1 className="text-2xl font-bold text-gray-900 dark:text-slate-100 mb-1">{t('auth.loginTitle')}</h1>
          <p className="text-sm text-gray-500 dark:text-slate-400 mb-6">{t('auth.loginSubtitle')}</p>

          {/* Quick Demo Credentials */}
          <div className="mb-6 p-4 bg-primary-50/80 dark:bg-primary-950/80 rounded-xl border border-primary-100 dark:border-primary-800">
            <div className="flex items-center gap-1.5 mb-2">
              <ShieldCheck className="w-4 h-4 text-primary-600 dark:text-primary-400" />
              <p className="text-xs font-semibold text-primary-800 dark:text-primary-200">{t('auth.demoTitle')}</p>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {[
                { key: 'patient', label: t('auth.demoPatient') },
                { key: 'doctor', label: t('auth.demoDoctor') },
                { key: 'admin', label: t('auth.demoAdmin') },
              ].map((item) => (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => fillDemo(item.key)}
                  className="py-2 px-2 text-xs font-medium text-primary-700 dark:text-primary-300 bg-white dark:bg-slate-900 rounded-lg border border-primary-200 dark:border-primary-800 hover:bg-primary-100 dark:hover:bg-primary-900 transition-colors cursor-pointer"
                >
                  {item.label}
                </button>
              ))}
            </div>
            <p className="text-[11px] text-primary-700/80 dark:text-primary-300/80 mt-2">
              {t('auth.demoPassNote')} <code className="font-semibold">demo123</code>
            </p>
          </div>

          {serverError && (
            <div role="alert" className="mb-5 p-3.5 bg-red-50 dark:bg-red-950 border border-red-200 dark:border-red-800 rounded-xl flex items-center gap-2.5">
              <AlertCircle className="w-4 h-4 text-red-600 dark:text-red-400 shrink-0" />
              <p className="text-sm text-red-700 dark:text-red-300">{t(serverError)}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            <div>
              <label htmlFor="login-email" className="block text-sm font-medium text-gray-700 dark:text-slate-200 mb-1.5">
                {t('auth.emailLabel')}
              </label>
              <div className="relative">
                <Mail className="absolute start-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 dark:text-slate-500 pointer-events-none" />
                <input
                  ref={emailRef}
                  id="login-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  autoCorrect="off"
                  autoCapitalize="none"
                  spellCheck={false}
                  required
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (fieldErrors.email && !validateField('email', e.target.value)) {
                      setFieldErrors((prev) => ({ ...prev, email: '' }));
                    }
                  }}
                  onBlur={() => handleBlur('email', email)}
                  aria-invalid={Boolean(fieldErrors.email && touched.email)}
                  aria-describedby={fieldErrors.email && touched.email ? 'login-email-error' : undefined}
                  placeholder="patient@demo.com"
                  className={`w-full ps-10 pe-4 py-3 text-sm border rounded-xl focus:outline-none focus:ring-2 transition-all ${
                    fieldErrors.email && touched.email
                      ? 'border-red-400 focus:ring-red-200 dark:focus:ring-red-800'
                      : 'border-gray-200 dark:border-slate-700 focus:ring-primary-500 focus:border-transparent'
                  }`}
                />
              </div>
              {fieldErrors.email && touched.email && (
                <p id="login-email-error" role="alert" className="text-xs text-red-600 dark:text-red-400 mt-1.5">
                  {t(fieldErrors.email)}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="login-password" className="block text-sm font-medium text-gray-700 dark:text-slate-200 mb-1.5">
                {t('auth.passwordLabel')}
              </label>
              <div className="relative">
                <Lock className="absolute start-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 dark:text-slate-500 pointer-events-none" />
                <input
                  ref={passwordRef}
                  id="login-password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (fieldErrors.password && !validateField('password', e.target.value)) {
                      setFieldErrors((prev) => ({ ...prev, password: '' }));
                    }
                  }}
                  onBlur={() => handleBlur('password', password)}
                  aria-invalid={Boolean(fieldErrors.password && touched.password)}
                  aria-describedby={fieldErrors.password && touched.password ? 'login-password-error' : undefined}
                  placeholder={t('auth.passwordPlaceholder')}
                  className={`w-full ps-10 pe-11 py-3 text-sm border rounded-xl focus:outline-none focus:ring-2 transition-all ${
                    fieldErrors.password && touched.password
                      ? 'border-red-400 focus:ring-red-200 dark:focus:ring-red-800'
                      : 'border-gray-200 dark:border-slate-700 focus:ring-primary-500 focus:border-transparent'
                  }`}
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
              {fieldErrors.password && touched.password && (
                <p id="login-password-error" role="alert" className="text-xs text-red-600 dark:text-red-400 mt-1.5">
                  {t(fieldErrors.password)}
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 text-sm font-semibold text-white bg-gradient-to-r from-primary-600 to-accent-600 rounded-xl hover:from-primary-700 hover:to-accent-700 transition-all shadow-md hover:shadow-lg disabled:opacity-60 cursor-pointer"
            >
              {loading ? t('auth.loggingIn') : t('auth.loginBtn')}
            </button>
          </form>

          <p className="text-sm text-gray-500 dark:text-slate-400 text-center mt-6">
            {t('auth.noAccount')}{' '}
            <Link to="/register" className="text-primary-600 dark:text-primary-400 font-semibold hover:text-primary-700 dark:hover:text-primary-300">
              {t('auth.createAccount')}
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
