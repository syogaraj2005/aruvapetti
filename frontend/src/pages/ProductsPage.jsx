import { useState, useEffect, useCallback } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { Search, SlidersHorizontal, X, ChevronLeft, ChevronRight } from 'lucide-react';
import api from '../services/api';
import { useLanguage } from '../context/LanguageContext';
import ProductCard from '../components/ProductCard';
import { ProductCardSkeleton } from '../components/SkeletonLoader';
import { useDebounce } from '../hooks/useDebounce';
import { fallbackCategories, fallbackProducts } from '../utils/fallbackCatalog';

export default function ProductsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { lang, t } = useLanguage();

  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [category, setCategory] = useState(searchParams.get('category') || 'all');
  const [minPrice, setMinPrice] = useState(searchParams.get('minPrice') || '');
  const [maxPrice, setMaxPrice] = useState(searchParams.get('maxPrice') || '');
  const [availability, setAvailability] = useState(searchParams.get('availability') || 'all');
  const [sort, setSort] = useState(searchParams.get('sort') || 'oldest');
  const [page, setPage] = useState(Number(searchParams.get('page') || 1));

  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [loading, setLoading] = useState(true);

  const debouncedSearch = useDebounce(search, 350);

  useEffect(() => {
    api
      .get('/categories')
      .then((res) => {
        const cats = res.data?.categories;
        setCategories(Array.isArray(cats) ? cats : fallbackCategories);
      })
      .catch(() => setCategories(fallbackCategories));
  }, []);

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    try {
      const params = { page, limit: 8, sort };
      if (debouncedSearch.trim()) params.search = debouncedSearch.trim();
      if (category !== 'all') params.category = category;
      if (minPrice !== '') params.minPrice = minPrice;
      if (maxPrice !== '') params.maxPrice = maxPrice;
      if (availability !== 'all') params.availability = availability;

      const { data } = await api.get('/products', { params });
      if (!Array.isArray(data?.products)) throw new Error('Static host fallback');
      setProducts(data.products);
      setTotalPages(data.pages || 1);
      setTotalCount(data.total || 0);
    } catch {
      let list = [...fallbackProducts];
      if (debouncedSearch.trim()) {
        const q = debouncedSearch.trim().toLowerCase();
        list = list.filter(
          (p) =>
            p.name.toLowerCase().includes(q) ||
            p.tamilName.toLowerCase().includes(q) ||
            p.shortDescription.toLowerCase().includes(q)
        );
      }
      if (category !== 'all') {
        list = list.filter((p) => p.category?.slug === category || p.category?._id === category);
      }
      if (minPrice !== '') list = list.filter((p) => p.price >= Number(minPrice));
      if (maxPrice !== '') list = list.filter((p) => p.price <= Number(maxPrice));
      if (availability !== 'all') list = list.filter((p) => p.availability === availability);
      if (sort === 'price_asc') list.sort((a, b) => a.price - b.price);
      else if (sort === 'price_desc') list.sort((a, b) => b.price - a.price);
      else if (sort === 'rating') list.sort((a, b) => b.averageRating - a.averageRating);
      setProducts(list);
      setTotalPages(1);
      setTotalCount(list.length);
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, category, minPrice, maxPrice, availability, sort, page]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  useEffect(() => {
    const next = {};
    if (debouncedSearch) next.search = debouncedSearch;
    if (category !== 'all') next.category = category;
    if (minPrice) next.minPrice = minPrice;
    if (maxPrice) next.maxPrice = maxPrice;
    if (availability !== 'all') next.availability = availability;
    if (sort !== 'oldest') next.sort = sort;
    if (page > 1) next.page = String(page);
    setSearchParams(next, { replace: true });
  }, [debouncedSearch, category, minPrice, maxPrice, availability, sort, page, setSearchParams]);

  const resetFilters = () => {
    setSearch('');
    setCategory('all');
    setMinPrice('');
    setMaxPrice('');
    setAvailability('all');
    setSort('oldest');
    setPage(1);
  };

  return (
    <div className="bg-cream-100 py-12">
      <div className="container-brand">
        <div className="flex flex-col justify-between gap-4 border-b border-wood-200 pb-8 md:flex-row md:items-end">
          <div>
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-wood-600">
              {t.sections.featuredEyebrow}
            </span>
            <h1 className="mt-2 font-display text-3xl font-bold text-forest-950 sm:text-4xl">
              {t.nav.products}
            </h1>
            <p className="mt-2 max-w-2xl text-sm text-wood-700">
              {lang === 'ta'
                ? 'அருவாப்பெட்டி, பாளைக்கத்தி, அருவாள் கத்தி மற்றும் பெல்ட்கள் — நேரடி உற்பத்தி.'
                : 'Browse our four traditional product categories: Aruvapetti, Palakathi, Aruval Kathi, and Belts.'}
            </p>
          </div>
          <Link to="/wholesale" className="btn-gold shrink-0">
            {t.nav.wholesale}
          </Link>
        </div>

        {/* 4 Category Cards Filter */}
        <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <button
            type="button"
            onClick={() => {
              setCategory('all');
              setPage(1);
            }}
            className={`rounded-2xl border p-4 text-left transition ${
              category === 'all'
                ? 'border-forest-800 bg-forest-800 text-cream-50 shadow-soft'
                : 'border-wood-200 bg-white text-forest-950 hover:border-forest-700'
            }`}
          >
            <p className="text-sm font-bold">{lang === 'ta' ? 'அனைத்தும்' : 'All 4 Categories'}</p>
            <p className={`text-xs ${category === 'all' ? 'text-gold-300' : 'text-wood-500'}`}>
              Complete Range
            </p>
          </button>

          {categories.map((cat) => (
            <button
              key={cat._id}
              type="button"
              onClick={() => {
                setCategory(cat.slug);
                setPage(1);
              }}
              className={`rounded-2xl border p-4 text-left transition ${
                category === cat.slug
                  ? 'border-forest-800 bg-forest-800 text-cream-50 shadow-soft'
                  : 'border-wood-200 bg-white text-forest-950 hover:border-forest-700'
              }`}
            >
              <p className="text-sm font-bold">{cat.name}</p>
              <p className={`text-xs ${category === cat.slug ? 'text-gold-300' : 'text-wood-500'}`}>
                {cat.tamilName}
              </p>
            </button>
          ))}
        </div>

        {/* Search & Filter Controls */}
        <div className="mt-6 grid gap-3 rounded-2xl border border-wood-200 bg-white p-4 shadow-soft md:grid-cols-12">
          <div className="relative md:col-span-4">
            <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-wood-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder={
                lang === 'ta'
                  ? 'தயாரிப்பு பெயரைத் தேடுங்கள்...'
                  : 'Search Aruvapetti, Palakathi, Belts...'
              }
              className="input-field pl-10 py-2.5"
            />
          </div>

          <div className="grid grid-cols-2 gap-2 md:col-span-3">
            <input
              type="number"
              min="0"
              value={minPrice}
              onChange={(e) => {
                setMinPrice(e.target.value);
                setPage(1);
              }}
              placeholder="Min ₹"
              className="input-field py-2.5"
            />
            <input
              type="number"
              min="0"
              value={maxPrice}
              onChange={(e) => {
                setMaxPrice(e.target.value);
                setPage(1);
              }}
              placeholder="Max ₹"
              className="input-field py-2.5"
            />
          </div>

          <div className="md:col-span-2">
            <select
              value={availability}
              onChange={(e) => {
                setAvailability(e.target.value);
                setPage(1);
              }}
              className="input-field py-2.5"
            >
              <option value="all">All Stock Status</option>
              <option value="In Stock">In Stock</option>
              <option value="Made to Order">Made to Order</option>
            </select>
          </div>

          <div className="flex items-center gap-2 md:col-span-3">
            <SlidersHorizontal className="h-4 w-4 shrink-0 text-wood-500" />
            <select
              value={sort}
              onChange={(e) => {
                setSort(e.target.value);
                setPage(1);
              }}
              className="input-field py-2.5"
            >
              <option value="oldest">Default Order</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
              <option value="rating">Top Rated</option>
            </select>
            {(search || category !== 'all' || minPrice || maxPrice || availability !== 'all') && (
              <button
                type="button"
                onClick={resetFilters}
                className="rounded-xl border border-wood-200 p-2.5 text-wood-600 hover:bg-cream-100"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>

        <div className="mt-6 flex items-center justify-between text-xs font-medium text-wood-600">
          <span>
            Showing {products.length} of {totalCount} product(s)
          </span>
          <span>
            Page {page} of {totalPages}
          </span>
        </div>

        {loading ? (
          <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <ProductCardSkeleton key={i} />
            ))}
          </div>
        ) : products.length === 0 ? (
          <div className="mt-10 rounded-3xl border border-wood-200 bg-white p-10 text-center">
            <p className="font-display text-xl font-bold text-forest-950">No products found</p>
            <button type="button" onClick={resetFilters} className="btn-outline mt-4">
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {products.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        )}

        {totalPages > 1 && (
          <div className="mt-10 flex items-center justify-center gap-2">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((p) => p - 1)}
              className="inline-flex h-10 items-center gap-1 rounded-full border border-wood-200 bg-white px-4 text-xs font-semibold disabled:opacity-40"
            >
              <ChevronLeft className="h-4 w-4" />
              Prev
            </button>
            {Array.from({ length: totalPages }).map((_, idx) => (
              <button
                key={idx + 1}
                type="button"
                onClick={() => setPage(idx + 1)}
                className={`h-10 w-10 rounded-full text-xs font-bold ${
                  page === idx + 1
                    ? 'bg-forest-800 text-cream-50'
                    : 'border border-wood-200 bg-white text-forest-900'
                }`}
              >
                {idx + 1}
              </button>
            ))}
            <button
              type="button"
              disabled={page >= totalPages}
              onClick={() => setPage((p) => p + 1)}
              className="inline-flex h-10 items-center gap-1 rounded-full border border-wood-200 bg-white px-4 text-xs font-semibold disabled:opacity-40"
            >
              Next
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
