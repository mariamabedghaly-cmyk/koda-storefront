import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import axios from 'axios';
import {
  ChevronLeft,
  ChevronRight,
  PackageSearch,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Star,
} from 'lucide-react';
import Button from '../components/common/Button';
import Spinner from '../components/common/Spinner';
import ProductFilters from '../components/product/ProductFilters';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'https://e-commerce-api-3wara.vercel.app';

const PAGE_SIZES = [4, 8, 12, 24];

const SORT_OPTIONS = [
  { value: '', label: 'Newest first' },
  { value: 'price_asc', label: 'Price: low to high' },
  { value: 'price_desc', label: 'Price: high to low' },
  { value: 'rating', label: 'Highest rated' },
];

const EMPTY_FILTERS = {
  query: '',
  category: '',
  brand: '',
  minPrice: '',
  maxPrice: '',
  sort: '',
};

function formatPrice(value) {
  return `${Number(value || 0).toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })} EGP`;
}

function useDebouncedValue(value, delay) {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const timer = window.setTimeout(() => setDebounced(value), delay);
    return () => window.clearTimeout(timer);
  }, [value, delay]);

  return debounced;
}

function getPageNumbers(current, total) {
  if (total <= 5) {
    return Array.from({ length: total }, (_, index) => index + 1);
  }

  const pages = [1, current - 1, current, current + 1, total].filter(
    (page) => page >= 1 && page <= total
  );

  return [...new Set(pages)].sort((a, b) => a - b);
}

