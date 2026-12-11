import { SearchX } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';

export default function EmptyState({ icon: Icon = SearchX, title, description, action }) {
  const { t } = useLanguage();
  return (
    <div className="flex flex-col items-center justify-center py-16 px-4">
      <div className="w-16 h-16 rounded-2xl bg-gray-100 dark:bg-slate-800 flex items-center justify-center mb-4">
        <Icon className="w-8 h-8 text-gray-400 dark:text-slate-500" />
      </div>
      <h3 className="text-lg font-semibold text-gray-900 dark:text-slate-100 mb-1">{title ?? t('empty.title')}</h3>
      <p className="text-sm text-gray-500 dark:text-slate-400 text-center max-w-md">{description ?? t('empty.desc')}</p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
