import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import {
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
  Clock,
  Eye,
  PackageCheck,
  RefreshCw,
  ShoppingBag,
  Truck,
  XCircle,
} from 'lucide-react';
import Button from '../components/common/Button';
import Modal from '../components/common/Modal';
import Spinner from '../components/common/Spinner';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'https://e-commerce-api-3wara.vercel.app';

const FILTERS = ['all', 'pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled'];

const CANCELLABLE_STATUSES = ['pending', 'confirmed'];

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
    return '';
  }

  return new Date(value).toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

function OrderStatusBadge({ status }) {
  const key = String(status || 'pending').toLowerCase();

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold capitalize ring-1 ring-inset ${
        STATUS_STYLES[key] || STATUS_STYLES.pending
      }`}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current" />
      {key}
    </span>
  );
}

export default function OrdersPage() {
  const navigate = useNavigate();
  const { token } = useAuth();
  const toast = useToast();

  const [orders, setOrders] = useState([]);
  const [meta, setMeta] = useState({ total: 0, currentPage: 1, totalPages: 1 });
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selected, setSelected] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [cancelTarget, setCancelTarget] = useState(null);
  const [cancelling, setCancelling] = useState(false);

  const loadOrders = useCallback(async () => {
    setLoading(true);
    setError('');

    try {
      const res = await axios.get(`${API_BASE_URL}/orders/my`, {
        params: { page, limit: 6, ...(status === 'all' ? {} : { status }) },
        headers: { Authorization: `Bearer ${token}` },
      });

      setOrders(res.data.orders || []);
      setMeta({
        total: res.data.total || 0,
        currentPage: res.data.currentPage || 1,
        totalPages: res.data.totalPages || 1,
      });
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Could not load your orders');
    } finally {
      setLoading(false);
    }
  }, [page, status, token]);

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  const openDetails = async (orderId) => {
    setDetailLoading(true);
    setSelected({ _id: orderId });

    try {
      const res = await axios.get(`${API_BASE_URL}/orders/my/${orderId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setSelected(res.data.order);
    } catch (requestError) {
      toast.error(requestError.response?.data?.message || 'Could not load that order');
      setSelected(null);
    } finally {
      setDetailLoading(false);
    }
  };

  const cancelOrder = async () => {
    if (!cancelTarget) {
      return;
    }

    setCancelling(true);

    try {
      await axios.patch(
        `${API_BASE_URL}/orders/my/${cancelTarget._id}/cancel`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      toast.success('Order cancelled');
      setCancelTarget(null);
      await loadOrders();
    } catch (requestError) {
      toast.error(requestError.response?.data?.message || 'Could not cancel this order');
    } finally {
      setCancelling(false);
    }
  };

  const changeFilter = (nextStatus) => {
    setStatus(nextStatus);
    setPage(1);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">My orders</h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Track every order, open the details, and cancel anything that has not shipped yet.
          </p>
        </div>
        <Button variant="outline" size="sm" icon={RefreshCw} onClick={loadOrders} disabled={loading}>
          Refresh
        </Button>
      </div>

      <div className="flex flex-wrap gap-2">
        {FILTERS.map((filter) => (
          <button
            key={filter}
            type="button"
            onClick={() => changeFilter(filter)}
            className={`rounded-full px-3 py-1.5 text-xs font-semibold capitalize transition-colors ${
              status === filter
                ? 'bg-primary-600 text-white'
                : 'bg-white text-slate-600 ring-1 ring-inset ring-slate-200 hover:bg-slate-50 dark:bg-slate-900 dark:text-slate-300 dark:ring-slate-700 dark:hover:bg-slate-800'
            }`}
          >
            {filter}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex min-h-[260px] items-center justify-center">
          <Spinner size="lg" />
        </div>
      ) : error ? (
        <div className="rounded-xl border border-rose-200 bg-rose-50 p-6 text-center dark:border-rose-900 dark:bg-rose-950/50">
          <AlertTriangle className="mx-auto h-8 w-8 text-rose-500" />
          <p className="mt-2 text-sm font-semibold text-rose-700 dark:text-rose-300">{error}</p>
          <Button className="mt-4" variant="outline" size="sm" onClick={loadOrders}>
            Try again
          </Button>
        </div>
      ) : !orders.length ? (
        <div className="rounded-xl border border-slate-200 bg-white p-10 text-center dark:border-slate-800 dark:bg-slate-900">
          <ShoppingBag className="mx-auto h-10 w-10 text-slate-300 dark:text-slate-600" />
          <h2 className="mt-4 text-lg font-bold text-slate-900 dark:text-white">No orders here yet</h2>
          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
            {status === 'all' ? 'You have not placed an order yet.' : `You have no ${status} orders.`}
          </p>
          <Link to="/shop">
            <Button className="mt-5">Start shopping</Button>
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {orders.map((order) => {
            const items = order.items || [];
            const extraItems = items.length - 2;

            return (
              <article
                key={order._id}
                className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5 dark:border-slate-800 dark:bg-slate-900"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="font-mono text-xs text-slate-400">{order._id}</p>
                    <p className="mt-1 text-sm font-semibold text-slate-800 dark:text-slate-100">
                      Placed on {formatDate(order.createdAt)}
                    </p>
                    <p className="mt-0.5 inline-flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                      <Truck className="h-3.5 w-3.5" />
                      {order.paymentMethod === 'cash' ? 'Cash on delivery' : order.paymentMethod}
                    </p>
                  </div>
                  <div className="flex flex-col items-end gap-2">
                    <OrderStatusBadge status={order.status} />
                    <p className="text-base font-bold text-slate-900 dark:text-white">
                      {formatPrice(order.totalPrice)}
                    </p>
                  </div>
                </div>

                <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3 dark:border-slate-800">
                  {items.slice(0, 2).map((item, index) => (
                    <span
                      key={`${order._id}-${index}`}
                      className="inline-flex items-center gap-2 rounded-lg bg-slate-50 px-2 py-1 text-xs text-slate-600 dark:bg-slate-800/60 dark:text-slate-300"
                    >
                      <PackageCheck className="h-3.5 w-3.5 text-slate-400" />
                      {item.name} x{item.quantity}
                    </span>
                  ))}
                  {extraItems > 0 ? (
                    <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                      +{extraItems} more
                    </span>
                  ) : null}
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-end gap-2">
                  <Button variant="outline" size="sm" icon={Eye} onClick={() => openDetails(order._id)}>
                    View details
                  </Button>
                  {CANCELLABLE_STATUSES.includes(order.status) ? (
                    <Button variant="danger" size="sm" icon={XCircle} onClick={() => setCancelTarget(order)}>
                      Cancel order
                    </Button>
                  ) : null}
                </div>
              </article>
            );
          })}
        </div>
      )}

      {meta.totalPages > 1 ? (
        <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm dark:border-slate-800 dark:bg-slate-900">
          <p className="text-slate-500 dark:text-slate-400">
            Page {meta.currentPage} of {meta.totalPages} ({meta.total} orders)
          </p>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              icon={ChevronLeft}
              disabled={meta.currentPage <= 1}
              onClick={() => setPage((current) => Math.max(current - 1, 1))}
            >
              Previous
            </Button>
            <Button
              variant="outline"
              size="sm"
              iconRight={ChevronRight}
              disabled={meta.currentPage >= meta.totalPages}
              onClick={() => setPage((current) => current + 1)}
            >
              Next
            </Button>
          </div>
        </div>
      ) : null}

      <Modal
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title="Order details"
        size="lg"
        footer={
          <>
            <Button variant="secondary" onClick={() => setSelected(null)}>
              Close
            </Button>
            {CANCELLABLE_STATUSES.includes(selected?.status) ? (
              <Button
                variant="danger"
                icon={XCircle}
                onClick={() => {
                  const target = selected;
                  setSelected(null);
                  setCancelTarget(target);
                }}
              >
                Cancel order
              </Button>
            ) : null}
          </>
        }
      >
        {detailLoading || !selected?.items ? (
          <div className="flex min-h-[160px] items-center justify-center">
            <Spinner size="md" />
          </div>
        ) : (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="font-mono text-xs text-slate-400">{selected._id}</p>
              <OrderStatusBadge status={selected.status} />
            </div>

            <ul className="divide-y divide-slate-200 rounded-lg border border-slate-200 dark:divide-slate-800 dark:border-slate-800">
              {selected.items.map((item, index) => (
                <li key={`${item.product}-${index}`} className="flex items-center justify-between gap-3 p-3">
                  <div className="min-w-0">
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

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-lg bg-slate-50 p-3 text-xs text-slate-600 dark:bg-slate-800/60 dark:text-slate-300">
                <p className="font-semibold uppercase tracking-wide text-slate-400">Shipping address</p>
                <p className="mt-1 font-semibold text-slate-800 dark:text-slate-100">
                  {selected.shippingAddress?.fullName}
                </p>
                <p>
                  {selected.shippingAddress?.address}, {selected.shippingAddress?.city}
                </p>
                <p>{selected.shippingAddress?.phone}</p>
              </div>
              <div className="rounded-lg bg-slate-50 p-3 text-xs text-slate-600 dark:bg-slate-800/60 dark:text-slate-300">
                <p className="font-semibold uppercase tracking-wide text-slate-400">Totals</p>
                <p className="mt-1 flex justify-between">
                  <span>Subtotal</span>
                  <span className="font-semibold">{formatPrice(selected.subtotal)}</span>
                </p>
                <p className="flex justify-between">
                  <span>Shipping</span>
                  <span className="font-semibold">
                    {selected.shippingFee ? formatPrice(selected.shippingFee) : 'Free'}
                  </span>
                </p>
                <p className="flex justify-between">
                  <span>Tax</span>
                  <span className="font-semibold">{formatPrice(selected.tax)}</span>
                </p>
                <p className="mt-1 flex justify-between border-t border-slate-200 pt-1 text-sm font-bold text-slate-900 dark:border-slate-700 dark:text-white">
                  <span>Total</span>
                  <span>{formatPrice(selected.totalPrice)}</span>
                </p>
              </div>
            </div>

            {selected.adminNote ? (
              <p className="rounded-lg border border-slate-200 p-3 text-xs text-slate-600 dark:border-slate-800 dark:text-slate-300">
                <span className="font-semibold">Note from the store: </span>
                {selected.adminNote}
              </p>
            ) : null}
          </div>
        )}
      </Modal>

      <Modal
        open={Boolean(cancelTarget)}
        onClose={() => (cancelling ? null : setCancelTarget(null))}
        title="Cancel this order?"
        description="The order is cancelled, stock is restored, and you get a cancellation email."
        footer={
          <>
            <Button variant="secondary" onClick={() => setCancelTarget(null)} disabled={cancelling}>
              Keep order
            </Button>
            <Button variant="danger" icon={XCircle} loading={cancelling} onClick={cancelOrder}>
              Cancel order
            </Button>
          </>
        }
      >
        <div className="flex items-start gap-3">
          <Clock className="mt-0.5 h-5 w-5 shrink-0 text-amber-500" />
          <div>
            <p className="text-sm text-slate-700 dark:text-slate-300">
              Order <span className="font-mono text-xs">{cancelTarget?._id}</span> will be cancelled.
            </p>
            <p className="mt-1 text-sm font-semibold text-slate-900 dark:text-white">
              {formatPrice(cancelTarget?.totalPrice)}
            </p>
            <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
              Cancelling cannot be undone. You can place the order again from your cart.
            </p>
          </div>
        </div>
      </Modal>
    </div>
  );
}