function ProductCard({ product }) {
  const image = product.images?.[0]?.url;
  const price = Number(product.price) || 0;
  const discountPrice = Number(product.discountPrice) || 0;
  const hasDiscount = discountPrice > 0 && discountPrice < price;
  const finalPrice = hasDiscount ? discountPrice : price;
  const rating = Number(product.averageRating) || 0;
  const reviews = Number(product.numReviews) || 0;
  const inStock = Number(product.stock) > 0;
  const off = hasDiscount ? Math.round(((price - discountPrice) / price) * 100) : 0;

  return (
    <Link
      to={`/products/${product._id}`}
      className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md dark:border-slate-800 dark:bg-slate-900"
    >
      <div className="relative aspect-square overflow-hidden bg-slate-100 dark:bg-slate-800">
        {image ? (
          <img
            src={image}
            alt={product.name}
            loading="lazy"
            className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-sm text-slate-400">
            No image
          </div>
        )}

        {hasDiscount ? (
          <span className="absolute left-3 top-3 rounded-full bg-rose-600 px-2.5 py-1 text-xs font-semibold text-white">
            -{off}%
          </span>
        ) : null}

        {inStock ? null : (
          <span className="absolute right-3 top-3 rounded-full bg-slate-900/80 px-2.5 py-1 text-xs font-semibold text-white">
            Out of stock
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col gap-2 p-4">
        <p className="truncate text-xs font-semibold uppercase tracking-wide text-primary-600 dark:text-primary-300">
          {product.brand || product.category || 'Koda'}
        </p>

        <h3 className="line-clamp-2 min-h-10 text-sm font-semibold text-slate-800 dark:text-slate-100">
          {product.name}
        </h3>

        <div className="flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400">
          <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
          <span className="font-semibold text-slate-700 dark:text-slate-200">
            {rating ? rating.toFixed(1) : 'New'}
          </span>
          {reviews ? <span>({reviews})</span> : null}
        </div>

        <div className="mt-auto flex items-baseline gap-2 pt-1">
          <span className="text-base font-bold text-slate-900 dark:text-white">
            {formatPrice(finalPrice)}
          </span>
          {hasDiscount ? (
            <span className="text-xs text-slate-400 line-through">{formatPrice(price)}</span>
          ) : null}
        </div>
      </div>
    </Link>
  );
}

export default function ShopPage() {
  const [searchParams] = useSearchParams();
  const categoryParam = searchParams.get('category') || '';
  const [filters, setFilters] = useState(() => ({ ...EMPTY_FILTERS, category: categoryParam }));
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(8);
  const [products, setProducts] = useState([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [filterOptions, setFilterOptions] = useState({ categories: [], brands: [] });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  const debouncedFilters = useDebouncedValue(filters, 350);
  const activeFilterCount = useMemo(
    () =>
      [debouncedFilters.category, debouncedFilters.brand, debouncedFilters.minPrice, debouncedFilters.maxPrice]
        .filter((value) => value !== '').length,
    [debouncedFilters]
  );

  useEffect(() => {
    let active = true;

    axios
      .get(`${API_BASE_URL}/products`, { params: { limit: 100 } })
      .then((res) => {
        if (!active) return;

        const list = res.data.products || [];

        setFilterOptions({
          categories: [...new Set(list.map((item) => item.category).filter(Boolean))],
          brands: [...new Set(list.map((item) => item.brand).filter(Boolean))],
        });
      })
      .catch((err) => console.log(err));

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;
    const query = debouncedFilters.query.trim();
    const params = { page, limit: pageSize };

    if (debouncedFilters.category) params.category = debouncedFilters.category;
    if (debouncedFilters.brand) params.brand = debouncedFilters.brand;
    if (debouncedFilters.minPrice !== '') params.minPrice = debouncedFilters.minPrice;
    if (debouncedFilters.maxPrice !== '') params.maxPrice = debouncedFilters.maxPrice;
    if (debouncedFilters.sort) params.sort = debouncedFilters.sort;
    if (query) params.search = query;

    const endpoint = query ? `${API_BASE_URL}/products/search` : `${API_BASE_URL}/products`;

    setLoading(true);
    setError('');

    axios
      .get(endpoint, { params })
      .then((res) => {
        if (!active) return;

        setProducts(res.data.products || []);
        setTotal(Number(res.data.totalProducts) || 0);
        setTotalPages(Math.max(1, Number(res.data.totalPages) || 1));
      })
      .catch((err) => {
        if (!active) return;

        console.log(err);
        setProducts([]);
        setTotal(0);
        setTotalPages(1);
        setError('Could not load products. Please try again.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [debouncedFilters, page, pageSize, reloadKey]);

  const updateFilters = (patch) => {
    setPage(1);
    setFilters((current) => ({ ...current, ...patch }));
  };

  const resetFilters = () => {
    setPage(1);
    setFilters(EMPTY_FILTERS);
  };

  const goToPage = (nextPage) => {
    setPage(Math.min(Math.max(1, nextPage), totalPages));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const from = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const to = Math.min(page * pageSize, total);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl dark:text-white">Shop</h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            {loading ? 'Loading products...' : `${total} ${total === 1 ? 'product' : 'products'} available`}
          </p>
        </div>

        <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row sm:items-center">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={filters.query}
              onChange={(event) => updateFilters({ query: event.target.value })}
              placeholder="Search products..."
              aria-label="Search products"
              className="w-full rounded-lg border border-slate-300 bg-white py-2 pl-9 pr-3 text-sm text-slate-800 placeholder:text-slate-400 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/30 sm:w-64 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            />
          </div>

          <select
            value={filters.sort}
            onChange={(event) => updateFilters({ sort: event.target.value })}
            aria-label="Sort products"
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/30 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
          >
            {SORT_OPTIONS.map((option) => (
              <option key={option.label} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => setFiltersOpen(true)}
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 lg:hidden dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <SlidersHorizontal className="h-4 w-4" />
            Filters
            {activeFilterCount ? (
              <span className="rounded-full bg-primary-600 px-1.5 text-xs font-semibold text-white">
                {activeFilterCount}
              </span>
            ) : null}
          </button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[260px_1fr]">
        <div
          className={
            filtersOpen
              ? 'fixed inset-0 z-40 overflow-y-auto bg-white p-4 dark:bg-slate-950 lg:static lg:z-auto lg:bg-transparent lg:p-0'
              : 'hidden lg:block'
          }
        >
          <ProductFilters
            filters={filters}
            categories={filterOptions.categories}
            brands={filterOptions.brands}
            onChange={updateFilters}
            onReset={resetFilters}
            onClose={filtersOpen ? () => setFiltersOpen(false) : undefined}
          />
        </div>

        <div className="space-y-6">
          {error ? (
            <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-sm text-rose-700 dark:border-rose-900 dark:bg-rose-950 dark:text-rose-200">
              <p className="mb-3">{error}</p>
              <Button variant="outline" size="sm" icon={RotateCcw} onClick={() => setReloadKey((current) => current + 1)}>
                Try again
              </Button>
            </div>
          ) : loading ? (
            <div className="flex justify-center py-24">
              <Spinner size="lg" />
            </div>
          ) : products.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white py-20 text-center dark:border-slate-700 dark:bg-slate-900">
              <PackageSearch className="mb-3 h-10 w-10 text-slate-300 dark:text-slate-600" />
              <p className="text-sm font-medium text-slate-700 dark:text-slate-200">
                No products match your search
              </p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Try a different keyword or clear the filters.
              </p>
              <Button variant="outline" size="sm" className="mt-4" onClick={resetFilters}>
                Clear filters
              </Button>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
                {products.map((product) => (
                  <ProductCard key={product._id} product={product} />
                ))}
              </div>

              <div className="flex flex-col items-center justify-between gap-4 border-t border-slate-200 pt-5 sm:flex-row dark:border-slate-800">
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Showing {from}-{to} of {total}
                </p>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => goToPage(page - 1)}
                    disabled={page === 1}
                    aria-label="Previous page"
                    className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-300 text-slate-600 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>

                  {getPageNumbers(page, totalPages).map((pageNumber) => (
                    <button
                      key={pageNumber}
                      type="button"
                      onClick={() => goToPage(pageNumber)}
                      aria-current={pageNumber === page ? 'page' : undefined}
                      className={`h-9 min-w-9 rounded-lg border px-2 text-sm font-medium transition ${
                        pageNumber === page
                          ? 'border-primary-600 bg-primary-600 text-white'
                          : 'border-slate-300 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800'
                      }`}
                    >
                      {pageNumber}
                    </button>
                  ))}

                  <button
                    type="button"
                    onClick={() => goToPage(page + 1)}
                    disabled={page === totalPages}
                    aria-label="Next page"
                    className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-300 text-slate-600 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>

                <label className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                  Per page
                  <select
                    value={pageSize}
                    onChange={(event) => {
                      setPage(1);
                      setPageSize(Number(event.target.value));
                    }}
                    className="rounded-lg border border-slate-300 bg-white px-2 py-1 text-xs text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                  >
                    {PAGE_SIZES.map((size) => (
                      <option key={size} value={size}>
                        {size}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
