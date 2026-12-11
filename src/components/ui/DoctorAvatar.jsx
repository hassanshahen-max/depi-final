import { useLanguage } from '../../context/LanguageContext';

export default function DoctorAvatar({ name, gender, size = 'md' }) {
  const { lang } = useLanguage();
  const sizes = {
    sm: 'w-10 h-10 text-sm',
    md: 'w-12 h-12 text-base',
    lg: 'w-14 h-14 text-lg',
    xl: 'w-20 h-20 text-2xl',
    '2xl': 'w-28 h-28 text-4xl',
  };

  const colors = gender === 'female'
    ? 'from-pink-400 to-purple-400'
    : 'from-blue-400 to-cyan-400';

  const initials = name
    ?.split(' ')
    .filter((n) => !['Dr.', 'د.', 'دكتور', 'دكتورة'].includes(n))
    .map((n) => n.charAt(0))
    .join('')
    .slice(0, 2) || (lang === 'en' ? 'D' : 'ط');

  return (
    <div className={`${sizes[size]} rounded-2xl bg-gradient-to-br ${colors} flex items-center justify-center shrink-0 shadow-md`}>
      <span className="text-white font-bold">{initials}</span>
    </div>
  );
}
