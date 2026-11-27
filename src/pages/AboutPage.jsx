import { Link } from 'react-router-dom';
import {
  Heart, Shield, Users, Award, Target, Zap, Globe, Clock,
  CheckCircle2, ArrowRight, Stethoscope, CalendarCheck, Sparkles,
} from 'lucide-react';
import { stats } from '../data/mockData';

export default function AboutPage() {
  const coreValues = [
    {
      icon: Shield,
      title: 'Trust & Verification',
      description: 'Every specialist profile undergoes strict credential verification so patients can book with complete confidence.',
    },
    {
      icon: Users,
      title: 'Patient-First Care',
      description: 'Transparent fees, clear profiles, and instant slot visibility keep patients informed at every step.',
    },
    {
      icon: Zap,
      title: 'Seamless Booking',
      description: 'Real-time schedule conflict prevention eliminates double-bookings and long waiting room phone calls.',
    },
    {
      icon: Award,
      title: 'Clinical Excellence',
      description: 'We partner with top-rated board-certified physicians across 12+ medical specialties.',
    },
  ];

  const platformFeatures = [
    {
      icon: Stethoscope,
      title: 'Comprehensive Doctor Directory',
      description: 'Search and filter specialists by medical field, consultation fee, patient ratings, and availability.',
    },
    {
      icon: CalendarCheck,
      title: 'Instant Slot Reservation',
      description: 'Pick an available date and time slot directly from a doctor’s schedule with automated conflict protection.',
    },
    {
      icon: Clock,
      title: 'Role-Based Dashboards',
      description: 'Dedicated portals for patients, doctors, and clinic administrators to manage appointments smoothly.',
    },
    {
      icon: Shield,
      title: 'Privacy & Reliability',
      description: 'Built with clear patient-doctor communication channels and reliable appointment tracking.',
    },
    {
      icon: Globe,
      title: 'Multilingual Specialists',
      description: 'Filter and review language preferences on doctor profiles for comfortable, barrier-free consultations.',
    },
    {
      icon: Sparkles,
      title: 'Transparent Pricing',
      description: 'Upfront consultation fees and clinic locations displayed clearly before you confirm any appointment.',
    },
  ];

  const highlights = [
    'Board-certified physicians across 12 medical departments',
    'Upfront consultation pricing with zero hidden booking fees',
    'Flexible appointment management and free 24-hour cancellation',
    'Dedicated portals for patients, doctors, and clinic admins',
  ];

  return (
    <div className="min-h-screen bg-white pt-16 lg:pt-18">
      {/* Hero Section */}
      <section className="relative py-16 lg:py-24 overflow-hidden bg-gradient-to-br from-primary-50 via-white to-accent-50">
        <div className="absolute top-0 right-0 w-96 h-96 bg-primary-100 rounded-full blur-3xl opacity-30 -translate-y-1/2 translate-x-1/3" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mx-auto text-center animate-fadeIn">
            <div className="inline-flex items-center gap-2 bg-white border border-primary-100 rounded-full px-4 py-1.5 mb-6 shadow-sm">
              <Heart className="w-4 h-4 text-primary-600" fill="currentColor" />
              <span className="text-sm font-medium text-primary-700">About MediCare Platform</span>
            </div>
            <h1 className="text-4xl sm:text-5xl font-bold text-gray-900 leading-tight mb-6">
              Making Quality Healthcare{' '}
              <span className="gradient-text">Simple & Accessible</span>
            </h1>
            <p className="text-lg text-gray-600 leading-relaxed mb-8">
              MediCare connects patients with trusted specialists through an intuitive clinic appointment
              booking experience. Explore verified physician profiles, compare consultation fees, and
              reserve appointments online in seconds.
            </p>
            <div className="flex flex-wrap justify-center gap-3">
              <Link
                to="/doctors"
                className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-gradient-to-r from-primary-600 to-accent-600 rounded-xl hover:from-primary-700 hover:to-accent-700 transition-all shadow-md hover:shadow-lg"
              >
                Explore Doctors
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/contact"
                className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-gray-700 bg-white border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors shadow-sm"
              >
                Contact Our Team
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Banner */}
      <section className="py-12 bg-gradient-to-r from-primary-600 to-accent-600">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8 text-center">
            {stats.map((item) => (
              <div key={item.label}>
                <p className="text-3xl lg:text-4xl font-bold text-white mb-1">{item.value}</p>
                <p className="text-sm text-primary-100">{item.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Mission & Vision */}
      <section className="py-16 lg:py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-2 gap-8 items-stretch">
            <div className="bg-gradient-to-br from-primary-600 to-accent-600 rounded-3xl p-8 lg:p-10 text-white shadow-xl flex flex-col justify-between">
              <div>
                <div className="w-12 h-12 rounded-2xl bg-white/15 flex items-center justify-center mb-6">
                  <Target className="w-6 h-6 text-white" />
                </div>
                <h2 className="text-2xl lg:text-3xl font-bold mb-4">Our Mission</h2>
                <p className="text-primary-50 leading-relaxed mb-6">
                  To simplify how patients discover trusted medical specialists and manage their clinic
                  visits. By uniting transparent doctor profiles, smart scheduling, and self-service
                  dashboards, we help patients spend less time coordinating care and more time focusing on recovery.
                </p>
              </div>
              <ul className="space-y-2.5 pt-4 border-t border-white/20">
                {highlights.slice(0, 2).map((point) => (
                  <li key={point} className="flex items-start gap-2.5 text-sm text-white/95">
                    <CheckCircle2 className="w-4 h-4 text-accent-200 shrink-0 mt-0.5" />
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
                <h2 className="text-2xl lg:text-3xl font-bold mb-4">Our Vision</h2>
                <p className="text-gray-300 leading-relaxed mb-6">
                  A connected healthcare ecosystem where clinics operate with zero scheduling friction and
                  patients can confidently choose the right doctor based on verified qualifications, real
                  reviews, and live slot availability from any device.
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
      <section className="py-16 lg:py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-3">
              Our Core <span className="gradient-text">Values</span>
            </h2>
            <p className="text-gray-600 max-w-2xl mx-auto">
              Every feature in MediCare is designed around clarity, clinical integrity, and patient comfort.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {coreValues.map((value) => (
              <div
                key={value.title}
                className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm hover:shadow-lg transition-all card-hover text-center"
              >
                <div className="w-14 h-14 rounded-2xl bg-primary-50 flex items-center justify-center mx-auto mb-4">
                  <value.icon className="w-7 h-7 text-primary-600" />
                </div>
                <h3 className="font-semibold text-gray-900 mb-2">{value.title}</h3>
                <p className="text-sm text-gray-600 leading-relaxed">{value.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Platform Features */}
      <section className="py-16 lg:py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-3">
              Why Patients & Clinics Choose <span className="gradient-text">MediCare</span>
            </h2>
            <p className="text-gray-600 max-w-2xl mx-auto">
              Purpose-built tools for effortless discovery, booking, and clinic workflow coordination.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {platformFeatures.map((feature) => (
              <div
                key={feature.title}
                className="p-6 rounded-2xl border border-gray-100 bg-white shadow-sm hover:border-primary-200 hover:shadow-md transition-all"
              >
                <div className="w-11 h-11 rounded-xl bg-primary-50 flex items-center justify-center mb-4">
                  <feature.icon className="w-5 h-5 text-primary-600" />
                </div>
                <h3 className="font-semibold text-gray-900 mb-2">{feature.title}</h3>
                <p className="text-sm text-gray-600 leading-relaxed">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 lg:py-20 bg-gradient-to-br from-primary-50 via-white to-accent-50 border-t border-gray-100">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl font-bold text-gray-900 mb-4">Ready to Book Your Next Visit?</h2>
          <p className="text-gray-600 mb-8 max-w-2xl mx-auto">
            Create a free patient account in seconds or browse our directory of top-rated specialists right now.
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <Link
              to="/doctors"
              className="inline-flex items-center gap-2 px-7 py-3.5 text-sm font-semibold text-white bg-gradient-to-r from-primary-600 to-accent-600 rounded-xl hover:from-primary-700 hover:to-accent-700 transition-all shadow-lg"
            >
              Browse Doctors
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/register"
              className="px-7 py-3.5 text-sm font-semibold text-gray-700 bg-white border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors shadow-sm"
            >
              Create Free Account
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
