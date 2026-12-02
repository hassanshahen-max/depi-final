import { Link } from 'react-router-dom';
import { Star, MapPin, Clock, DollarSign } from 'lucide-react';
import DoctorAvatar from './DoctorAvatar';
import { formatPrice } from '../../utils/helpers';

export default function DoctorCard({ doctor }) {
  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-xl transition-all duration-300 overflow-hidden card-hover group">
      <div className="p-5 sm:p-6">
        <div className="flex items-start gap-4">
          <DoctorAvatar name={doctor.name} gender={doctor.gender} size="lg" />
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h3 className="font-semibold text-gray-900 group-hover:text-primary-700 transition-colors">
                  {doctor.name}
                </h3>
                <p className="text-sm text-primary-600 font-medium">{doctor.specialtyName}</p>
              </div>
              <div className="flex items-center gap-1 bg-amber-50 px-2 py-1 rounded-lg shrink-0">
                <Star className="w-3.5 h-3.5 text-amber-500" fill="currentColor" />
                <span className="text-sm font-semibold text-amber-700">{doctor.rating}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-2">
          <div className="flex items-center gap-1.5 text-gray-500">
            <Clock className="w-3.5 h-3.5" />
            <span className="text-xs">{doctor.experience} سنة خبرة</span>
          </div>
          <div className="flex items-center gap-1.5 text-gray-500">
            <DollarSign className="w-3.5 h-3.5" />
            <span className="text-xs">{formatPrice(doctor.price)} / زيارة</span>
          </div>
          <div className="flex items-center gap-1.5 text-gray-500 col-span-2">
            <MapPin className="w-3.5 h-3.5 shrink-0" />
            <span className="text-xs truncate">{doctor.clinic?.name || 'عيادة MediCare'}</span>
          </div>
        </div>

        <div className="mt-4 flex items-center gap-2">
          <span className="text-xs text-gray-400">{doctor.reviewCount} تقييم</span>
          <span className="text-gray-200">•</span>
          <span className="text-xs text-green-600 font-medium">
            {Object.keys(doctor.availability || {}).length} يوم متاح
          </span>
        </div>
      </div>

      <div className="px-5 sm:px-6 pb-5 sm:pb-6 flex gap-2">
        <Link
          to={`/doctors/${doctor.id}`}
          className="flex-1 text-center py-2.5 px-4 text-sm font-medium text-primary-700 bg-primary-50 hover:bg-primary-100 rounded-xl transition-colors"
        >
          عرض الملف
        </Link>
        <Link
          to={`/doctors/${doctor.id}#booking`}
          className="flex-1 text-center py-2.5 px-4 text-sm font-medium text-white bg-gradient-to-r from-primary-600 to-primary-500 hover:from-primary-700 hover:to-primary-600 rounded-xl transition-all shadow-sm hover:shadow-md"
        >
          احجز الآن
        </Link>
      </div>
    </div>
  );
}
