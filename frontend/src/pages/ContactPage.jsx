import { Link } from 'react-router-dom';
import { Phone, Mail, MapPin, MessageCircle, Boxes } from 'lucide-react';
import { useSettings } from '../context/SettingsContext';
import { useLanguage } from '../context/LanguageContext';
import { getGeneralWhatsAppUrl } from '../services/whatsapp';
import LocationMapCard from '../components/LocationMapCard';

export default function ContactPage() {
  const { settings } = useSettings();
  const { lang, t } = useLanguage();

  return (
    <div className="bg-cream-100 py-12">
      <div className="container-brand">
        <div className="max-w-2xl">
          <span className="text-xs font-bold uppercase tracking-[0.2em] text-wood-600">
            {t.nav.contact}
          </span>
          <h1 className="mt-2 font-display text-3xl font-bold text-forest-950 sm:text-4xl">
            {t.sections.contactTitle}
          </h1>
        </div>

        <div className="mt-10 grid items-start gap-8 lg:grid-cols-12">
          <div className="card-surface p-6 sm:p-8 space-y-5 lg:col-span-5">
            <div className="flex items-start gap-3">
              <Phone className="mt-0.5 h-5 w-5 text-forest-800" />
              <div>
                <p className="text-xs font-bold uppercase text-wood-500">
                  {lang === 'ta' ? 'தொலைபேசி' : 'Phone'}
                </p>
                <a
                  href={`tel:${settings.phone}`}
                  className="text-sm font-semibold text-forest-950 hover:text-forest-700"
                >
                  {settings.phone}
                </a>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Mail className="mt-0.5 h-5 w-5 text-forest-800" />
              <div>
                <p className="text-xs font-bold uppercase text-wood-500">
                  {lang === 'ta' ? 'மின்னஞ்சல்' : 'Email'}
                </p>
                <a
                  href={`mailto:${settings.email}`}
                  className="text-sm font-semibold text-forest-950 hover:text-forest-700"
                >
                  {settings.email}
                </a>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-forest-800" />
              <div>
                <p className="text-xs font-bold uppercase text-wood-500">
                  {lang === 'ta' ? 'முகவரி' : 'Business Address'}
                </p>
                <p className="text-sm font-medium text-forest-950">
                  {lang === 'ta' ? settings.tamilAddress : settings.address}
                </p>
              </div>
            </div>

            <div className="space-y-3 pt-2">
              <a
                href={getGeneralWhatsAppUrl(settings.whatsappNumber)}
                target="_blank"
                rel="noopener noreferrer"
                className="flex w-full items-center justify-center gap-2 rounded-full bg-emerald-600 px-5 py-3 text-sm font-semibold text-white hover:bg-emerald-700"
              >
                <MessageCircle className="h-4 w-4" />
                {t.hero.whatsappBtn}
              </a>

              <Link to="/wholesale" className="btn-gold w-full py-3 text-sm">
                <Boxes className="h-4 w-4" />
                {t.nav.wholesale}
              </Link>
            </div>
          </div>

          <div className="lg:col-span-7">
            <LocationMapCard heightClass="h-80 sm:h-[420px]" />
          </div>
        </div>
      </div>
    </div>
  );
}
