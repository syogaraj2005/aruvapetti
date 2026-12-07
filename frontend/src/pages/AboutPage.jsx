import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import workshopImg from '../assets/workshop.jpg';

export default function AboutPage() {
  const { lang, t } = useLanguage();

  return (
    <div className="bg-cream-100 py-14">
      <div className="container-brand space-y-16">
        <div className="grid items-center gap-10 lg:grid-cols-12">
          <div className="space-y-5 lg:col-span-6">
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-wood-600">
              {t.nav.about}
            </span>
            <h1 className="font-display text-4xl font-bold text-forest-950 sm:text-5xl">
              {lang === 'ta'
                ? 'தமிழ்நாட்டின் பாரம்பரிய உற்பத்திப் பெருமை'
                : 'Traditional Tamil Nadu Manufacturing with Direct Care'}
            </h1>
            <p className="text-base leading-relaxed text-wood-700">
              {lang === 'ta'
                ? 'ARUVAPETTI என்பது விவசாயிகள், பாரம்பரிய தொழிலாளர்கள், சில்லறை மற்றும் மொத்த வாடிக்கையாளர்களுக்காக அருவாப்பெட்டி, பாளைக்கத்தி, அருவாள் கத்தி மற்றும் பெல்ட்கள் ஆகிய நான்கு தயாரிப்புகளை நேர்மையுடன் தயாரித்து வழங்கும் நிறுவனமாகும்.'
                : 'ARUVAPETTI is a traditional Tamil Nadu manufacturing business focused exclusively on four essential products: Aruvapetti, Palakathi, Aruval Kathi, and Belts. We serve farmers, agricultural workers, traditional workers, retail buyers, and wholesale dealers directly from our unit.'}
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link to="/products" className="btn-primary">
                {t.hero.exploreBtn}
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link to="/wholesale" className="btn-outline">
                {t.nav.wholesale}
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="overflow-hidden rounded-3xl border border-wood-200 bg-white p-2.5 shadow-elevated">
              <img
                src={workshopImg}
                alt="ARUVAPETTI Traditional Craft Workshop"
                className="aspect-[4/3] w-full rounded-2xl object-cover"
              />
            </div>
          </div>
        </div>

        <div className="grid gap-6 md:grid-cols-4">
          {[
            { name: 'Aruvapetti (அருவாப்பெட்டி)', slug: 'aruvapetti' },
            { name: 'Palakathi (பாளைக்கத்தி)', slug: 'palakathi' },
            { name: 'Aruval Kathi (அருவாள் கத்தி)', slug: 'aruval-kathi' },
            { name: 'Belts (பெல்ட்கள்)', slug: 'belts' },
          ].map((cat) => (
            <Link
              key={cat.slug}
              to={`/products?category=${cat.slug}`}
              className="card-surface flex items-center gap-3 p-5 transition hover:border-forest-700"
            >
              <CheckCircle2 className="h-5 w-5 shrink-0 text-forest-800" />
              <span className="text-sm font-bold text-forest-950">{cat.name}</span>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
