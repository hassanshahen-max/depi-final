import { Link } from 'react-router-dom';
import { Star, MapPin, Clock, DollarSign } from 'lucide-react';
import DoctorAvatar from './DoctorAvatar';
import { formatPrice } from '../../utils/helpers';
import { useLanguage } from '../../context/LanguageContext';
import { getDoctorName, getSpecialtyName } from '../../i18n/translations';

export default function DoctorCard({ doctor }) {
  const { lang, t } = useLanguage();
  const displayName = getDoctorName(doctor, lang);
  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl border border-gray-100 dark:border-slate-800 shadow-sm hover:shadow-xl transition-all duration-300 overflow-hidden card-hover group">
      <div className="p-5 sm:p-6">
        <div className="flex items-start gap-4">
          <DoctorAvatar name={displayName} gender={doctor.gender} size="lg" />
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h3 className="font-semibold text-gray-900 dark:text-slate-100 group-hover:text-primary-700 dark:group-hover:text-primary-300 transition-colors">
                  {displayName}
                </h3>
                <p className="text-sm text-primary-600 dark:text-primary-400 font-medium">{getSpecialtyName(doctor.specialty, lang)}</p>
              </div>
              <div className="flex items-center gap-1 bg-amber-50 dark:bg-amber-950 px-2 py-1 rounded-lg shrink-0">
                <Star className="w-3.5 h-3.5 text-amber-500 dark:text-amber-400" fill="currentColor" />
                <span className="text-sm font-semibold text-amber-700 dark:text-amber-300">{doctor.rating}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-2">
          <div className="flex items-center gap-1.5 text-gray-500 dark:text-slate-400">
            <Clock className="w-3.5 h-3.5" />
            <span className="text-xs">{t('card.experience', { n: doctor.experience })}</span>
          </div>
          <div className="flex items-center gap-1.5 text-gray-500 dark:text-slate-400">
            <DollarSign className="w-3.5 h-3.5" />
            <span className="text-xs">{formatPrice(doctor.price)} {t('common.perVisit')}</span>
          </div>
          <div className="flex items-center gap-1.5 text-gray-500 dark:text-slate-400 col-span-2">
            <MapPin className="w-3.5 h-3.5 shrink-0" />
            <span className="text-xs truncate">{doctor.clinic?.name || 'عيادة MediCare'}</span>
          </div>
        </div>

        <div className="mt-4 flex items-center gap-2">
          <span className="text-xs text-gray-400 dark:text-slate-500">{t('card.reviews', { n: doctor.reviewCount })}</span>
          <span className="text-gray-200">•</span>
          <span className="text-xs text-green-600 dark:text-green-400 font-medium">
            {t('card.daysAvailable', { n: Object.keys(doctor.availability || {}).length })}
          </span>
        </div>
      </div>

      <div className="px-5 sm:px-6 pb-5 sm:pb-6 flex gap-2">
        <Link
          to={`/doctors/${doctor.id}`}
          className="flex-1 text-center py-2.5 px-4 text-sm font-medium text-primary-700 dark:text-primary-300 bg-primary-50 dark:bg-primary-950 hover:bg-primary-100 dark:hover:bg-primary-900 rounded-xl transition-colors"
        >
          {t('card.viewProfile')}
        </Link>
        <Link
          to={`/doctors/${doctor.id}#booking`}
          className="flex-1 text-center py-2.5 px-4 text-sm font-medium text-white bg-gradient-to-r from-primary-600 to-primary-500 hover:from-primary-700 hover:to-primary-600 rounded-xl transition-all shadow-sm hover:shadow-md"
        >
          {t('card.bookNow')}
        </Link>
      </div>
    </div>
  );
}
