import { useLanguage } from '../../context/LanguageContext';

export default function LoadingSpinner({ size = 'md', text }) {
  const { t } = useLanguage();
  const sizes = {
    sm: 'w-5 h-5 border-2',
    md: 'w-8 h-8 border-[3px]',
    lg: 'w-12 h-12 border-4',
  };
  const label = text ?? t('common.loading');

  return (
    <div className="flex flex-col items-center justify-center gap-3 py-12">
      <div className={`${sizes[size]} border-primary-200 dark:border-primary-800 border-t-primary-600 rounded-full animate-spin`} />
      {label && <p className="text-sm text-gray-500 dark:text-slate-400">{label}</p>}
    </div>
  );
}
