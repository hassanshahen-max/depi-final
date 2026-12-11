import { Link } from 'react-router-dom';
import { Heart, Phone, Mail, MapPin } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';

export default function Footer() {
  const { t } = useLanguage();
  return (
    <footer className="bg-gray-900 text-gray-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Main Footer */}
        <div className="py-12 lg:py-16 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Brand */}
          <div className="lg:col-span-1">
            <Link to="/" className="flex items-center gap-2 mb-4">
              <div className="w-9 h-9 bg-gradient-to-br from-primary-500 to-accent-500 rounded-xl flex items-center justify-center">
                <Heart className="w-5 h-5 text-white" fill="white" />
              </div>
              <span className="text-xl font-bold text-white">Medi<span className="text-primary-400">Care</span></span>
            </Link>
            <p className="text-sm text-gray-400 leading-relaxed mb-6">
              {t('footer.tagline')}
            </p>
            <div className="flex gap-3">
              {[
                {
                  label: t('footer.social.facebook'),
                  href: 'https://www.facebook.com',
                  path: 'M13.5 21v-7.5H16l.5-3h-3V8.6c0-.9.3-1.6 1.7-1.6H16V4.3c-.4-.1-1.4-.2-2.6-.2-2.6 0-4.4 1.6-4.4 4.5v2H6v3h3V21h4.5Z',
                },
                {
                  label: t('footer.social.twitter'),
                  href: 'https://www.x.com',
                  path: 'M22 5.9c-.7.3-1.4.5-2.1.6.8-.5 1.3-1.2 1.6-2.1-.7.4-1.5.7-2.4.9a3.7 3.7 0 0 0-6.4 2.5c0 .3 0 .6.1.8a10.5 10.5 0 0 1-7.6-3.9 3.7 3.7 0 0 0 1.1 4.9c-.6 0-1.2-.2-1.7-.5v.1c0 1.8 1.3 3.3 3 3.6-.3.1-.6.1-1 .1-.2 0-.5 0-.7-.1.5 1.5 1.9 2.6 3.5 2.6A7.5 7.5 0 0 1 4 17.1a10.5 10.5 0 0 0 16.2-8.9v-.5c.7-.5 1.3-1.1 1.8-1.8Z',
                },
                {
                  label: t('footer.social.instagram'),
                  href: 'https://www.instagram.com',
                  path: 'M7 2h10a5 5 0 0 1 5 5v10a5 5 0 0 1-5 5H7a5 5 0 0 1-5-5V7a5 5 0 0 1 5-5Zm0 2a3 3 0 0 0-3 3v10a3 3 0 0 0 3 3h10a3 3 0 0 0 3-3V7a3 3 0 0 0-3-3H7Zm5 3a5 5 0 1 1 0 10 5 5 0 0 1 0-10Zm0 2a3 3 0 1 0 0 6 3 3 0 0 0 0-6Zm5.5-3a1.2 1.2 0 1 1 0 2.4 1.2 1.2 0 0 1 0-2.4Z',
                },
                {
                  label: t('footer.social.linkedin'),
                  href: 'https://www.linkedin.com',
                  path: 'M5.2 3a2.2 2.2 0 1 1 0 4.4 2.2 2.2 0 0 1 0-4.4ZM3.3 9h3.8v12H3.3V9Zm6.2 0h3.6v1.6h.1A4 4 0 0 1 16.8 8c3.9 0 4.6 2.5 4.6 5.8V21h-3.8v-6.4c0-1.5 0-3.4-2.1-3.4s-2.4 1.6-2.4 3.3V21H9.5V9Z',
                },
              ].map(({ label, path, href }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={label}
                  className="w-9 h-9 rounded-lg bg-gray-800 hover:bg-primary-600 flex items-center justify-center transition-colors"
                >
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 24 24"
                    className="w-4 h-4"
                    fill="currentColor"
                  >
                    <path d={path} />
                  </svg>
                </a>
              ))}
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-white font-semibold mb-4">{t('footer.quickLinks')}</h3>
            <ul className="space-y-2.5">
              {[
                { to: '/', label: t('nav.home') },
                { to: '/doctors', label: t('footer.findDoctor') },
                { to: '/about', label: t('nav.about') },
                { to: '/contact', label: t('nav.contact') },
              ].map((link) => (
                <li key={link.to}>
                  <Link to={link.to} className="text-sm text-gray-400 hover:text-primary-400 transition-colors">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Specialties */}
          <div>
            <h3 className="text-white font-semibold mb-4">{t('footer.specialties')}</h3>
            <ul className="space-y-2.5">
              {[
                { id: 'cardiology', name: t('footer.spec.cardiology') },
                { id: 'neurology', name: t('footer.spec.neurology') },
                { id: 'dermatology', name: t('footer.spec.dermatology') },
                { id: 'pediatrics', name: t('footer.spec.pediatrics') },
                { id: 'orthopedics', name: t('footer.spec.orthopedics') },
                { id: 'ophthalmology', name: t('footer.spec.ophthalmology') },
              ].map((spec) => (
                <li key={spec.id}>
                  <Link to={`/doctors?specialty=${spec.id}`} className="text-sm text-gray-400 hover:text-primary-400 transition-colors">
                    {spec.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact Info */}
          <div>
            <h3 className="text-white font-semibold mb-4">{t('footer.contactInfo')}</h3>
            <ul className="space-y-3">
              <li className="flex items-start gap-3">
                <MapPin className="w-4 h-4 mt-0.5 text-primary-400 shrink-0" />
                <span className="text-sm text-gray-400">{t('footer.address')}</span>
              </li>
              <li className="flex items-center gap-3">
                <Phone className="w-4 h-4 text-primary-400 shrink-0" />
                <span className="text-sm text-gray-400">+1 (555) 123-4567</span>
              </li>
              <li className="flex items-center gap-3">
                <Mail className="w-4 h-4 text-primary-400 shrink-0" />
                <span className="text-sm text-gray-400">contact@medicare.com</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="border-t border-gray-800 py-6 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-sm text-gray-500">&copy; {new Date().getFullYear()} MediCare. {t('footer.rights')}</p>
          <div className="flex gap-6">
            <Link to="/contact" className="text-sm text-gray-500 hover:text-gray-300 transition-colors">{t('footer.faq')}</Link>
            <Link to="/about" className="text-sm text-gray-500 hover:text-gray-300 transition-colors">{t('footer.about')}</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
