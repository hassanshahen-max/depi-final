import { useState, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal, X, Star, ChevronDown } from 'lucide-react';
import { specialties } from '../data/mockData';
import { getStoredDoctors } from '../utils/demoStorage';
import DoctorCard from '../components/ui/DoctorCard';
import EmptyState from '../components/ui/EmptyState';
import { useLanguage } from '../context/LanguageContext';
import { getSpecialtyName } from '../i18n/translations';

export default function DoctorsPage() {
  const { lang, t } = useLanguage();
  const [searchParams, setSearchParams] = useSearchParams();
  // Two-way URL sync: the URL is the single source of truth for the
  // search/specialty filters. Home links, Back/Forward and sharing drive
  // the filters from the URL, and changing a filter here writes back to
  // the URL (see setParam below), so the two can never drift apart and
  // no sync effect — and no update loop — is needed. Typing in the search
  // box replaces the current history entry (one keystroke must not create
  // one entry per letter); changing the specialty or clearing a filter
  // pushes a new entry, so Back/Forward step through filters. Pressing
  // Enter in the search box just submits the form — the query is already
  // in the URL from typing, and the list filters live as you type.
  const search = searchParams.get('search') || '';
  const specialty = searchParams.get('specialty') || '';
  // Single source of truth: stored doctors (admin changes are visible here).
  const [doctors] = useState(() => getStoredDoctors());

  const setParam = (key, value, { replace = false } = {}) => {
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        if (value) next.set(key, value);
        else next.delete(key);
        return next;
      },
      { replace }
    );
  };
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
          (d.nameEn || '').toLowerCase().includes(q) ||
          d.specialtyName.toLowerCase().includes(q) ||
          (d.specialtyNameEn || '').toLowerCase().includes(q)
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
        result.sort((a, b) =>
          (lang === 'en' ? a.nameEn || a.name : a.name).localeCompare(
            lang === 'en' ? b.nameEn || b.name : b.name,
            lang === 'en' ? 'en' : 'ar'
          )
        );
        break;
      default:
        break;
    }

    return result;
  }, [search, specialty, maxPrice, minRating, sortBy, doctors, lang]);

  const clearFilters = () => {
    // One history entry for clearing both URL filters, not one per filter.
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      next.delete('search');
      next.delete('specialty');
      return next;
    });
    setMaxPrice('');
    setMinRating('');
    setSortBy('rating');
  };

  const hasActiveFilters = search || specialty || maxPrice || minRating;

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-slate-950 pt-20 lg:pt-24 pb-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl lg:text-4xl font-bold text-gray-900 dark:text-slate-100 mb-2">
            {t('doctors.titleA')} <span className="gradient-text">{t('doctors.titleB')}</span>
          </h1>
          <p className="text-gray-600 dark:text-slate-300">
            {t('doctors.subtitle', { count: doctors.length })}
          </p>
        </div>

        {/* Search & Filter Bar */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-gray-100 dark:border-slate-800 p-4 mb-6">
          <div className="flex flex-col md:flex-row gap-3">
            {/* Search */}
            <form
              className="relative flex-1"
              onSubmit={(e) => e.preventDefault()}
            >
              <label htmlFor="doctors-search" className="sr-only">{t('doctors.searchLabel')}</label>
              <Search className="absolute start-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 dark:text-slate-500" />
              <input
                id="doctors-search"
                type="text"
                placeholder={t('doctors.searchPlaceholder')}
                value={search}
                onChange={(e) => setParam('search', e.target.value, { replace: true })}
                className="w-full ps-10 pe-4 py-2.5 text-sm bg-gray-50 dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all"
              />
            </form>

            {/* Specialty Select */}
            <div className="relative">
              <select
                aria-label={t('doctors.filterSpecialty')}
                value={specialty}
                onChange={(e) => setParam('specialty', e.target.value)}
                className="appearance-none w-full md:w-48 ps-4 pe-10 py-2.5 text-sm bg-gray-50 dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent cursor-pointer"
              >
                <option value="">{t('doctors.allSpecialties')}</option>
                {specialties.map((s) => (
                  <option key={s.id} value={s.id}>{getSpecialtyName(s, lang)}</option>
                ))}
              </select>
              <ChevronDown className="absolute end-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 dark:text-slate-500 pointer-events-none" />
            </div>

            {/* Sort */}
            <div className="relative">
              <select
                aria-label={t('doctors.sortLabel')}
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="appearance-none w-full md:w-44 ps-4 pe-10 py-2.5 text-sm bg-gray-50 dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent cursor-pointer"
              >
                <option value="rating">{t('doctors.sort.rating')}</option>
                <option value="price-low">{t('doctors.sort.priceLow')}</option>
                <option value="price-high">{t('doctors.sort.priceHigh')}</option>
                <option value="experience">{t('doctors.sort.experience')}</option>
                <option value="name">{t('doctors.sort.name')}</option>
              </select>
              <ChevronDown className="absolute end-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 dark:text-slate-500 pointer-events-none" />
            </div>

            {/* More Filters Toggle */}
            <button
              onClick={() => setShowFilters(!showFilters)}
              className={`flex items-center gap-2 px-4 py-2.5 text-sm font-medium rounded-xl transition-colors ${
                showFilters
                  ? 'bg-primary-50 dark:bg-primary-950 text-primary-700 dark:text-primary-300 border border-primary-200 dark:border-primary-800'
                  : 'bg-gray-50 dark:bg-slate-800 text-gray-700 dark:text-slate-200 border border-gray-200 dark:border-slate-700 hover:bg-gray-100 dark:hover:bg-slate-800'
              }`}
            >
              <SlidersHorizontal className="w-4 h-4" />
              {t('doctors.filters')}
            </button>
          </div>

          {/* Expanded Filters */}
          {showFilters && (
            <div className="mt-4 pt-4 border-t border-gray-100 dark:border-slate-800 flex flex-wrap gap-4 animate-slideDown">
              <div>
                <label className="block text-xs font-medium text-gray-500 dark:text-slate-400 mb-1.5">{t('doctors.maxPrice')}</label>
                <input
                  type="number"
                  aria-label={t('doctors.maxPriceAria')}
                  placeholder={t('doctors.maxPricePlaceholder')}
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(e.target.value)}
                  className="w-32 px-3 py-2 text-sm bg-gray-50 dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-500 dark:text-slate-400 mb-1.5">{t('doctors.minRating')}</label>
                <div className="flex gap-1">
                  {[4.0, 4.5, 4.7, 4.9].map((r) => (
                    <button
                      key={r}
                      onClick={() => setMinRating(minRating === String(r) ? '' : String(r))}
                      className={`flex items-center gap-1 px-3 py-2 text-sm rounded-lg border transition-colors ${
                        minRating === String(r)
                          ? 'bg-amber-50 dark:bg-amber-950 border-amber-200 dark:border-amber-800 text-amber-700 dark:text-amber-300'
                          : 'bg-gray-50 dark:bg-slate-800 border-gray-200 dark:border-slate-700 text-gray-600 dark:text-slate-300 hover:bg-gray-100 dark:hover:bg-slate-800'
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
            <span className="text-sm text-gray-500 dark:text-slate-400">{t('doctors.activeFilters')}</span>
            {search && (
              <span className="inline-flex items-center gap-1 px-3 py-1 bg-primary-50 dark:bg-primary-950 text-primary-700 dark:text-primary-300 text-xs font-medium rounded-full">
                {t('doctors.searchTag', { q: search })}
                <button type="button" aria-label={t('doctors.clearSearch')} onClick={() => setParam('search', '')}><X className="w-3 h-3" /></button>
              </span>
            )}
            {specialty && (
              <span className="inline-flex items-center gap-1 px-3 py-1 bg-primary-50 dark:bg-primary-950 text-primary-700 dark:text-primary-300 text-xs font-medium rounded-full">
                {getSpecialtyName(specialties.find((s) => s.id === specialty), lang)}
                <button type="button" aria-label={t('doctors.clearSpecialty')} onClick={() => setParam('specialty', '')}><X className="w-3 h-3" /></button>
              </span>
            )}
            {maxPrice && (
              <span className="inline-flex items-center gap-1 px-3 py-1 bg-primary-50 dark:bg-primary-950 text-primary-700 dark:text-primary-300 text-xs font-medium rounded-full">
                {t('doctors.maxTag', { v: maxPrice })}
                <button type="button" aria-label={t('doctors.clearMax')} onClick={() => setMaxPrice('')}><X className="w-3 h-3" /></button>
              </span>
            )}
            {minRating && (
              <span className="inline-flex items-center gap-1 px-3 py-1 bg-primary-50 dark:bg-primary-950 text-primary-700 dark:text-primary-300 text-xs font-medium rounded-full">
                {t('doctors.ratingTag', { v: minRating })}
                <button type="button" aria-label={t('doctors.clearRating')} onClick={() => setMinRating('')}><X className="w-3 h-3" /></button>
              </span>
            )}
            <button
              onClick={clearFilters}
              className="text-xs text-red-500 dark:text-red-400 hover:text-red-700 dark:hover:text-red-300 font-medium transition-colors"
            >
              {t('doctors.clearAll')}
            </button>
          </div>
        )}

        {/* Results Count */}
        <p className="text-sm text-gray-500 dark:text-slate-400 mb-4">
          {t('doctors.count', { shown: filteredDoctors.length, total: doctors.length })}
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
            title={t('doctors.emptyTitle')}
            description={t('doctors.emptyDesc')}
            action={
              <button
                onClick={clearFilters}
                className="px-4 py-2 text-sm font-medium text-white bg-primary-600 rounded-xl hover:bg-primary-700 transition-colors"
              >
                {t('doctors.clearFilters')}
              </button>
            }
          />
        )}
      </div>
    </div>
  );
}
