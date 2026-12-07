import { useState } from 'react';
import { X, ZoomIn } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import aruvapettiImg from '../assets/aruvapetti.jpg';
import palakathiImg from '../assets/palakathi.jpg';
import aruvalKathiImg from '../assets/aruval-kathi.jpg';
import beltsImg from '../assets/belts.jpg';
import workshopImg from '../assets/workshop.jpg';

export default function GalleryPage() {
  const { t } = useLanguage();
  const [lightbox, setLightbox] = useState(null);

  const items = [
    { src: aruvapettiImg, title: 'Aruvapetti (அருவாப்பெட்டி)' },
    { src: palakathiImg, title: 'Palakathi (பாளைக்கத்தி)' },
    { src: aruvalKathiImg, title: 'Aruval Kathi (அருவாள் கத்தி)' },
    { src: beltsImg, title: 'Belts (பெல்ட்கள்)' },
    { src: workshopImg, title: 'Traditional Manufacturing Workshop' },
  ];

  return (
    <div className="bg-cream-100 py-14">
      <div className="container-brand">
        <div className="max-w-2xl">
          <span className="text-xs font-bold uppercase tracking-[0.2em] text-wood-600">
            {t.nav.gallery}
          </span>
          <h1 className="mt-2 font-display text-3xl font-bold text-forest-950 sm:text-4xl">
            Product & Workshop Gallery
          </h1>
        </div>

        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => (
            <button
              key={item.title}
              type="button"
              onClick={() => setLightbox(item)}
              className="group card-surface overflow-hidden p-2.5 text-left"
            >
              <div className="relative overflow-hidden rounded-xl">
                <img
                  src={item.src}
                  alt={item.title}
                  className="aspect-[4/3] w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <span className="absolute bottom-3 right-3 rounded-full bg-forest-950/75 p-2 text-cream-50">
                  <ZoomIn className="h-4 w-4" />
                </span>
              </div>
              <p className="px-2 py-3 font-display text-base font-bold text-forest-950">
                {item.title}
              </p>
            </button>
          ))}
        </div>
      </div>

      {lightbox && (
        <div
          onClick={() => setLightbox(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-forest-950/80 p-4"
        >
          <div className="relative max-w-3xl rounded-3xl bg-white p-3">
            <button
              type="button"
              onClick={() => setLightbox(null)}
              className="absolute right-5 top-5 rounded-full bg-forest-950/80 p-2 text-white"
            >
              <X className="h-5 w-5" />
            </button>
            <img
              src={lightbox.src}
              alt={lightbox.title}
              className="max-h-[78vh] w-full rounded-2xl object-contain"
            />
            <p className="py-3 text-center font-display text-lg font-bold text-forest-950">
              {lightbox.title}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
