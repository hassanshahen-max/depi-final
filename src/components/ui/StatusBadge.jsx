import { useLanguage } from '../../context/LanguageContext';

const styles = {
  confirmed: 'bg-amber-50 dark:bg-amber-950 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-800',
  accepted: 'bg-emerald-50 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800',
  cancelled: 'bg-red-50 dark:bg-red-950 text-red-700 dark:text-red-300 border-red-200 dark:border-red-800',
};

export default function StatusBadge({ status }) {
  const { t } = useLanguage();
  const labels = {
    confirmed: t('status.confirmed'),
    accepted: t('status.accepted'),
    cancelled: t('status.cancelled'),
  };
  return (
    <span
      className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold border ${styles[status] || styles.confirmed}`}
    >
      {labels[status] || status}
    </span>
  );
}
