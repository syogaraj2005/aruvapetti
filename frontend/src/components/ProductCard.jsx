import { Link, useNavigate } from 'react-router-dom';
import { ShoppingCart, ArrowRight, Eye, Star } from 'lucide-react';
import { motion } from 'framer-motion';
import { useCart } from '../context/CartContext';
import { useLanguage } from '../context/LanguageContext';
import { formatCurrency, resolveImageUrl } from '../services/api';

export default function ProductCard({ product }) {
  const { addToCart } = useCart();
  const { lang, t } = useLanguage();
  const navigate = useNavigate();

  const handleBuyNow = () => {
    addToCart(product, 1, product.availableSizes?.[0] || '');
    navigate('/checkout');
  };

  const badgeStyles = {
    'In Stock': 'bg-forest-50 text-forest-800 border-forest-200',
    'Made to Order': 'bg-gold-50 text-gold-600 border-gold-200',
    'Out of Stock': 'bg-red-50 text-red-700 border-red-200',
  };

  const shortDesc =
    lang === 'ta' && product.tamilShortDescription
      ? product.tamilShortDescription
      : product.shortDescription;

  return (
    <motion.div
      whileHover={{ y: -4 }}
      transition={{ duration: 0.22 }}
      className="group card-surface flex flex-col overflow-hidden transition-shadow hover:shadow-elevated"
    >
      <Link
        to={`/products/${product.slug || product._id}`}
        className="relative aspect-[4/3] overflow-hidden bg-cream-100"
      >
        <img
          src={resolveImageUrl(product.images?.[0])}
          alt={product.name}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          loading="lazy"
        />
        <span
          className={`absolute right-3 top-3 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
            badgeStyles[product.availability] || badgeStyles['In Stock']
          }`}
        >
          {product.availability}
        </span>
        {product.isDemoPrice && (
          <span className="absolute left-3 top-3 rounded-full bg-cream-50/95 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-wood-700 shadow-xs">
            {t.sections.demoPriceBadge}
          </span>
        )}
      </Link>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center justify-between gap-2">
          <span className="text-lg font-bold text-forest-950">
            {formatCurrency(product.price)}
          </span>
          {product.numReviews > 0 && (
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-wood-700">
              <Star className="h-3.5 w-3.5 fill-gold-400 text-gold-400" />
              {product.averageRating} ({product.numReviews})
            </span>
          )}
        </div>

        <Link to={`/products/${product.slug || product._id}`} className="mt-2 block">
          <h3 className="font-display text-lg font-bold text-forest-950 transition group-hover:text-forest-700">
            {product.name}
          </h3>
          <p className="text-xs font-semibold text-wood-600">{product.tamilName}</p>
        </Link>

        <p className="mt-2 flex-1 text-sm leading-relaxed text-wood-600 line-clamp-2">
          {shortDesc}
        </p>

        <div className="mt-5 space-y-2 border-t border-wood-100 pt-4">
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              disabled={product.availability === 'Out of Stock'}
              onClick={() => addToCart(product, 1, product.availableSizes?.[0] || '')}
              className="btn-outline w-full px-3 py-2 text-xs"
            >
              <ShoppingCart className="h-3.5 w-3.5" />
              {t.sections.addToCart}
            </button>
            <button
              type="button"
              disabled={product.availability === 'Out of Stock'}
              onClick={handleBuyNow}
              className="btn-primary w-full px-3 py-2 text-xs"
            >
              {t.sections.buyNow}
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
          <Link
            to={`/products/${product.slug || product._id}`}
            className="flex w-full items-center justify-center gap-1.5 rounded-xl py-1.5 text-xs font-semibold text-wood-700 transition hover:bg-cream-100 hover:text-forest-950"
          >
            <Eye className="h-3.5 w-3.5" />
            {t.sections.viewDetails}
          </Link>
        </div>
      </div>
    </motion.div>
  );
}
