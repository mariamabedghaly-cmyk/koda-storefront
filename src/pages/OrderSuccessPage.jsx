import { useEffect, useState } from 'react';
import { Link, Navigate, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import axios from 'axios';
import { ArrowRight, Banknote, CheckCircle2, Clock, Copy, MapPin, PackageCheck, ShoppingBag } from 'lucide-react';
import Button from '../components/common/Button';
import Spinner from '../components/common/Spinner';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'https://e-commerce-api-3wara.vercel.app';

const STATUS_STYLES = {
  pending: 'bg-amber-50 text-amber-700 ring-amber-200 dark:bg-amber-500/15 dark:text-amber-300 dark:ring-amber-500/30',
  confirmed: 'bg-sky-50 text-sky-700 ring-sky-200 dark:bg-sky-500/15 dark:text-sky-300 dark:ring-sky-500/30',
  processing: 'bg-indigo-50 text-indigo-700 ring-indigo-200 dark:bg-indigo-500/15 dark:text-indigo-300 dark:ring-indigo-500/30',
  shipped: 'bg-primary-50 text-primary-700 ring-primary-200 dark:bg-primary-500/15 dark:text-primary-300 dark:ring-primary-500/30',
  delivered: 'bg-emerald-50 text-emerald-700 ring-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-300 dark:ring-emerald-500/30',
  cancelled: 'bg-rose-50 text-rose-700 ring-rose-200 dark:bg-rose-500/15 dark:text-rose-300 dark:ring-rose-500/30',
  returned: 'bg-slate-100 text-slate-600 ring-slate-200 dark:bg-slate-700/40 dark:text-slate-300 dark:ring-slate-600',
};

function formatPrice(value) {
  return `${Number(value || 0).toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })} EGP`;
}

function formatDate(value) {
  if (!value) {
    return 'Just now';
  }

  return new Date(value).toLocaleString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export default function OrderSuccessPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { token } = useAuth();
  const toast = useToast();

  const orderIdFromQuery = searchParams.get('orderId') || searchParams.get('id');
  const [order, setOrder] = useState(location.state?.order || null);
  const [loading, setLoading] = useState(!location.state?.order && Boolean(orderIdFromQuery));

  useEffect(() => {
    if (order || !orderIdFromQuery) {
      return;
    }

    let active = true;

    const loadOrder = async () => {
      try {
        const res = await axios.get(`${API_BASE_URL}/orders/my/${orderIdFromQuery}`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        if (active) {
          setOrder(res.data.order);
        }
      } catch (error) {
        toast.error(error.response?.data?.message || 'Could not load that order');
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    loadOrder();

    return () => {
      active = false;
    };
  }, [orderIdFromQuery, token, order]);

  const copyTrackingId = async () => {
    try {
      await navigator.clipboard.writeText(order._id);
      toast.success('Tracking ID copied');
    } catch (error) {
      toast.error('Could not copy the tracking ID');
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[320px] items-center justify-center">
        <Spinner size="lg" />
      </div>
    );
  }

  if (!order) {
    return <Navigate to="/orders" replace />;
  }

  const status = order.status || 'pending';
  const statusTone = STATUS_STYLES[status] || STATUS_STYLES.pending;
  const items = order.items || [];

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 text-center sm:p-8 dark:border-slate-800 dark:bg-slate-900">
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-50 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-300">
          <CheckCircle2 className="h-8 w-8" />
        </span>
        <h1 className="mt-4 text-2xl font-extrabold text-slate-900 dark:text-white">Order placed successfully</h1>
        <p className="mx-auto mt-2 max-w-md text-sm text-slate-500 dark:text-slate-400">
          Thank you. We sent a confirmation email and the courier will call you before delivery. You pay cash when the
          order arrives.
        </p>

        <div className="mx-auto mt-5 flex max-w-sm flex-col items-center gap-2 rounded-xl border border-dashed border-slate-300 bg-slate-50 px-4 py-3 dark:border-slate-700 dark:bg-slate-800/60">
          <span className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
            Order tracking ID
          </span>
          <div className="flex items-center gap-2">
            <span className="font-mono text-sm font-bold text-slate-900 dark:text-white">{order._id}</span>
            <button
              type="button"
              onClick={copyTrackingId}
              aria-label="Copy tracking ID"
              className="rounded-md p-1 text-slate-400 transition-colors hover:bg-slate-200 hover:text-slate-700 dark:hover:bg-slate-700 dark:hover:text-slate-200"
            >
              <Copy className="h-3.5 w-3.5" />
            </button>
          </div>
          <span
            className={`mt-1 inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold capitalize ring-1 ring-inset ${statusTone}`}
          >
            <Clock className="h-3 w-3" />
            {status}
          </span>
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <Button onClick={() => navigate('/orders')} icon={PackageCheck}>
            Track my order
          </Button>
          <Link to="/shop">
            <Button variant="outline" iconRight={ArrowRight}>
              Continue shopping
            </Button>
          </Link>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <h2 className="inline-flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
            <MapPin className="h-4 w-4 text-primary-600 dark:text-primary-300" />
            Shipping to
          </h2>
          <p className="mt-2 text-sm font-semibold text-slate-800 dark:text-slate-100">
            {order.shippingAddress?.fullName}
          </p>
          <p className="text-sm text-slate-600 dark:text-slate-300">
            {order.shippingAddress?.address}, {order.shippingAddress?.city}, {order.shippingAddress?.country}
            {order.shippingAddress?.postalCode ? `, ${order.shippingAddress.postalCode}` : ''}
          </p>
          <p className="text-sm text-slate-500 dark:text-slate-400">{order.shippingAddress?.phone}</p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <h2 className="inline-flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
            <Banknote className="h-4 w-4 text-emerald-500" />
            Payment
          </h2>
          <p className="mt-2 text-sm font-semibold text-slate-800 dark:text-slate-100">Cash on delivery</p>
          <p className="text-sm capitalize text-slate-500 dark:text-slate-400">
            Payment status: {order.paymentStatus || 'pending'}
          </p>
          <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">Placed on {formatDate(order.createdAt)}</p>
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
        <h2 className="border-b border-slate-200 px-5 py-4 text-sm font-bold text-slate-900 dark:border-slate-800 dark:text-white">
          What you ordered
        </h2>
        <ul className="divide-y divide-slate-200 dark:divide-slate-800">
          {items.map((item, index) => (
            <li key={`${item.product}-${index}`} className="flex items-center gap-3 px-5 py-3">
              {item.image ? (
                <img
                  src={item.image}
                  alt={item.name}
                  className="h-12 w-12 rounded-lg border border-slate-200 object-cover dark:border-slate-700"
                />
              ) : (
                <span className="flex h-12 w-12 items-center justify-center rounded-lg bg-slate-100 dark:bg-slate-800">
                  <ShoppingBag className="h-5 w-5 text-slate-400" />
                </span>
              )}
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-slate-800 dark:text-slate-100">{item.name}</p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {item.quantity} x {formatPrice(item.price)}
                </p>
              </div>
              <p className="text-sm font-semibold text-slate-900 dark:text-white">
                {formatPrice(item.price * item.quantity)}
              </p>
            </li>
          ))}
        </ul>
        <dl className="space-y-2 border-t border-slate-200 px-5 py-4 text-sm dark:border-slate-800">
          <div className="flex items-center justify-between text-slate-600 dark:text-slate-300">
            <dt>Subtotal</dt>
            <dd className="font-semibold">{formatPrice(order.subtotal)}</dd>
          </div>
          <div className="flex items-center justify-between text-slate-600 dark:text-slate-300">
            <dt>Shipping</dt>
            <dd className="font-semibold">{order.shippingFee ? formatPrice(order.shippingFee) : 'Free'}</dd>
          </div>
          <div className="flex items-center justify-between text-slate-600 dark:text-slate-300">
            <dt>Tax (14%)</dt>
            <dd className="font-semibold">{formatPrice(order.tax)}</dd>
          </div>
          {order.discount ? (
            <div className="flex items-center justify-between text-emerald-600 dark:text-emerald-400">
              <dt>Discount</dt>
              <dd className="font-semibold">-{formatPrice(order.discount)}</dd>
            </div>
          ) : null}
          <div className="flex items-center justify-between border-t border-slate-200 pt-2 text-base font-bold text-slate-900 dark:border-slate-800 dark:text-white">
            <dt>Total to pay on delivery</dt>
            <dd>{formatPrice(order.totalPrice)}</dd>
          </div>
        </dl>
      </div>
    </div>
  );
}
