import { Link } from 'react-router-dom';
import {
  Heart, Shield, Users, Award, Target, Zap, Globe, Clock,
  CheckCircle2, ArrowRight, Stethoscope, CalendarCheck, Sparkles,
} from 'lucide-react';
import { stats } from '../data/mockData';
import { useLanguage } from '../context/LanguageContext';

export default function AboutPage() {
  const { t } = useLanguage();
  const statLabels = ['home.stats.doctors', 'home.stats.specialties', 'home.stats.avgRating', 'home.stats.bookingDays'];
  const coreValues = [
    {
      icon: Shield,
      title: t('about.value1Title'),
      description: t('about.value1Desc'),
    },
    {
      icon: Users,
      title: t('about.value2Title'),
      description: t('about.value2Desc'),
    },
    {
      icon: Zap,
      title: t('about.value3Title'),
      description: t('about.value3Desc'),
    },
    {
      icon: Award,
      title: t('about.value4Title'),
      description: t('about.value4Desc'),
    },
  ];

  const platformFeatures = [
    {
      icon: Stethoscope,
      title: t('about.feat1Title'),
      description: t('about.feat1Desc'),
    },
    {
      icon: CalendarCheck,
      title: t('about.feat2Title'),
      description: t('about.feat2Desc'),
    },
    {
      icon: Clock,
      title: t('about.feat3Title'),
      description: t('about.feat3Desc'),
    },
    {
      icon: Shield,
      title: t('about.feat4Title'),
      description: t('about.feat4Desc'),
    },
    {
      icon: Globe,
      title: t('about.feat5Title'),
      description: t('about.feat5Desc'),
    },
    {
      icon: Sparkles,
      title: t('about.feat6Title'),
      description: t('about.feat6Desc'),
    },
  ];

  const highlights = [
    t('about.highlight.0'),
    t('about.highlight.1'),
    t('about.highlight.2'),
    t('about.highlight.3'),
  ];

  return (
    <div className="min-h-screen bg-white dark:bg-slate-950 pt-16 lg:pt-18">
      {/* Hero Section */}
      <section className="relative py-16 lg:py-24 overflow-hidden bg-gradient-to-br from-primary-50 dark:from-slate-900 via-white dark:via-slate-950 to-accent-50 dark:to-slate-900">
        <div className="absolute top-0 end-0 w-96 h-96 bg-primary-100 dark:bg-primary-900 rounded-full blur-3xl opacity-30 -translate-y-1/2 -translate-x-1/3" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mx-auto text-center animate-fadeIn">
            <div className="inline-flex items-center gap-2 bg-white dark:bg-slate-900 border border-primary-100 dark:border-primary-800 rounded-full px-4 py-1.5 mb-6 shadow-sm">
              <Heart className="w-4 h-4 text-primary-600 dark:text-primary-400" fill="currentColor" />
              <span className="text-sm font-medium text-primary-700 dark:text-primary-300">{t('about.badge')}</span>
            </div>
            <h1 className="text-4xl sm:text-5xl font-bold text-gray-900 dark:text-slate-100 leading-tight mb-6">
              {t('about.titleA')}{' '}
              <span className="gradient-text">{t('about.titleB')}</span>
            </h1>
            <p className="text-lg text-gray-600 dark:text-slate-300 leading-relaxed mb-8">
              {t('about.subtitle')}
            </p>
            <div className="flex flex-wrap justify-center gap-3">
              <Link
                to="/doctors"
                className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-gradient-to-r from-primary-600 to-accent-600 rounded-xl hover:from-primary-700 hover:to-accent-700 transition-all shadow-md hover:shadow-lg"
              >
                {t('about.browseDoctors')}
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/contact"
                className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-gray-700 dark:text-slate-200 bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-700 rounded-xl hover:bg-gray-50 dark:hover:bg-slate-800 transition-colors shadow-sm"
              >
                {t('about.contactTeam')}
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Banner */}
      <section className="py-12 bg-gradient-to-r from-primary-600 to-accent-600">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8 text-center">
            {stats.map((item, index) => (
              <div key={statLabels[index]}>
                <p className="text-3xl lg:text-4xl font-bold text-white mb-1">{item.value}</p>
                <p className="text-sm text-primary-100 dark:text-primary-200">{t(statLabels[index])}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Mission & Vision */}
      <section className="py-16 lg:py-20 bg-white dark:bg-slate-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-2 gap-8 items-stretch">
            <div className="bg-gradient-to-br from-primary-600 to-accent-600 rounded-3xl p-8 lg:p-10 text-white shadow-xl flex flex-col justify-between">
              <div>
                <div className="w-12 h-12 rounded-2xl bg-white/15 dark:bg-slate-900/15 flex items-center justify-center mb-6">
                  <Target className="w-6 h-6 text-white" />
                </div>
                <h2 className="text-2xl lg:text-3xl font-bold mb-4">{t('about.mission')}</h2>
                <p className="text-primary-50 leading-relaxed mb-6">
                  {t('about.missionDesc')}
                </p>
              </div>
              <ul className="space-y-2.5 pt-4 border-t border-white/20">
                {highlights.slice(0, 2).map((point) => (
                  <li key={point} className="flex items-start gap-2.5 text-sm text-white/95">
                    <CheckCircle2 className="w-4 h-4 text-accent-200 dark:text-accent-300 shrink-0 mt-0.5" />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="bg-gray-900 rounded-3xl p-8 lg:p-10 text-white shadow-xl flex flex-col justify-between">
              <div>
                <div className="w-12 h-12 rounded-2xl bg-primary-500/20 flex items-center justify-center mb-6">
                  <Globe className="w-6 h-6 text-primary-400" />
                </div>
                <h2 className="text-2xl lg:text-3xl font-bold mb-4">{t('about.vision')}</h2>
                <p className="text-gray-300 leading-relaxed mb-6">
                  {t('about.visionDesc')}
                </p>
              </div>
              <ul className="space-y-2.5 pt-4 border-t border-gray-800">
                {highlights.slice(2).map((point) => (
                  <li key={point} className="flex items-start gap-2.5 text-sm text-gray-300">
                    <CheckCircle2 className="w-4 h-4 text-primary-400 shrink-0 mt-0.5" />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Core Values */}
      <section className="py-16 lg:py-20 bg-gray-50 dark:bg-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl lg:text-4xl font-bold text-gray-900 dark:text-slate-100 mb-3">
              <span className="gradient-text">{t('about.valuesTitle')}</span>
            </h2>
            <p className="text-gray-600 dark:text-slate-300 max-w-2xl mx-auto">
              {t('about.valuesDesc')}
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {coreValues.map((value) => (
              <div
                key={value.title}
                className="bg-white dark:bg-slate-900 rounded-2xl p-6 border border-gray-100 dark:border-slate-800 shadow-sm hover:shadow-lg transition-all card-hover text-center"
              >
                <div className="w-14 h-14 rounded-2xl bg-primary-50 dark:bg-primary-950 flex items-center justify-center mx-auto mb-4">
                  <value.icon className="w-7 h-7 text-primary-600 dark:text-primary-400" />
                </div>
                <h3 className="font-semibold text-gray-900 dark:text-slate-100 mb-2">{value.title}</h3>
                <p className="text-sm text-gray-600 dark:text-slate-300 leading-relaxed">{value.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Platform Features */}
      <section className="py-16 lg:py-20 bg-white dark:bg-slate-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl lg:text-4xl font-bold text-gray-900 dark:text-slate-100 mb-3">
              {t('about.whyTitle')} <span className="gradient-text">{t('about.whyTitleHi')}</span>
            </h2>
            <p className="text-gray-600 dark:text-slate-300 max-w-2xl mx-auto">
              {t('about.whyDesc')}
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {platformFeatures.map((feature) => (
              <div
                key={feature.title}
                className="p-6 rounded-2xl border border-gray-100 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm hover:border-primary-200 dark:hover:border-primary-800 hover:shadow-md transition-all"
              >
                <div className="w-11 h-11 rounded-xl bg-primary-50 dark:bg-primary-950 flex items-center justify-center mb-4">
                  <feature.icon className="w-5 h-5 text-primary-600 dark:text-primary-400" />
                </div>
                <h3 className="font-semibold text-gray-900 dark:text-slate-100 mb-2">{feature.title}</h3>
                <p className="text-sm text-gray-600 dark:text-slate-300 leading-relaxed">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 lg:py-20 bg-gradient-to-br from-primary-50 dark:from-slate-900 via-white dark:via-slate-950 to-accent-50 dark:to-slate-900 border-t border-gray-100 dark:border-slate-800">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl font-bold text-gray-900 dark:text-slate-100 mb-4">{t('about.ctaTitle')}</h2>
          <p className="text-gray-600 dark:text-slate-300 mb-8 max-w-2xl mx-auto">
            {t('about.ctaDesc')}
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <Link
              to="/doctors"
              className="inline-flex items-center gap-2 px-7 py-3.5 text-sm font-semibold text-white bg-gradient-to-r from-primary-600 to-accent-600 rounded-xl hover:from-primary-700 hover:to-accent-700 transition-all shadow-lg"
            >
              {t('about.browseDoctors')}
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/register"
              className="px-7 py-3.5 text-sm font-semibold text-gray-700 dark:text-slate-200 bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-700 rounded-xl hover:bg-gray-50 dark:hover:bg-slate-800 transition-colors shadow-sm"
            >
              {t('about.ctaCreate')}
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
