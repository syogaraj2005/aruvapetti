import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ShieldCheck,
  Hammer,
  Factory,
  Boxes,
  Headphones,
  ArrowRight,
  MessageCircle,
  Star,
  Phone,
  Mail,
  MapPin,
  BadgeCheck,
  Trees,
} from 'lucide-react';
import api from '../services/api';
import { useLanguage } from '../context/LanguageContext';
import { useSettings } from '../context/SettingsContext';
import ProductCard from '../components/ProductCard';
import LocationMapCard from '../components/LocationMapCard';
import { ProductCardSkeleton } from '../components/SkeletonLoader';
import { getGeneralWhatsAppUrl } from '../services/whatsapp';
import { fallbackProducts, fallbackReviews } from '../utils/fallbackCatalog';
import heroBgImg from '../assets/hero-bg.jpg';
import workshopImg from '../assets/workshop.jpg';

export default function HomePage() {
  const { lang, t } = useLanguage();
  const { settings } = useSettings();

  const [products, setProducts] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [loadingProducts, setLoadingProducts] = useState(true);

  useEffect(() => {
    const loadHome = async () => {
      try {
        const [prodRes, revRes] = await Promise.all([
          api.get('/products?limit=4&sort=oldest'),
          api.get('/reviews'),
        ]);
        const apiProducts = prodRes.data?.products;
        const apiReviews = revRes.data?.reviews;
        setProducts(Array.isArray(apiProducts) ? apiProducts : fallbackProducts);
        setReviews((Array.isArray(apiReviews) ? apiReviews : fallbackReviews).slice(0, 4));
      } catch {
        setProducts(fallbackProducts);
        setReviews(fallbackReviews.slice(0, 4));
      } finally {
        setLoadingProducts(false);
      }
    };
    loadHome();
  }, []);

  const trustIcons = [Hammer, ShieldCheck, Factory, Boxes, Headphones];

  return (
    <div>
      {/* HERO SECTION - FULL-SCREEN BACKGROUND ON BOTH MOBILE & DESKTOP */}
      <section className="relative min-h-[calc(100dvh-4rem)] lg:min-h-[calc(100vh-5rem)] w-full overflow-hidden bg-cream-100">
        {/* Full-Bleed Background Photo (Mobile + Desktop) */}
        <img
          src={heroBgImg}
          alt="Traditional Tamil Nadu climber ascending a coconut palm with Aruvapetti strapped on his back"
          className="absolute inset-0 h-full w-full object-cover object-[72%_center] lg:object-center"
        />

        {/* Mobile Top & Bottom Readability Scrim (keeps middle open for climber & Aruvapetti) */}
        <div
          className="lg:hidden absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, rgba(252,251,248,0.92) 0%, rgba(252,251,248,0.74) 28%, rgba(252,251,248,0.06) 52%, rgba(252,251,248,0.75) 80%, rgba(255,255,255,0.95) 100%)',
          }}
        />

        {/* Desktop Light Readability Scrim */}
        <div
          className="hidden lg:block absolute inset-0"
          style={{
            background:
              'linear-gradient(90deg, rgba(252,251,248,0.84) 0%, rgba(252,251,248,0.6) 32%, rgba(252,251,248,0.08) 54%, rgba(252,251,248,0) 70%)',
          }}
        />
        <div
          className="hidden lg:block absolute inset-x-0 bottom-0 h-24"
          style={{
            background:
              'linear-gradient(to top, rgba(255,255,255,0.88) 0%, rgba(255,255,255,0.35) 55%, rgba(255,255,255,0) 100%)',
          }}
        />

        <div className="relative z-10 flex min-h-[calc(100dvh-4rem)] lg:min-h-[calc(100vh-5rem)] w-full flex-col justify-between px-4 py-7 sm:px-8 lg:px-12 xl:px-14 lg:py-14">
          <div className="mx-auto max-w-2xl space-y-5 text-center lg:mx-0 lg:pt-2 lg:text-left">
            {/* Pill Tag */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
            >
              <span className="inline-flex items-center gap-2 rounded-full border border-forest-800/15 bg-white px-4 py-1.5 text-xs font-bold text-forest-800 shadow-xs">
                <Trees className="h-3.5 w-3.5 text-forest-700" />
                {t.hero.tamilHeadline}
              </span>
            </motion.div>

            {/* Headline */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.05 }}
              className="space-y-1.5"
            >
              <h1 className="font-display text-3xl font-bold leading-[1.12] tracking-tight text-charcoal sm:text-5xl lg:text-[3.4rem]">
                {lang === 'ta' ? (
                  <>
                    நம்பிக்கைக்குரிய{' '}
                    <span className="text-forest-700">பாரம்பரிய கைத்திறனும்</span> தரமும்.
                  </>
                ) : (
                  <>
                    Traditional <span className="text-forest-700">Craftsmanship,</span>
                    <br />
                    Quality You Can Trust.
                  </>
                )}
              </h1>
              {/* Clean Forest Green Brush Accent */}
              <svg
                viewBox="0 0 220 12"
                fill="none"
                className="mx-auto h-3 w-44 text-forest-700 lg:mx-0 lg:w-48"
              >
                <path
                  d="M3 8.5C58 2.5 148 1.5 217 6.5"
                  stroke="currentColor"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                />
              </svg>
            </motion.div>

            {/* Description */}
            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="mx-auto max-w-lg text-sm font-medium leading-relaxed text-forest-950/80 sm:text-base lg:mx-0 lg:text-lg"
            >
              {t.hero.description}
            </motion.p>

            {/* Open Visual Window on Mobile so Climber & Aruvapetti Background Shines Clearly */}
            <div className="h-44 sm:h-56 lg:hidden" aria-hidden="true" />

            {/* Primary Action Buttons */}
            <div className="flex flex-wrap items-center justify-center gap-3 pt-2 lg:justify-start">
              <Link to="/products" className="btn-primary px-6 py-3.5 text-xs sm:text-sm">
                {t.hero.exploreBtn}
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link to="/products" className="btn-gold px-6 py-3.5 text-xs sm:text-sm">
                {t.hero.shopNowBtn}
              </Link>
              <a
                href={getGeneralWhatsAppUrl(settings.whatsappNumber)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-emerald-700/20 bg-white px-5 py-3.5 text-xs font-semibold text-emerald-800 shadow-xs transition hover:bg-emerald-50 sm:text-sm"
              >
                <MessageCircle className="h-4 w-4 text-emerald-700" />
                {t.hero.whatsappBtn}
              </a>
            </div>

            {/* Clean Inline Trust Row */}
            <div className="grid grid-cols-2 gap-2.5 pt-2 text-left sm:grid-cols-3 md:grid-cols-5">
              {t.trust.map((item, idx) => {
                const Icon = trustIcons[idx] || ShieldCheck;
                return (
                  <div
                    key={item.title}
                    className="flex items-center gap-2 rounded-xl border border-wood-200/70 bg-white/95 p-2.5 shadow-xs lg:rounded-none lg:border-0 lg:bg-transparent lg:p-0 lg:shadow-none"
                  >
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-forest-800/10 text-forest-800">
                      <Icon className="h-4 w-4" />
                    </div>
                    <span className="text-[11px] font-bold leading-tight text-forest-950">
                      {item.title}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Bottom Floating Highlight Bar + Brand Seal */}
          <div className="mt-8 flex flex-col items-center justify-between gap-4 sm:flex-row sm:items-end lg:mt-10">
            <div className="flex w-full flex-wrap items-center justify-center gap-5 rounded-2xl border border-wood-200/80 bg-white/95 px-5 py-4 text-center shadow-card backdrop-blur-md sm:w-auto sm:justify-start sm:gap-6 sm:px-6 sm:text-left">
              <div>
                <p className="font-display text-base font-bold text-forest-900 sm:text-lg">
                  4 Core Categories
                </p>
                <p className="text-[11px] text-wood-600">
                  Aruvapetti • Palakathi • Aruval Kathi • Belts
                </p>
              </div>
              <div className="hidden h-8 w-px bg-wood-200 sm:block" />
              <div>
                <p className="font-display text-base font-bold text-forest-900 sm:text-lg">
                  Direct Manufacturer
                </p>
                <p className="text-[11px] text-wood-600">Retail & Wholesale Supply</p>
              </div>
              <div className="hidden h-8 w-px bg-wood-200 sm:block" />
              <div>
                <p className="font-display text-base font-bold text-forest-900 sm:text-lg">
                  Tamil Nadu Craft
                </p>
                <p className="text-[11px] text-wood-600">தமிழ் & English Support</p>
              </div>
            </div>

            <div className="w-full rounded-2xl bg-forest-800 px-5 py-3 text-center text-cream-50 shadow-card sm:w-auto sm:text-right">
              <p className="font-display text-sm font-bold italic text-gold-300">
                {lang === 'ta' ? 'நம் பாரம்பரியத்தின் பெருமை' : 'Traditional Tamil Nadu Craft'}
              </p>
              <p className="text-[11px] text-cream-100/90">
                {lang === 'ta' ? 'நேரடி தயாரிப்பாளர் விற்பனை' : 'Direct Manufacturer Store'}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* FEATURED PRODUCTS - EXACTLY FOUR CATEGORIES */}
      <section className="bg-white py-20">
        <div className="container-brand">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <span className="text-xs font-bold uppercase tracking-[0.2em] text-wood-600">
                {t.sections.featuredEyebrow}
              </span>
              <h2 className="mt-2 font-display text-3xl font-bold text-forest-950 sm:text-4xl">
                {t.sections.featuredTitle}
              </h2>
            </div>
            <Link
              to="/products"
              className="inline-flex items-center gap-2 text-sm font-semibold text-forest-800 hover:text-forest-600"
            >
              {t.hero.exploreBtn}
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {loadingProducts
              ? Array.from({ length: 4 }).map((_, i) => <ProductCardSkeleton key={i} />)
              : products.map((product) => <ProductCard key={product._id} product={product} />)}
          </div>
        </div>
      </section>

      {/* WHY CHOOSE US */}
      <section className="bg-cream-100 py-20">
        <div className="container-brand">
          <div className="mx-auto max-w-2xl text-center">
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-wood-600">
              {t.sections.whyEyebrow}
            </span>
            <h2 className="mt-2 font-display text-3xl font-bold text-forest-950 sm:text-4xl">
              {t.sections.whyTitle}
            </h2>
          </div>

          <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-5">
            {t.whyItems.map((item, idx) => {
              const Icon = trustIcons[idx] || ShieldCheck;
              return (
                <div
                  key={item.title}
                  className="card-surface p-6 transition hover:-translate-y-1 hover:shadow-card"
                >
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-forest-800 text-gold-300">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 font-display text-lg font-semibold text-forest-950">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-wood-600">{item.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* MANUFACTURING SECTION */}
      <section className="bg-forest-900 py-20 text-cream-100">
        <div className="container-brand grid items-center gap-12 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <div className="overflow-hidden rounded-3xl border border-forest-700 bg-forest-950 p-2 shadow-elevated">
              <img
                src={workshopImg}
                alt="ARUVAPETTI traditional manufacturing workshop"
                className="aspect-[4/3] w-full rounded-2xl object-cover"
              />
            </div>
          </div>

          <div className="space-y-6 lg:col-span-6">
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-gold-300">
              {t.sections.mfgEyebrow}
            </span>
            <h2 className="font-display text-3xl font-bold text-cream-50 sm:text-4xl">
              {t.sections.mfgTitle}
            </h2>
            <p className="text-sm leading-relaxed text-cream-200/85 sm:text-base">
              {lang === 'ta'
                ? 'அருவாப்பெட்டி, பாளைக்கத்தி, அருவாள் கத்தி மற்றும் பெல்ட்கள் ஆகிய நான்கு தயாரிப்புகளும் எங்கள் பாரம்பரிய தயாரிப்புக் கூடத்தில் நேரடியாக உருவாக்கப்படுகின்றன.'
                : 'Our manufacturing unit produces Aruvapetti, Palakathi, Aruval Kathi, and Belts directly for working farmers, traditional climbers, retail customers, and wholesale dealers.'}
            </p>
            <div className="flex flex-wrap gap-3">
              <Link to="/manufacturing" className="btn-gold">
                {t.nav.manufacturing}
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/gallery"
                className="inline-flex items-center gap-2 rounded-full border border-cream-200/30 px-6 py-3 text-sm font-semibold text-cream-50 hover:bg-forest-800"
              >
                {t.nav.gallery}
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* CUSTOMER REVIEWS */}
      <section className="bg-white py-20">
        <div className="container-brand">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <span className="text-xs font-bold uppercase tracking-[0.2em] text-wood-600">
                {t.sections.reviewsEyebrow}
              </span>
              <h2 className="mt-2 font-display text-3xl font-bold text-forest-950 sm:text-4xl">
                {t.sections.reviewsTitle}
              </h2>
            </div>
            <Link
              to="/reviews"
              className="inline-flex items-center gap-2 text-sm font-semibold text-forest-800 hover:text-forest-600"
            >
              {t.nav.reviews}
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            {reviews.map((rev) => (
              <div key={rev._id} className="card-surface flex flex-col justify-between p-5">
                <div>
                  <div className="flex items-center justify-between">
                    <div className="flex gap-0.5">
                      {Array.from({ length: 5 }).map((_, idx) => (
                        <Star
                          key={idx}
                          className={`h-4 w-4 ${
                            idx < rev.rating ? 'fill-gold-400 text-gold-400' : 'text-wood-200'
                          }`}
                        />
                      ))}
                    </div>
                    {rev.verifiedPurchase && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-forest-50 px-2 py-0.5 text-[10px] font-bold text-forest-800">
                        <BadgeCheck className="h-3 w-3" />
                        Verified
                      </span>
                    )}
                  </div>
                  {rev.title && (
                    <h3 className="mt-3 font-display text-base font-bold text-forest-950">
                      {rev.title}
                    </h3>
                  )}
                  <p className="mt-2 text-xs leading-relaxed text-wood-700">{rev.comment}</p>
                </div>
                <div className="mt-4 border-t border-wood-100 pt-3">
                  <p className="text-xs font-bold text-forest-950">{rev.customerName}</p>
                  <p className="text-[11px] text-wood-500">{rev.location}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CONTACT SECTION */}
      <section className="bg-cream-100 py-20">
        <div className="container-brand grid gap-10 lg:grid-cols-12">
          <div className="space-y-5 lg:col-span-5">
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-wood-600">
              {t.sections.contactEyebrow}
            </span>
            <h2 className="font-display text-3xl font-bold text-forest-950">
              {t.sections.contactTitle}
            </h2>
            <div className="space-y-3 text-sm text-wood-700">
              <p className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 text-forest-800" />
                {settings.phone}
              </p>
              <p className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 text-forest-800" />
                {settings.email}
              </p>
              <p className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-forest-800" />
                <span>{lang === 'ta' ? settings.tamilAddress : settings.address}</span>
              </p>
            </div>
            <div className="flex flex-wrap gap-3 pt-2">
              <a
                href={getGeneralWhatsAppUrl(settings.whatsappNumber)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-emerald-600 px-5 py-2.5 text-xs font-semibold text-white hover:bg-emerald-700"
              >
                <MessageCircle className="h-4 w-4" />
                {t.hero.whatsappBtn}
              </a>
              <Link to="/wholesale" className="btn-gold py-2.5 text-xs">
                {t.nav.wholesale}
              </Link>
            </div>
          </div>

          <div className="lg:col-span-7">
            <LocationMapCard heightClass="h-80 sm:h-96" />
          </div>
        </div>
      </section>
    </div>
  );
}
