import { useState, useRef } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Mail, Lock, Eye, EyeOff, Heart, AlertCircle, ArrowLeft, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [serverError, setServerError] = useState('');
  const [loading, setLoading] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const emailRef = useRef(null);
  const passwordRef = useRef(null);

  const validateField = (field, value) => {
    const val = (value ?? '').trim();
    if (field === 'email') {
      if (!val) return 'البريد الإلكتروني مطلوب';
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)) return 'يرجى إدخال بريد إلكتروني صحيح';
      return '';
    }
    if (field === 'password') {
      if (!value) return 'كلمة المرور مطلوبة';
      if (value.length < 6) return 'يجب ألا تقل كلمة المرور عن ٦ أحرف';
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
        if (from && result.user.role === 'patient') {
          navigate(from, { replace: true });
        } else {
          const path =
            result.user.role === 'doctor'
              ? '/doctor-dashboard'
              : result.user.role === 'admin'
              ? '/admin-dashboard'
              : '/dashboard';
          navigate(path, { replace: true });
        }
      } else {
        setServerError(
          result.error === 'Invalid email or password'
            ? 'البريد الإلكتروني أو كلمة المرور غير صحيحة'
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
    <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-primary-50 via-white to-accent-50 px-4 py-12">
      <div className="w-full max-w-md animate-fadeIn">
        {/* Back to Home & Logo */}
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
          <h1 className="text-2xl font-bold text-gray-900 mb-1">مرحبًا بعودتك</h1>
          <p className="text-sm text-gray-500 mb-6">سجّل الدخول لإدارة مواعيدك وملفك الصحي</p>

          {/* Quick Demo Credentials */}
          <div className="mb-6 p-4 bg-primary-50/80 rounded-xl border border-primary-100">
            <div className="flex items-center gap-1.5 mb-2">
              <ShieldCheck className="w-4 h-4 text-primary-600" />
              <p className="text-xs font-semibold text-primary-800">تعبئة حساب تجريبي سريع (الوضع التجريبي):</p>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {[
                { key: 'patient', label: 'المريض' },
                { key: 'doctor', label: 'الطبيب' },
                { key: 'admin', label: 'المدير' },
              ].map((item) => (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => fillDemo(item.key)}
                  className="py-2 px-2 text-xs font-medium text-primary-700 bg-white rounded-lg border border-primary-200 hover:bg-primary-100 transition-colors cursor-pointer"
                >
                  {item.label}
                </button>
              ))}
            </div>
            <p className="text-[11px] text-primary-700/80 mt-2">
              كلمة المرور لجميع الحسابات التجريبية: <code className="font-semibold">demo123</code>
            </p>
          </div>

          {serverError && (
            <div role="alert" className="mb-5 p-3.5 bg-red-50 border border-red-200 rounded-xl flex items-center gap-2.5">
              <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
              <p className="text-sm text-red-700">{serverError}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            <div>
              <label htmlFor="login-email" className="block text-sm font-medium text-gray-700 mb-1.5">
                البريد الإلكتروني
              </label>
              <div className="relative">
                <Mail className="absolute start-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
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
                      ? 'border-red-400 focus:ring-red-200'
                      : 'border-gray-200 focus:ring-primary-500 focus:border-transparent'
                  }`}
                />
              </div>
              {fieldErrors.email && touched.email && (
                <p id="login-email-error" role="alert" className="text-xs text-red-600 mt-1.5">
                  {fieldErrors.email}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="login-password" className="block text-sm font-medium text-gray-700 mb-1.5">
                كلمة المرور
              </label>
              <div className="relative">
                <Lock className="absolute start-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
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
                  placeholder="أدخل كلمة المرور"
                  className={`w-full ps-10 pe-11 py-3 text-sm border rounded-xl focus:outline-none focus:ring-2 transition-all ${
                    fieldErrors.password && touched.password
                      ? 'border-red-400 focus:ring-red-200'
                      : 'border-gray-200 focus:ring-primary-500 focus:border-transparent'
                  }`}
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
              {fieldErrors.password && touched.password && (
                <p id="login-password-error" role="alert" className="text-xs text-red-600 mt-1.5">
                  {fieldErrors.password}
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 text-sm font-semibold text-white bg-gradient-to-r from-primary-600 to-accent-600 rounded-xl hover:from-primary-700 hover:to-accent-700 transition-all shadow-md hover:shadow-lg disabled:opacity-60 cursor-pointer"
            >
              {loading ? 'جارٍ تسجيل الدخول...' : 'تسجيل الدخول'}
            </button>
          </form>

          <p className="text-sm text-gray-500 text-center mt-6">
            ليس لديك حساب؟{' '}
            <Link to="/register" className="text-primary-600 font-semibold hover:text-primary-700">
              إنشاء حساب
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
