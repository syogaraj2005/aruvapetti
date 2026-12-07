import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import workshopImg from '../assets/workshop.jpg';
import aruvapettiImg from '../assets/aruvapetti.jpg';
import palakathiImg from '../assets/palakathi.jpg';
import aruvalKathiImg from '../assets/aruval-kathi.jpg';
import beltsImg from '../assets/belts.jpg';

export default function ManufacturingPage() {
  const { lang, t } = useLanguage();

  const photos = [
    { src: workshopImg, title: lang === 'ta' ? 'பாரம்பரிய தயாரிப்புக் கூடம்' : 'Traditional Workshop' },
    { src: aruvapettiImg, title: 'Aruvapetti (அருவாப்பெட்டி)' },
    { src: palakathiImg, title: 'Palakathi (பாளைக்கத்தி)' },
    { src: aruvalKathiImg, title: 'Aruval Kathi (அருவாள் கத்தி)' },
    { src: beltsImg, title: 'Belts (பெல்ட்கள்)' },
  ];

  return (
    <div className="bg-cream-100 py-14">
      <div className="container-brand space-y-12">
        <div className="max-w-2xl">
          <span className="text-xs font-bold uppercase tracking-[0.2em] text-wood-600">
            {t.sections.mfgEyebrow}
          </span>
          <h1 className="mt-2 font-display text-3xl font-bold text-forest-950 sm:text-4xl">
            {t.sections.mfgTitle}
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-wood-700 sm:text-base">
            {lang === 'ta'
              ? 'எங்கள் தயாரிப்புக் கூடத்தின் நேரடிப் புகைப்படங்கள் மற்றும் நான்கு முக்கிய தயாரிப்புகளின் காட்சித் தொகுப்பு.'
              : 'A visual look at our traditional manufacturing unit and our four core agricultural products crafted directly for working customers.'}
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {photos.map((photo, idx) => (
            <div
              key={photo.title}
              className={`card-surface overflow-hidden p-2.5 ${idx === 0 ? 'md:col-span-2 lg:col-span-2' : ''}`}
            >
              <img
                src={photo.src}
                alt={photo.title}
                className="h-72 w-full rounded-xl object-cover"
              />
              <p className="px-3 py-3 font-display text-base font-bold text-forest-950">
                {photo.title}
              </p>
            </div>
          ))}
        </div>

        <div className="text-center">
          <Link to="/products" className="btn-primary">
            {t.hero.exploreBtn}
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}
