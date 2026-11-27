import { useState, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal, X, Star, ChevronDown } from 'lucide-react';
import { doctors, specialties } from '../data/mockData';
import DoctorCard from '../components/ui/DoctorCard';
import EmptyState from '../components/ui/EmptyState';

export default function DoctorsPage() {
  const [searchParams] = useSearchParams();
  const initialSearch = searchParams.get('search') || '';
  const initialSpecialty = searchParams.get('specialty') || '';

  const [search, setSearch] = useState(initialSearch);
  const [specialty, setSpecialty] = useState(initialSpecialty);
  const [maxPrice, setMaxPrice] = useState('');
  const [minRating, setMinRating] = useState('');
  const [sortBy, setSortBy] = useState('rating');
  const [showFilters, setShowFilters] = useState(false);

  const filteredDoctors = useMemo(() => {
    let result = [...doctors];

    // Search
    if (search) {
      const q = search.toLowerCase();
      result = result.filter(
        (d) =>
          d.name.toLowerCase().includes(q) ||
          d.specialtyName.toLowerCase().includes(q)
      );
    }

    // Specialty filter
    if (specialty) {
      result = result.filter((d) => d.specialty === specialty);
    }

    // Price filter
    if (maxPrice) {
      result = result.filter((d) => d.price <= Number(maxPrice));
    }

    // Rating filter
    if (minRating) {
      result = result.filter((d) => d.rating >= Number(minRating));
    }

    // Sort
    switch (sortBy) {
      case 'rating':
        result.sort((a, b) => b.rating - a.rating);
        break;
      case 'price-low':
        result.sort((a, b) => a.price - b.price);
        break;
      case 'price-high':
        result.sort((a, b) => b.price - a.price);
        break;
      case 'experience':
        result.sort((a, b) => b.experience - a.experience);
        break;
      case 'name':
        result.sort((a, b) => a.name.localeCompare(b.name));
        break;
      default:
        break;
    }

    return result;
  }, [search, specialty, maxPrice, minRating, sortBy]);

  const clearFilters = () => {
    setSearch('');
    setSpecialty('');
    setMaxPrice('');
    setMinRating('');
    setSortBy('rating');
  };

  const hasActiveFilters = search || specialty || maxPrice || minRating;

  return (
    <div className="min-h-screen bg-gray-50 pt-20 lg:pt-24 pb-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-2">
            اعثر على <span className="gradient-text">طبيبك</span>
          </h1>
          <p className="text-gray-600">
            تصفح دليلنا الذي يضم أكثر من {doctors.length} من الأطباء المؤهلين.
          </p>
        </div>

        {/* Search & Filter Bar */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4 mb-6">
          <div className="flex flex-col md:flex-row gap-3">
            {/* Search */}
            <div className="relative flex-1">
              <Search className="absolute start-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                placeholder="ابحث باسم الطبيب أو التخصص..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full ps-10 pe-4 py-2.5 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all"
              />
            </div>

            {/* Specialty Select */}
            <div className="relative">
              <select
                value={specialty}
                onChange={(e) => setSpecialty(e.target.value)}
                className="appearance-none w-full md:w-48 ps-4 pe-10 py-2.5 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent cursor-pointer"
              >
                <option value="">جميع التخصصات</option>
                {specialties.map((s) => (
                  <option key={s.id} value={s.id}>{s.name}</option>
                ))}
              </select>
              <ChevronDown className="absolute end-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
            </div>

            {/* Sort */}
            <div className="relative">
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="appearance-none w-full md:w-44 ps-4 pe-10 py-2.5 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent cursor-pointer"
              >
                <option value="rating">الأعلى تقييمًا</option>
                <option value="price-low">السعر: من الأقل إلى الأعلى</option>
                <option value="price-high">السعر: من الأعلى إلى الأقل</option>
                <option value="experience">الأكثر خبرة</option>
                <option value="name">الاسم (أ-ي)</option>
              </select>
              <ChevronDown className="absolute end-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
            </div>

            {/* More Filters Toggle */}
            <button
              onClick={() => setShowFilters(!showFilters)}
              className={`flex items-center gap-2 px-4 py-2.5 text-sm font-medium rounded-xl transition-colors ${
                showFilters
                  ? 'bg-primary-50 text-primary-700 border border-primary-200'
                  : 'bg-gray-50 text-gray-700 border border-gray-200 hover:bg-gray-100'
              }`}
            >
              <SlidersHorizontal className="w-4 h-4" />
              عوامل التصفية
            </button>
          </div>

          {/* Expanded Filters */}
          {showFilters && (
            <div className="mt-4 pt-4 border-t border-gray-100 flex flex-wrap gap-4 animate-slideDown">
              <div>
                <label className="block text-xs font-medium text-gray-500 mb-1.5">أعلى سعر (دولار)</label>
                <input
                  type="number"
                  placeholder="مثال: ١٥٠"
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(e.target.value)}
                  className="w-32 px-3 py-2 text-sm bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-500 mb-1.5">أقل تقييم</label>
                <div className="flex gap-1">
                  {[4.0, 4.5, 4.7, 4.9].map((r) => (
                    <button
                      key={r}
                      onClick={() => setMinRating(minRating === String(r) ? '' : String(r))}
                      className={`flex items-center gap-1 px-3 py-2 text-sm rounded-lg border transition-colors ${
                        minRating === String(r)
                          ? 'bg-amber-50 border-amber-200 text-amber-700'
                          : 'bg-gray-50 border-gray-200 text-gray-600 hover:bg-gray-100'
                      }`}
                    >
                      <Star className="w-3 h-3" fill="currentColor" />
                      {r}+
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Active Filters Tags */}
        {hasActiveFilters && (
          <div className="flex flex-wrap items-center gap-2 mb-6">
            <span className="text-sm text-gray-500">عوامل التصفية النشطة:</span>
            {search && (
              <span className="inline-flex items-center gap-1 px-3 py-1 bg-primary-50 text-primary-700 text-xs font-medium rounded-full">
                البحث: {search}
                <button onClick={() => setSearch('')}><X className="w-3 h-3" /></button>
              </span>
            )}
            {specialty && (
              <span className="inline-flex items-center gap-1 px-3 py-1 bg-primary-50 text-primary-700 text-xs font-medium rounded-full">
                {specialties.find((s) => s.id === specialty)?.name}
                <button onClick={() => setSpecialty('')}><X className="w-3 h-3" /></button>
              </span>
            )}
            {maxPrice && (
              <span className="inline-flex items-center gap-1 px-3 py-1 bg-primary-50 text-primary-700 text-xs font-medium rounded-full">
                الحد الأقصى: {maxPrice} دولار
                <button onClick={() => setMaxPrice('')}><X className="w-3 h-3" /></button>
              </span>
            )}
            {minRating && (
              <span className="inline-flex items-center gap-1 px-3 py-1 bg-primary-50 text-primary-700 text-xs font-medium rounded-full">
                التقييم: {minRating} فأعلى
                <button onClick={() => setMinRating('')}><X className="w-3 h-3" /></button>
              </span>
            )}
            <button
              onClick={clearFilters}
              className="text-xs text-red-500 hover:text-red-700 font-medium transition-colors"
            >
              مسح الكل
            </button>
          </div>
        )}

        {/* Results Count */}
        <p className="text-sm text-gray-500 mb-4">
          عرض {filteredDoctors.length} من أصل {doctors.length} طبيبًا
        </p>

        {/* Doctor Grid */}
        {filteredDoctors.length > 0 ? (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5 stagger-children">
            {filteredDoctors.map((doctor) => (
              <div key={doctor.id} className="opacity-0 animate-fadeIn">
                <DoctorCard doctor={doctor} />
              </div>
            ))}
          </div>
        ) : (
          <EmptyState
            title="لم يتم العثور على أطباء"
            description="جرّب تعديل كلمات البحث أو مسح عوامل التصفية لعرض نتائج أخرى."
            action={
              <button
                onClick={clearFilters}
                className="px-4 py-2 text-sm font-medium text-white bg-primary-600 rounded-xl hover:bg-primary-700 transition-colors"
              >
                مسح عوامل التصفية
              </button>
            }
          />
        )}
      </div>
    </div>
  );
}
