import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { ArrowRight, Headphones, Laptop, Shirt, Sparkles, Star, Watch } from 'lucide-react';
import Button from '../components/common/Button';
import Spinner from '../components/common/Spinner';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'https://e-commerce-api-3wara.vercel.app';

const CATEGORY_ICONS = {
  electronics: Laptop,
  phones: Headphones,
  fashion: Shirt,
  home: Sparkles,
  beauty: Sparkles,
  sports: Watch,
};

function formatPrice(value) {
  return `${Number(value || 0).toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })} EGP`;
}

function ProductTile({ product }) {
  const image = product.images?.[0]?.url;
  const price = Number(product.price) || 0;
  const discountPrice = Number(product.discountPrice) || 0;
  const hasDiscount = discountPrice > 0 && discountPrice < price;

  return (
    <Link
      to={`/products/${product._id}`}
      className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md dark:border-slate-800 dark:bg-slate-900"
    >
      <div className="aspect-square overflow-hidden bg-slate-100 dark:bg-slate-800">
        {image ? (
          <img
            src={image}
            alt={product.name}
            loading="lazy"
            className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-sm text-slate-400">No image</div>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-1.5 p-4">
        <p className="truncate text-xs font-semibold uppercase tracking-wide text-primary-600 dark:text-primary-300">
          {product.brand || product.category || 'Koda'}
        </p>
        <h3 className="line-clamp-2 text-sm font-semibold text-slate-800 dark:text-slate-100">{product.name}</h3>
        <div className="mt-auto flex items-baseline gap-2 pt-1">
          <span className="text-base font-bold text-slate-900 dark:text-white">
            {formatPrice(hasDiscount ? discountPrice : price)}
          </span>
          {hasDiscount ? (
            <span className="text-xs text-slate-400 line-through">{formatPrice(price)}</span>
          ) : null}
        </div>
      </div>
    </Link>
  );
}

export default function HomePage() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    axios
      .get(`${API_BASE_URL}/products`, { params: { limit: 24 } })
      .then((response) => {
        if (!active) return;
        setProducts(response.data?.products || []);
      })
      .catch(() => {
        if (active) setError('Could not load the products right now.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const featured = products.filter((product) => product.featured).slice(0, 4);
  const highlights = featured.length > 0 ? featured : products.slice(0, 4);
  const categories = [...new Set(products.map((product) => product.category).filter(Boolean))].slice(0, 6);

  return (
    <div className="space-y-10">
      <section className="overflow-hidden rounded-3xl bg-primary-600 px-6 py-12 text-white sm:px-10 sm:py-16 dark:bg-primary-800">
        <div className="max-w-xl">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold uppercase tracking-wide">
            <Star className="h-3.5 w-3.5" />
            Koda Store
          </span>
          <h1 className="mt-4 text-3xl font-extrabold leading-tight sm:text-4xl">
            Everything you need, delivered to your door
          </h1>
          <p className="mt-3 text-sm text-primary-100 sm:text-base">
            Phones, laptops, audio and more. Pay cash when it arrives, and track every order from your account.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link to="/shop">
              <Button size="lg" variant="secondary" iconRight={ArrowRight}>
                Start shopping
              </Button>
            </Link>
            <Link to="/orders">
              <Button size="lg" variant="ghost" className="text-white hover:bg-white/10">
                My orders
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {categories.length > 0 ? (
        <section className="space-y-4">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">Shop by category</h2>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {categories.map((category) => {
              const Icon = CATEGORY_ICONS[String(category).toLowerCase()] || Sparkles;

              return (
                <Link
                  key={category}
                  to={`/shop?category=${encodeURIComponent(category)}`}
                  className="flex flex-col items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-5 text-center transition hover:border-primary-300 hover:shadow-sm dark:border-slate-800 dark:bg-slate-900"
                >
                  <Icon className="h-5 w-5 text-primary-600 dark:text-primary-300" />
                  <span className="truncate text-xs font-semibold text-slate-700 dark:text-slate-200">{category}</span>
                </Link>
              );
            })}
          </div>
        </section>
      ) : null}

      <section className="space-y-4">
        <div className="flex items-end justify-between gap-3">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            {featured.length > 0 ? 'Featured products' : 'Latest products'}
          </h2>
          <Link
            to="/shop"
            className="inline-flex items-center gap-1 text-xs font-semibold text-primary-600 hover:underline dark:text-primary-300"
          >
            View all
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {loading ? (
          <div className="flex justify-center py-16">
            <Spinner size="lg" />
          </div>
        ) : error ? (
          <p className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700 dark:border-rose-900 dark:bg-rose-950/50 dark:text-rose-200">
            {error}
          </p>
        ) : highlights.length === 0 ? (
          <p className="rounded-xl border border-dashed border-slate-300 p-8 text-center text-sm text-slate-500 dark:border-slate-700 dark:text-slate-400">
            No products yet.
          </p>
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {highlights.map((product) => (
              <ProductTile key={product._id} product={product} />
            ))}
          </div>
        )}
      </section>

      <section className="grid gap-4 sm:grid-cols-3">
        {[
          { title: 'Cash on delivery', text: 'Pay the courier when your order arrives.' },
          { title: 'Free shipping over 1,000 EGP', text: 'A flat fee below that, shown at checkout.' },
          { title: 'Cancel before it ships', text: 'Cancel any pending or confirmed order from your account.' },
        ].map((item) => (
          <div
            key={item.title}
            className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900"
          >
            <p className="text-sm font-bold text-slate-900 dark:text-white">{item.title}</p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{item.text}</p>
          </div>
        ))}
      </section>
    </div>
  );
}
