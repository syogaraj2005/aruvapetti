import { Link } from 'react-router-dom';
import { Phone, Mail, MapPin, MessageCircle, ShieldCheck } from 'lucide-react';
import BrandLogo from './BrandLogo';
import { useSettings } from '../context/SettingsContext';
import { useLanguage } from '../context/LanguageContext';
import { getGeneralWhatsAppUrl } from '../services/whatsapp';

export default function Footer() {
  const { settings } = useSettings();
  const { lang, t } = useLanguage();

  const address = lang === 'ta' ? settings.tamilAddress : settings.address;

  return (
    <footer className="border-t border-forest-800/10 bg-forest-950 text-cream-200">
      <div className="container-brand py-14">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* Brand */}
          <div className="space-y-4">
            <BrandLogo light />
            <p className="text-sm leading-relaxed text-cream-200/75">
              {lang === 'ta'
                ? 'அருவாப்பெட்டி, பாளைக்கத்தி, அருவாள் கத்தி மற்றும் பெல்ட்கள் — தமிழ்நாட்டின் பாரம்பரிய தயாரிப்பு.'
                : 'Traditional Tamil Nadu manufacturer of Aruvapetti, Palakathi, Aruval Kathi, and Belts for farmers, workers, retail, and wholesale buyers.'}
            </p>
            <a
              href={getGeneralWhatsAppUrl(settings.whatsappNumber)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full bg-forest-800 px-4 py-2 text-xs font-semibold text-gold-300 transition hover:bg-forest-700"
            >
              <MessageCircle className="h-4 w-4" />
              WhatsApp
            </a>
          </div>

          {/* Navigation */}
          <div>
            <h4 className="font-display text-base font-semibold text-cream-50">
              {lang === 'ta' ? 'வழிசெலுத்தல்' : 'Quick Links'}
            </h4>
            <ul className="mt-4 space-y-2.5 text-sm text-cream-200/75">
              <li>
                <Link to="/about" className="hover:text-gold-300">
                  {t.footer.about}
                </Link>
              </li>
              <li>
                <Link to="/products" className="hover:text-gold-300">
                  {t.footer.products}
                </Link>
              </li>
              <li>
                <Link to="/manufacturing" className="hover:text-gold-300">
                  {t.nav.manufacturing}
                </Link>
              </li>
              <li>
                <Link to="/wholesale" className="hover:text-gold-300">
                  {t.footer.wholesale}
                </Link>
              </li>
              <li>
                <Link to="/track-order" className="hover:text-gold-300">
                  {t.footer.trackOrder}
                </Link>
              </li>
            </ul>
          </div>

          {/* Four Categories Only */}
          <div>
            <h4 className="font-display text-base font-semibold text-cream-50">
              {t.footer.products}
            </h4>
            <ul className="mt-4 space-y-2.5 text-sm text-cream-200/75">
              <li>
                <Link to="/products?category=aruvapetti" className="hover:text-gold-300">
                  Aruvapetti (அருவாப்பெட்டி)
                </Link>
              </li>
              <li>
                <Link to="/products?category=palakathi" className="hover:text-gold-300">
                  Palakathi (பாளைக்கத்தி)
                </Link>
              </li>
              <li>
                <Link to="/products?category=aruval-kathi" className="hover:text-gold-300">
                  Aruval Kathi (அருவாள் கத்தி)
                </Link>
              </li>
              <li>
                <Link to="/products?category=belts" className="hover:text-gold-300">
                  Belts (பெல்ட்கள்)
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact & Social */}
          <div>
            <h4 className="font-display text-base font-semibold text-cream-50">
              {t.footer.contact}
            </h4>
            <ul className="mt-4 space-y-3 text-sm text-cream-200/75">
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-gold-400" />
                <span>{address}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 shrink-0 text-gold-400" />
                <a href={`tel:${settings.phone}`} className="hover:text-gold-300">
                  {settings.phone}
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 shrink-0 text-gold-400" />
                <a href={`mailto:${settings.email}`} className="hover:text-gold-300">
                  {settings.email}
                </a>
              </li>
            </ul>

            <div className="mt-4 flex gap-3 text-xs">
              {settings.socialLinks?.facebook && (
                <a
                  href={settings.socialLinks.facebook}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-full border border-forest-700 px-3 py-1 hover:border-gold-400 hover:text-gold-300"
                >
                  Facebook
                </a>
              )}
              {settings.socialLinks?.instagram && (
                <a
                  href={settings.socialLinks.instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-full border border-forest-700 px-3 py-1 hover:border-gold-400 hover:text-gold-300"
                >
                  Instagram
                </a>
              )}
              {settings.socialLinks?.youtube && (
                <a
                  href={settings.socialLinks.youtube}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-full border border-forest-700 px-3 py-1 hover:border-gold-400 hover:text-gold-300"
                >
                  YouTube
                </a>
              )}
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-forest-800 pt-7 text-xs text-cream-200/65 sm:flex-row">
          <p>
            © {new Date().getFullYear()} {settings.businessName}. Tamil Nadu, India.
          </p>
          <div className="flex flex-wrap items-center gap-5">
            <Link to="/privacy-policy" className="hover:text-gold-300">
              {t.footer.privacy}
            </Link>
            <Link to="/terms" className="hover:text-gold-300">
              {t.footer.terms}
            </Link>
            <Link
              to="/admin/login"
              className="inline-flex items-center gap-1 text-cream-200/80 hover:text-gold-300"
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              {t.footer.adminPortal}
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
