import { useSettings } from '../context/SettingsContext';
import { useLanguage } from '../context/LanguageContext';
import { resolveImageUrl } from '../services/api';

export default function BrandLogo({ light = false, compact = false }) {
  const { settings } = useSettings();
  const { lang, t } = useLanguage();

  const title = lang === 'ta' ? settings.tamilBusinessName || 'அருவாப்பெட்டி' : settings.businessName || 'ARUVAPETTI';
  const tagline = lang === 'ta' ? settings.tamilTagline || t.brandTagline : settings.tagline || t.brandTagline;

  return (
    <div className="inline-flex items-center gap-3 select-none">
      {settings.logoUrl ? (
        <img
          src={resolveImageUrl(settings.logoUrl)}
          alt={title}
          className="h-10 w-10 rounded-xl object-cover border border-gold-300/40"
        />
      ) : (
        <div
          className={`flex h-9 w-9 sm:h-10 sm:w-10 shrink-0 items-center justify-center rounded-xl border transition-colors ${
            light
              ? 'border-gold-300/30 bg-forest-800 text-gold-300'
              : 'border-forest-800/15 bg-forest-800 text-gold-300 shadow-soft'
          }`}
        >
          {/* Traditional Aruvapetti & Curved Craft Emblem */}
          <svg viewBox="0 0 36 36" fill="none" className="h-5 w-5 sm:h-6 sm:w-6">
            <rect
              x="7"
              y="10"
              width="22"
              height="18"
              rx="4"
              stroke="currentColor"
              strokeWidth="2"
            />
            <path
              d="M12 10V7.5C12 6.67 12.67 6 13.5 6H22.5C23.33 6 24 6.67 24 7.5V10"
              stroke="#FAF7F0"
              strokeWidth="1.8"
            />
            <path
              d="M12 19C14.5 15.5 21.5 15.5 24 19"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            />
            <circle cx="18" cy="22.5" r="1.6" fill="#FAF7F0" />
          </svg>
        </div>
      )}

      {!compact && (
        <div className="min-w-0 leading-tight">
          <span
            className={`block truncate font-display text-base sm:text-lg font-bold tracking-tight ${
              light ? 'text-cream-50' : 'text-forest-900'
            }`}
          >
            {title}
          </span>
          <span
            className={`hidden sm:block whitespace-nowrap text-[10px] font-medium tracking-wide ${
              light ? 'text-gold-300/90' : 'text-wood-600'
            }`}
          >
            {tagline}
          </span>
        </div>
      )}
    </div>
  );
}
