import { useState } from 'react';
import { Map, Satellite, ExternalLink, MapPin } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useSettings } from '../context/SettingsContext';

export default function LocationMapCard({ heightClass = 'h-72 sm:h-80' }) {
  const [viewMode, setViewMode] = useState('normal'); // 'normal' | 'satellite'
  const { lang } = useLanguage();
  const { settings } = useSettings();

  const query = encodeURIComponent(settings.address || 'Pollachi, Tamil Nadu');
  const mapTypeParam = viewMode === 'satellite' ? 'k' : 'm';
  const embedSrc = `https://maps.google.com/maps?q=${query}&t=${mapTypeParam}&z=13&ie=UTF8&iwloc=&output=embed`;
  const externalUrl = `https://www.google.com/maps/search/?api=1&query=${query}`;

  return (
    <div className="card-surface overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-wood-100 bg-white px-5 py-3.5">
        <div className="flex items-center gap-2 text-xs font-bold text-forest-950">
          <MapPin className="h-4 w-4 text-forest-700" />
          <span>{lang === 'ta' ? 'தயாரிப்பு இட வரைபடம்' : 'Workshop Location Map'}</span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-full border border-wood-200 bg-cream-50 p-0.5">
            <button
              type="button"
              onClick={() => setViewMode('normal')}
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                viewMode === 'normal'
                  ? 'bg-forest-800 text-cream-50 shadow-xs'
                  : 'text-forest-900 hover:text-forest-700'
              }`}
            >
              <Map className="h-3.5 w-3.5" />
              {lang === 'ta' ? 'சாதாரண காட்சி' : 'Normal View'}
            </button>
            <button
              type="button"
              onClick={() => setViewMode('satellite')}
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                viewMode === 'satellite'
                  ? 'bg-forest-800 text-cream-50 shadow-xs'
                  : 'text-forest-900 hover:text-forest-700'
              }`}
            >
              <Satellite className="h-3.5 w-3.5" />
              {lang === 'ta' ? 'செயற்கைக்கோள்' : 'Satellite View'}
            </button>
          </div>

          <a
            href={externalUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 rounded-full border border-wood-200 bg-white px-3 py-1.5 text-xs font-semibold text-forest-900 hover:bg-forest-50"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            {lang === 'ta' ? 'Maps' : 'Open'}
          </a>
        </div>
      </div>

      <iframe
        key={viewMode}
        title="ARUVAPETTI Workshop Location"
        src={embedSrc}
        className={`w-full border-0 ${heightClass}`}
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
      />
    </div>
  );
}
