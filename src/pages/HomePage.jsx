import { useState, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Search, ArrowRight, Star, Shield, Users, CheckCircle,
  Heart, Brain, Eye, Stethoscope, Sparkles, Bone, Baby,
  Calendar, Award, Quote, SmilePlus, BrainCircuit, Ear, HeartPulse, Activity,
} from 'lucide-react';
import { specialties, testimonials, stats } from '../data/mockData';
import { getStoredDoctors } from '../utils/demoStorage';
import DoctorCard from '../components/ui/DoctorCard';
import { useLanguage } from '../context/LanguageContext';
import { getSpecialtyName, getSpecialtyDescription, getTestimonialName, getTestimonialText } from '../i18n/translations';

const iconMap = {
  Heart, Sparkles, Brain, Bone, Baby, Eye, Stethoscope,
  SmilePlus, BrainCircuit, Ear, HeartPulse, Activity,
};

export default function HomePage() {
  const { lang, t } = useLanguage();
  const [searchQuery, setSearchQuery] = useState('');
  const statLabels = ['home.stats.doctors', 'home.stats.specialties', 'home.stats.avgRating', 'home.stats.bookingDays'];
  const navigate = useNavigate();
  // Single source of truth: stored doctors (admin changes are visible here).
  const allDoctors = useMemo(() => getStoredDoctors(), []);
  const featuredDoctors = allDoctors.filter((d) => d.featured).slice(0, 4);
  const popularSpecialties = specialties;

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    navigate(searchQuery.trim() ? `/doctors?search=${encodeURIComponent(searchQuery.trim())}` : '/doctors');
  };

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative pt-24 pb-16 lg:pt-32 lg:pb-24 overflow-hidden">
        {/* Background */}
        <div className="absolute inset-0 bg-gradient-to-br from-primary-50 dark:from-slate-900 via-white dark:via-slate-950 to-accent-50 dark:to-slate-900" />
        <div className="absolute top-0 end-0 w-96 h-96 bg-primary-100 dark:bg-primary-900 rounded-full blur-3xl opacity-30 -translate-y-1/2 -translate-x-1/2" />
        <div className="absolute bottom-0 start-0 w-72 h-72 bg-accent-100 dark:bg-accent-900 rounded-full blur-3xl opacity-30 translate-y-1/2 translate-x-1/2" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div className="animate-fadeIn">
              <div className="inline-flex items-center gap-2 bg-primary-50 dark:bg-primary-950 border border-primary-100 dark:border-primary-800 rounded-full px-4 py-1.5 mb-6">
                <span className="w-2 h-2 bg-primary-500 rounded-full animate-pulse" />
                <span className="text-sm font-medium text-primary-700 dark:text-primary-300">{t('home.badge')}</span>
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-gray-900 dark:text-slate-100 leading-tight mb-6">
                {t('home.titleA')}{' '}
                <span className="gradient-text">{t('home.titleB')}</span>
              </h1>

              <p className="text-lg text-gray-600 dark:text-slate-300 leading-relaxed mb-8 max-w-lg">
                {t('home.subtitle')}
              </p>

              {/* Search Bar */}
              <form onSubmit={handleSearchSubmit} className="relative max-w-xl mb-8">
                <label htmlFor="home-search" className="sr-only">{t('home.searchLabel')}</label>
                <div className="flex items-center bg-white dark:bg-slate-900 rounded-2xl shadow-lg border border-gray-100 dark:border-slate-800 p-2">
                  <Search className="w-5 h-5 text-gray-400 dark:text-slate-500 ms-3" />
                  <input
                    id="home-search"
                    type="text"
                    placeholder={t('home.searchPlaceholder')}
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="flex-1 px-3 py-2.5 text-sm text-gray-900 dark:text-slate-100 placeholder-gray-400 dark:placeholder-slate-500 bg-transparent border-none outline-none"
                  />
                  <button
                    type="submit"
                    className="px-6 py-2.5 text-sm font-medium text-white bg-gradient-to-r from-primary-600 to-primary-500 rounded-xl hover:from-primary-700 hover:to-primary-600 transition-all shadow-md"
                  >
                    {t('home.searchBtn')}
                  </button>
                </div>
              </form>

              <div className="flex flex-wrap gap-3">
                <Link
                  to="/doctors"
                  className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-gradient-to-r from-primary-600 to-accent-600 rounded-xl hover:from-primary-700 hover:to-accent-700 transition-all shadow-lg hover:shadow-xl"
                >
                  {t('home.findDoctor')}
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  to="/about"
                  className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-gray-700 dark:text-slate-200 bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-700 rounded-xl hover:bg-gray-50 dark:hover:bg-slate-800 transition-colors shadow-sm"
                >
                  {t('home.learnMore')}
                </Link>
              </div>
            </div>

            {/* Hero Visual */}
            <div className="block animate-fadeIn mt-8 lg:mt-0" style={{ animationDelay: '0.2s' }}>
              <div className="relative">
                <div className="w-full h-64 lg:h-96 bg-gradient-to-br from-primary-100 dark:from-slate-800 to-accent-100 rounded-3xl flex items-center justify-center overflow-hidden">
                  <div className="relative">
                    <div className="w-48 h-48 bg-gradient-to-br from-primary-400 to-accent-400 rounded-full flex items-center justify-center shadow-2xl">
                      <Stethoscope className="w-24 h-24 text-white" strokeWidth={1.5} />
                    </div>
                    <div className="absolute -top-4 -end-8 bg-white dark:bg-slate-900 rounded-2xl shadow-lg p-3 animate-bounce" style={{ animationDuration: '3s' }}>
                      <div className="flex items-center gap-2">
                        <Calendar className="w-5 h-5 text-primary-500" />
                        <span className="text-xs font-medium text-gray-700 dark:text-slate-200">{t('home.bookNow')}</span>
                      </div>
                    </div>
                    <div className="absolute -bottom-6 -start-10 bg-white dark:bg-slate-900 rounded-2xl shadow-lg p-3 animate-bounce" style={{ animationDuration: '3.5s' }}>
                      <div className="flex items-center gap-2">
                        <Shield className="w-5 h-5 text-green-500" />
                        <span className="text-xs font-medium text-gray-700 dark:text-slate-200">{t('home.verified')}</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Floating stats card */}
                <div className="absolute -bottom-6 inset-x-6 bg-white dark:bg-slate-900 rounded-2xl shadow-xl p-4 flex items-center justify-around">
                  {[
                    { icon: Users, valueKey: 'home.floatDoctors', labelKey: 'home.floatDoctorsLabel' },
                    { icon: Star, valueKey: 'home.floatRating', labelKey: 'home.floatRatingLabel' },
                    { icon: Award, valueKey: 'home.floatSpecs', labelKey: 'home.floatSpecsLabel' },
                  ].map(({ icon: Icon, valueKey, labelKey }) => (
                    <div key={valueKey} className="text-center">
                      <Icon className="w-5 h-5 text-primary-500 mx-auto mb-1" />
                      <p className="text-lg font-bold text-gray-900 dark:text-slate-100">{t(valueKey)}</p>
                      <p className="text-xs text-gray-500 dark:text-slate-400">{t(labelKey)}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Popular Specialties */}
      <section className="py-16 lg:py-20 bg-white dark:bg-slate-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl lg:text-4xl font-bold text-gray-900 dark:text-slate-100 mb-3">
              {t('home.specTitle')} <span className="gradient-text">{t('home.specTitleHi')}</span>
            </h2>
            <p className="text-gray-600 dark:text-slate-300 max-w-2xl mx-auto">
              {t('home.specDesc')}
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 stagger-children">
            {popularSpecialties.map((spec) => {
              const Icon = iconMap[spec.icon] || Stethoscope;
              return (
                <Link
                  key={spec.id}
                  to={`/doctors?specialty=${spec.id}`}
                  className="group p-5 bg-white dark:bg-slate-900 rounded-2xl border border-gray-100 dark:border-slate-800 hover:border-primary-200 dark:hover:border-primary-800 hover:shadow-lg transition-all duration-300 text-center card-hover opacity-0 animate-fadeIn"
                >
                  <div
                    className="w-14 h-14 rounded-2xl mx-auto mb-3 flex items-center justify-center transition-transform group-hover:scale-110"
                    style={{ backgroundColor: `${spec.color}15` }}
                  >
                    <Icon className="w-7 h-7" style={{ color: spec.color }} />
                  </div>
                  <h3 className="font-semibold text-gray-900 dark:text-slate-100 text-sm mb-1">{getSpecialtyName(spec, lang)}</h3>
                  <p className="text-xs text-gray-500 dark:text-slate-400">{getSpecialtyDescription(spec, lang)}</p>
                </Link>
              );
            })}
          </div>

          <div className="text-center mt-8">
            <Link
              to="/doctors"
              className="inline-flex items-center gap-2 text-sm font-medium text-primary-600 dark:text-primary-400 hover:text-primary-700 dark:hover:text-primary-300 transition-colors"
            >
              {t('home.allSpecs')}
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* Featured Doctors */}
      <section className="py-16 lg:py-20 bg-gray-50 dark:bg-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl lg:text-4xl font-bold text-gray-900 dark:text-slate-100 mb-3">
              {t('home.featTitle')} <span className="gradient-text">{t('home.featTitleHi')}</span>
            </h2>
            <p className="text-gray-600 dark:text-slate-300 max-w-2xl mx-auto">
              {t('home.featDesc')}
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5 stagger-children">
            {featuredDoctors.map((doctor) => (
              <div key={doctor.id} className="opacity-0 animate-fadeIn">
                <DoctorCard doctor={doctor} />
              </div>
            ))}
          </div>

          <div className="text-center mt-10">
            <Link
              to="/doctors"
              className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-gradient-to-r from-primary-600 to-primary-500 rounded-xl hover:from-primary-700 hover:to-primary-600 transition-all shadow-md hover:shadow-lg"
            >
              {t('home.allDoctors')}
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-16 lg:py-20 bg-white dark:bg-slate-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl lg:text-4xl font-bold text-gray-900 dark:text-slate-100 mb-3">
              {t('home.howTitle')} <span className="gradient-text">{t('home.howTitleHi')}</span>
            </h2>
            <p className="text-gray-600 dark:text-slate-300 max-w-2xl mx-auto">
              {t('home.howDesc')}
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                step: t('home.step1Num'),
                icon: Search,
                title: t('home.step1Title'),
                description: t('home.step1Desc'),
              },
              {
                step: t('home.step2Num'),
                icon: Calendar,
                title: t('home.step2Title'),
                description: t('home.step2Desc'),
              },
              {
                step: t('home.step3Num'),
                icon: CheckCircle,
                title: t('home.step3Title'),
                description: t('home.step3Desc'),
              },
            ].map((item, index) => (
              <div key={index} className="relative text-center group">
                {index < 2 && (
                  <div className="hidden md:block absolute top-12 start-[60%] w-[80%] border-t-2 border-dashed border-primary-200 dark:border-primary-800" />
                )}
                <div className="relative inline-flex items-center justify-center w-24 h-24 rounded-3xl bg-gradient-to-br from-primary-50 dark:from-slate-900 to-accent-50 dark:to-slate-900 mb-5 group-hover:scale-110 transition-transform">
                  <item.icon className="w-10 h-10 text-primary-600 dark:text-primary-400" strokeWidth={1.5} />
                  <span className="absolute -top-2 -end-2 w-8 h-8 bg-gradient-to-br from-primary-500 to-accent-500 rounded-full flex items-center justify-center text-white text-xs font-bold shadow-lg">
                    {item.step}
                  </span>
                </div>
                <h3 className="text-xl font-semibold text-gray-900 dark:text-slate-100 mb-2">{item.title}</h3>
                <p className="text-sm text-gray-600 dark:text-slate-300 leading-relaxed max-w-xs mx-auto">{item.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="py-16 lg:py-20 bg-gradient-to-r from-primary-600 to-accent-600">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
            {stats.map((stat, index) => (
              <div key={index} className="text-center">
                <p className="text-3xl lg:text-4xl font-bold text-white mb-1">{stat.value}</p>
                <p className="text-sm text-primary-100 dark:text-primary-200">{t(statLabels[index])}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-16 lg:py-20 bg-gray-50 dark:bg-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl lg:text-4xl font-bold text-gray-900 dark:text-slate-100 mb-3">
              <span className="gradient-text">{t('home.testiTitle')}</span>
            </h2>
            <p className="text-gray-600 dark:text-slate-300 max-w-2xl mx-auto">
              {t('home.testiDesc')}
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {testimonials.slice(0, 6).map((item) => (
              <div
                key={item.id}
                className="bg-white dark:bg-slate-900 rounded-2xl p-6 border border-gray-100 dark:border-slate-800 shadow-sm hover:shadow-md transition-shadow"
              >
                <Quote className="w-8 h-8 text-primary-200 mb-3" />
                <p className="text-sm text-gray-600 dark:text-slate-300 leading-relaxed mb-4">"{getTestimonialText(item, lang)}"</p>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-semibold text-gray-900 dark:text-slate-100">{getTestimonialName(item, lang)}</p>
                    <p className="text-xs text-gray-500 dark:text-slate-400">{t('home.testiReviewer', { specialty: getSpecialtyName(item.specialty, lang) })}</p>
                  </div>
                  <div className="flex gap-0.5">
                    {Array.from({ length: item.rating }, (_, i) => (
                      <Star key={i} className="w-3.5 h-3.5 text-amber-400" fill="currentColor" />
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 lg:py-20 bg-white dark:bg-slate-900">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl lg:text-4xl font-bold text-gray-900 dark:text-slate-100 mb-4">
            {t('home.ctaTitle')}
          </h2>
          <p className="text-lg text-gray-600 dark:text-slate-300 mb-8 max-w-2xl mx-auto">
            {t('home.ctaDesc')}
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <Link
              to="/register"
              className="inline-flex items-center gap-2 px-8 py-3.5 text-sm font-semibold text-white bg-gradient-to-r from-primary-600 to-accent-600 rounded-xl hover:from-primary-700 hover:to-accent-700 transition-all shadow-lg hover:shadow-xl"
            >
              {t('home.ctaStart')}
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/doctors"
              className="inline-flex items-center gap-2 px-8 py-3.5 text-sm font-semibold text-gray-700 dark:text-slate-200 bg-gray-100 dark:bg-slate-800 rounded-xl hover:bg-gray-200 dark:hover:bg-slate-700 transition-colors"
            >
              {t('home.ctaBrowse')}
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
