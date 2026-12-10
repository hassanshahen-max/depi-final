const styles = {
  confirmed: 'bg-amber-50 text-amber-700 border-amber-200',
  accepted: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  cancelled: 'bg-red-50 text-red-700 border-red-200',
};

const labels = {
  confirmed: 'بانتظار قبول الطبيب',
  accepted: 'مقبول',
  cancelled: 'ملغى',
};

export default function StatusBadge({ status }) {
  return (
    <span
      className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold border ${styles[status] || styles.confirmed}`}
    >
      {labels[status] || status}
    </span>
  );
}
