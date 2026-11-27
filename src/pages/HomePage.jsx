import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Search, ArrowRight, Star, Shield, Clock, Users, CheckCircle,
  Heart, Brain, Eye, Stethoscope, Sparkles, Bone, Baby,
  Calendar, Award, TrendingUp, Quote,
} from 'lucide-react';
import { doctors, specialties, testimonials, stats } from '../data/mockData';
import DoctorCard from '../components/ui/DoctorCard';

const iconMap = {
  Heart, Sparkles, Brain, Bone, Baby, Eye, Stethoscope,
  SmilePlus: Sparkles, BrainCircuit: Brain, Ear: Stethoscope,
  HeartPulse: Heart, Activity: TrendingUp,
};

export default function HomePage() {
  const [searchQuery, setSearchQuery] = useState('');
  const featuredDoctors = doctors.filter((d) => d.featured).slice(0, 4);
  const popularSpecialties = specialties.slice(0, 8);

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative pt-24 pb-16 lg:pt-32 lg:pb-24 overflow-hidden">
        {/* Background */}
        <div className="absolute inset-0 bg-gradient-to-br from-primary-50 via-white to-accent-50" />
        <div className="absolute top-0 right-0 w-96 h-96 bg-primary-100 rounded-full blur-3xl opacity-30 -translate-y-1/2 translate-x-1/2" />
        <div className="absolute bottom-0 left-0 w-72 h-72 bg-accent-100 rounded-full blur-3xl opacity-30 translate-y-1/2 -translate-x-1/2" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div className="animate-fadeIn">
              <div className="inline-flex items-center gap-2 bg-primary-50 border border-primary-100 rounded-full px-4 py-1.5 mb-6">
                <span className="w-2 h-2 bg-primary-500 rounded-full animate-pulse" />
                <span className="text-sm font-medium text-primary-700">Trusted by 15,000+ patients</span>
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-gray-900 leading-tight mb-6">
                Your Health,{' '}
                <span className="gradient-text">Our Priority</span>
              </h1>

              <p className="text-lg text-gray-600 leading-relaxed mb-8 max-w-lg">
                Find top-rated doctors, book appointments instantly, and manage your healthcare journey with ease. Quality medical care is just a click away.
              </p>

              {/* Search Bar */}
              <div className="relative max-w-xl mb-8">
                <div className="flex items-center bg-white rounded-2xl shadow-lg border border-gray-100 p-2">
                  <Search className="w-5 h-5 text-gray-400 ml-3" />
                  <input
                    type="text"
                    placeholder="Search doctors, specialties..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="flex-1 px-3 py-2.5 text-sm text-gray-900 placeholder-gray-400 bg-transparent border-none outline-none"
                  />
                  <Link
                    to={searchQuery ? `/doctors?search=${encodeURIComponent(searchQuery)}` : '/doctors'}
                    className="px-6 py-2.5 text-sm font-medium text-white bg-gradient-to-r from-primary-600 to-primary-500 rounded-xl hover:from-primary-700 hover:to-primary-600 transition-all shadow-md"
                  >
                    Search
                  </Link>
                </div>
              </div>

              <div className="flex flex-wrap gap-3">
                <Link
                  to="/doctors"
                  className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-gradient-to-r from-primary-600 to-accent-600 rounded-xl hover:from-primary-700 hover:to-accent-700 transition-all shadow-lg hover:shadow-xl"
                >
                  Find a Doctor
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  to="/about"
                  className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-gray-700 bg-white border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors shadow-sm"
                >
                  Learn More
                </Link>
              </div>
            </div>

            {/* Hero Visual */}
            <div className="hidden lg:block animate-fadeIn" style={{ animationDelay: '0.2s' }}>
              <div className="relative">
                <div className="w-full h-96 bg-gradient-to-br from-primary-100 to-accent-100 rounded-3xl flex items-center justify-center overflow-hidden">
                  <div className="relative">
                    <div className="w-48 h-48 bg-gradient-to-br from-primary-400 to-accent-400 rounded-full flex items-center justify-center shadow-2xl">
                      <Stethoscope className="w-24 h-24 text-white" strokeWidth={1.5} />
                    </div>
                    <div className="absolute -top-4 -right-8 bg-white rounded-2xl shadow-lg p-3 animate-bounce" style={{ animationDuration: '3s' }}>
                      <div className="flex items-center gap-2">
                        <Calendar className="w-5 h-5 text-primary-500" />
                        <span className="text-xs font-medium text-gray-700">Book Instantly</span>
                      </div>
                    </div>
                    <div className="absolute -bottom-6 -left-10 bg-white rounded-2xl shadow-lg p-3 animate-bounce" style={{ animationDuration: '3.5s' }}>
                      <div className="flex items-center gap-2">
                        <Shield className="w-5 h-5 text-green-500" />
                        <span className="text-xs font-medium text-gray-700">Verified Doctors</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Floating stats card */}
                <div className="absolute -bottom-6 left-6 right-6 bg-white rounded-2xl shadow-xl p-4 flex items-center justify-around">
                  {[
                    { icon: Users, value: '200+', label: 'Doctors' },
                    { icon: Star, value: '4.8', label: 'Rating' },
                    { icon: Award, value: '15k+', label: 'Patients' },
                  ].map(({ icon: Icon, value, label }) => (
                    <div key={label} className="text-center">
                      <Icon className="w-5 h-5 text-primary-500 mx-auto mb-1" />
                      <p className="text-lg font-bold text-gray-900">{value}</p>
                      <p className="text-xs text-gray-500">{label}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Popular Specialties */}
      <section className="py-16 lg:py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-3">
              Explore Our <span className="gradient-text">Specialties</span>
            </h2>
            <p className="text-gray-600 max-w-2xl mx-auto">
              Browse through our wide range of medical specialties and find the right doctor for your needs.
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 stagger-children">
            {popularSpecialties.map((spec) => {
              const Icon = iconMap[spec.icon] || Stethoscope;
              return (
                <Link
                  key={spec.id}
                  to={`/doctors?specialty=${spec.id}`}
                  className="group p-5 bg-white rounded-2xl border border-gray-100 hover:border-primary-200 hover:shadow-lg transition-all duration-300 text-center card-hover opacity-0 animate-fadeIn"
                >
                  <div
                    className="w-14 h-14 rounded-2xl mx-auto mb-3 flex items-center justify-center transition-transform group-hover:scale-110"
                    style={{ backgroundColor: `${spec.color}15` }}
                  >
                    <Icon className="w-7 h-7" style={{ color: spec.color }} />
                  </div>
                  <h3 className="font-semibold text-gray-900 text-sm mb-1">{spec.name}</h3>
                  <p className="text-xs text-gray-500">{spec.description}</p>
                </Link>
              );
            })}
          </div>

          <div className="text-center mt-8">
            <Link
              to="/doctors"
              className="inline-flex items-center gap-2 text-sm font-medium text-primary-600 hover:text-primary-700 transition-colors"
            >
              View All Specialties
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* Featured Doctors */}
      <section className="py-16 lg:py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-3">
              Meet Our <span className="gradient-text">Top Doctors</span>
            </h2>
            <p className="text-gray-600 max-w-2xl mx-auto">
              Highly qualified and experienced doctors ready to provide you with the best medical care.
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
              View All Doctors
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-16 lg:py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-3">
              How It <span className="gradient-text">Works</span>
            </h2>
            <p className="text-gray-600 max-w-2xl mx-auto">
              Book your appointment in three simple steps. Quick, easy, and hassle-free.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                step: '01',
                icon: Search,
                title: 'Find a Doctor',
                description: 'Search by specialty, name, or location. Use filters to find the perfect doctor for your needs.',
              },
              {
                step: '02',
                icon: Calendar,
                title: 'Book Appointment',
                description: 'Choose your preferred date and time. View available slots and book instantly online.',
              },
              {
                step: '03',
                icon: CheckCircle,
                title: 'Get Consultation',
                description: 'Visit the doctor at the scheduled time. Get quality healthcare from verified professionals.',
              },
            ].map((item, index) => (
              <div key={index} className="relative text-center group">
                {index < 2 && (
                  <div className="hidden md:block absolute top-12 left-[60%] w-[80%] border-t-2 border-dashed border-primary-200" />
                )}
                <div className="relative inline-flex items-center justify-center w-24 h-24 rounded-3xl bg-gradient-to-br from-primary-50 to-accent-50 mb-5 group-hover:scale-110 transition-transform">
                  <item.icon className="w-10 h-10 text-primary-600" strokeWidth={1.5} />
                  <span className="absolute -top-2 -right-2 w-8 h-8 bg-gradient-to-br from-primary-500 to-accent-500 rounded-full flex items-center justify-center text-white text-xs font-bold shadow-lg">
                    {item.step}
                  </span>
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">{item.title}</h3>
                <p className="text-sm text-gray-600 leading-relaxed max-w-xs mx-auto">{item.description}</p>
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
                <p className="text-sm text-primary-100">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-16 lg:py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-3">
              What Our <span className="gradient-text">Patients Say</span>
            </h2>
            <p className="text-gray-600 max-w-2xl mx-auto">
              Real experiences from our valued patients who trust MediCare for their healthcare needs.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {testimonials.slice(0, 6).map((item) => (
              <div
                key={item.id}
                className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm hover:shadow-md transition-shadow"
              >
                <Quote className="w-8 h-8 text-primary-200 mb-3" />
                <p className="text-sm text-gray-600 leading-relaxed mb-4">"{item.text}"</p>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-semibold text-gray-900">{item.name}</p>
                    <p className="text-xs text-gray-500">{item.specialty} Patient</p>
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
      <section className="py-16 lg:py-20 bg-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-4">
            Ready to Take Control of Your Health?
          </h2>
          <p className="text-lg text-gray-600 mb-8 max-w-2xl mx-auto">
            Join thousands of patients who trust MediCare. Book your first appointment today.
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <Link
              to="/register"
              className="inline-flex items-center gap-2 px-8 py-3.5 text-sm font-semibold text-white bg-gradient-to-r from-primary-600 to-accent-600 rounded-xl hover:from-primary-700 hover:to-accent-700 transition-all shadow-lg hover:shadow-xl"
            >
              Get Started Free
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/doctors"
              className="inline-flex items-center gap-2 px-8 py-3.5 text-sm font-semibold text-gray-700 bg-gray-100 rounded-xl hover:bg-gray-200 transition-colors"
            >
              Browse Doctors
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
