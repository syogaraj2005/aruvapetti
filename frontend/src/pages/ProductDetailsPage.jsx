import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  ShoppingCart,
  ArrowRight,
  MessageCircle,
  ZoomIn,
  Plus,
  Minus,
  Star,
  ChevronLeft,
  BadgeCheck,
} from 'lucide-react';
import api, { formatCurrency, resolveImageUrl } from '../services/api';
import { useCart } from '../context/CartContext';
import { useLanguage } from '../context/LanguageContext';
import { useSettings } from '../context/SettingsContext';
import { getProductWhatsAppUrl } from '../services/whatsapp';
import { PageLoader } from '../components/SkeletonLoader';
import ProductCard from '../components/ProductCard';
import { fallbackProducts, fallbackReviews } from '../utils/fallbackCatalog';

export default function ProductDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const { lang, t } = useLanguage();
  const { settings } = useSettings();

  const [product, setProduct] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [relatedProducts, setRelatedProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeImage, setActiveImage] = useState(0);
  const [selectedSize, setSelectedSize] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [zoomActive, setZoomActive] = useState(false);
  const [zoomOrigin, setZoomOrigin] = useState('50% 50%');

  useEffect(() => {
    setLoading(true);
    api
      .get(`/products/${id}`)
      .then((res) => {
        if (!res.data?.product) throw new Error('Static host fallback');
        setProduct(res.data.product);
        setReviews(res.data.reviews || []);
        setRelatedProducts(res.data.relatedProducts || []);
        setSelectedSize(res.data.product?.availableSizes?.[0] || '');
        setActiveImage(0);
      })
      .catch(() => {
        const match = fallbackProducts.find((p) => p.slug === id || p._id === id);
        if (match) {
          setProduct(match);
          setReviews(fallbackReviews.filter((r) => r.product._id === match._id));
          setRelatedProducts(fallbackProducts.filter((p) => p._id !== match._id));
          setSelectedSize(match.availableSizes?.[0] || '');
          setActiveImage(0);
        } else {
          setProduct(null);
        }
      })
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <PageLoader />;
  if (!product) {
    return (
      <div className="container-brand py-20 text-center">
        <h1 className="font-display text-2xl font-bold text-forest-950">Product not found</h1>
        <Link to="/products" className="btn-primary mt-6">
          Back to Products
        </Link>
      </div>
    );
  }

  const handleMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setZoomOrigin(`${x}% ${y}%`);
  };

  const handleBuyNow = () => {
    addToCart(product, quantity, selectedSize);
    navigate('/checkout');
  };

  const desc =
    lang === 'ta' && product.tamilDescription ? product.tamilDescription : product.description;

  return (
    <div className="bg-cream-100 py-10">
      <div className="container-brand">
        <Link
          to="/products"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-wood-700 hover:text-forest-950"
        >
          <ChevronLeft className="h-4 w-4" />
          {t.nav.products}
        </Link>

        <div className="mt-6 grid gap-10 lg:grid-cols-12">
          {/* Gallery with Zoom */}
          <div className="space-y-4 lg:col-span-6">
            <div
              onMouseEnter={() => setZoomActive(true)}
              onMouseLeave={() => setZoomActive(false)}
              onMouseMove={handleMouseMove}
              className="relative aspect-[4/3] cursor-zoom-in overflow-hidden rounded-3xl border border-wood-200 bg-white shadow-card"
            >
              <img
                src={resolveImageUrl(product.images?.[activeImage])}
                alt={product.name}
                style={{
                  transformOrigin: zoomOrigin,
                  transform: zoomActive ? 'scale(1.65)' : 'scale(1)',
                }}
                className="h-full w-full object-cover transition-transform duration-200 ease-out"
              />
              <span className="pointer-events-none absolute bottom-4 right-4 inline-flex items-center gap-1.5 rounded-full bg-forest-950/75 px-3 py-1 text-[11px] font-medium text-cream-50">
                <ZoomIn className="h-3.5 w-3.5" />
                Hover to Zoom
              </span>
            </div>

            {product.images?.length > 1 && (
              <div className="flex gap-3 overflow-x-auto pb-1">
                {product.images.map((img, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setActiveImage(idx)}
                    className={`h-20 w-24 shrink-0 overflow-hidden rounded-2xl border-2 transition ${
                      activeImage === idx
                        ? 'border-forest-800 ring-2 ring-forest-800/20'
                        : 'border-wood-200 opacity-75 hover:opacity-100'
                    }`}
                  >
                    <img
                      src={resolveImageUrl(img)}
                      alt={`${product.name} ${idx + 1}`}
                      className="h-full w-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Product Details */}
          <div className="space-y-6 lg:col-span-6">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                {product.category?.name && (
                  <span className="rounded-full bg-forest-50 px-3 py-1 text-xs font-semibold text-forest-800">
                    {product.category.name} ({product.category.tamilName})
                  </span>
                )}
                <span className="rounded-full bg-gold-100 px-3 py-1 text-xs font-semibold text-forest-950">
                  {product.availability}
                  {product.stock > 0 ? ` • ${product.stock} in stock` : ''}
                </span>
                {product.isDemoPrice && (
                  <span className="rounded-full border border-wood-200 bg-white px-3 py-1 text-[11px] font-semibold text-wood-700">
                    {t.sections.demoPriceBadge}
                  </span>
                )}
              </div>

              <h1 className="mt-3 font-display text-3xl font-bold text-forest-950 sm:text-4xl">
                {product.name}
              </h1>
              <p className="mt-1 text-lg font-semibold text-wood-600">{product.tamilName}</p>

              <div className="mt-3 flex items-center gap-4">
                <span className="text-3xl font-bold text-forest-950">
                  {formatCurrency(product.price)}
                </span>
                {product.numReviews > 0 && (
                  <span className="inline-flex items-center gap-1 rounded-full border border-wood-200 bg-white px-3 py-1 text-xs font-semibold text-wood-700">
                    <Star className="h-3.5 w-3.5 fill-gold-400 text-gold-400" />
                    {product.averageRating} ({product.numReviews})
                  </span>
                )}
              </div>
            </div>

            <p className="text-sm leading-relaxed text-wood-700 sm:text-base">{desc}</p>

            {/* Available Sizes (where applicable / configured by Admin) */}
            {product.availableSizes?.length > 0 && (
              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-forest-900">
                  Available Sizes
                </label>
                <div className="mt-2 flex flex-wrap gap-2">
                  {product.availableSizes.map((size) => (
                    <button
                      key={size}
                      type="button"
                      onClick={() => setSelectedSize(size)}
                      className={`rounded-xl px-4 py-2 text-xs font-semibold transition ${
                        selectedSize === size
                          ? 'bg-forest-800 text-cream-50 shadow-xs'
                          : 'border border-wood-200 bg-white text-forest-900 hover:border-forest-700'
                      }`}
                    >
                      {size}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Quantity + Actions */}
            <div className="card-surface p-5 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-forest-900">
                  Quantity
                </span>
                <div className="inline-flex items-center rounded-full border border-wood-200 bg-cream-50">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    className="px-3.5 py-2 text-forest-900"
                  >
                    <Minus className="h-4 w-4" />
                  </button>
                  <span className="min-w-[34px] text-center text-sm font-bold text-forest-950">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => q + 1)}
                    className="px-3.5 py-2 text-forest-900"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <div className="grid gap-3 pt-2 sm:grid-cols-2">
                <button
                  type="button"
                  disabled={product.availability === 'Out of Stock'}
                  onClick={() => addToCart(product, quantity, selectedSize)}
                  className="btn-outline w-full py-3.5"
                >
                  <ShoppingCart className="h-4 w-4" />
                  {t.sections.addToCart}
                </button>
                <button
                  type="button"
                  disabled={product.availability === 'Out of Stock'}
                  onClick={handleBuyNow}
                  className="btn-primary w-full py-3.5"
                >
                  {t.sections.buyNow}
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>

              <a
                href={getProductWhatsAppUrl(product, selectedSize, quantity, settings.whatsappNumber)}
                target="_blank"
                rel="noopener noreferrer"
                className="flex w-full items-center justify-center gap-2 rounded-full bg-emerald-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-emerald-700"
              >
                <MessageCircle className="h-4 w-4" />
                WhatsApp Enquiry
              </a>
            </div>
          </div>
        </div>

        {/* Specifications & Reviews */}
        <div className="mt-14 grid gap-8 lg:grid-cols-12">
          <div className="card-surface p-6 sm:p-8 lg:col-span-6">
            <h2 className="font-display text-2xl font-bold text-forest-950">
              Product Specifications
            </h2>
            {product.specifications?.length > 0 ? (
              <div className="mt-4 divide-y divide-wood-100">
                {product.specifications.map((s) => (
                  <div key={s.label} className="flex justify-between py-3 text-sm">
                    <span className="font-medium text-wood-600">{s.label}</span>
                    <span className="font-semibold text-forest-950">{s.value}</span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="mt-4 text-sm text-wood-600">
                Exact workshop specifications and custom sizing details are configured by the
                manufacturer in the Admin Dashboard. Contact us on WhatsApp for specific measurements.
              </p>
            )}
          </div>

          <div className="card-surface p-6 sm:p-8 lg:col-span-6">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-2xl font-bold text-forest-950">
                Customer Reviews ({reviews.length})
              </h2>
              <Link to="/reviews" className="text-xs font-semibold text-forest-800 hover:underline">
                Write a Review →
              </Link>
            </div>

            {reviews.length === 0 ? (
              <p className="mt-4 text-sm text-wood-600">No approved reviews for this product yet.</p>
            ) : (
              <div className="mt-4 space-y-3">
                {reviews.map((rev) => (
                  <div key={rev._id} className="rounded-2xl bg-cream-50 p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex gap-0.5">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <Star
                            key={i}
                            className={`h-3.5 w-3.5 ${
                              i < rev.rating ? 'fill-gold-400 text-gold-400' : 'text-wood-200'
                            }`}
                          />
                        ))}
                      </div>
                      {rev.verifiedPurchase && (
                        <span className="inline-flex items-center gap-1 text-[11px] font-bold text-forest-800">
                          <BadgeCheck className="h-3.5 w-3.5" />
                          Verified Purchase
                        </span>
                      )}
                    </div>
                    <p className="mt-2 text-sm text-wood-700">{rev.comment}</p>
                    <p className="mt-1.5 text-xs font-bold text-forest-950">
                      — {rev.customerName} ({rev.location})
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Related Products from Other Three Categories */}
        {relatedProducts.length > 0 && (
          <div className="mt-16">
            <h2 className="font-display text-2xl font-bold text-forest-950">
              Other Traditional Products from Our Unit
            </h2>
            <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {relatedProducts.map((rel) => (
                <ProductCard key={rel._id} product={rel} />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
