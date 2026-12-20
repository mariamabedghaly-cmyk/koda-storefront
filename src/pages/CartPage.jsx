import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Minus, Plus, ShoppingBag, Ticket, Trash2, X } from 'lucide-react';
import Button from '../components/common/Button';
import Spinner from '../components/common/Spinner';
import { API } from '../API';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

function formatPrice(value) {
  return `${Number(value || 0).toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })} EGP`;
}

export default function CartPage() {
  const navigate = useNavigate();
  const { token } = useAuth();
  const toast = useToast();

  const [cart, setCart] = useState(null);
  const [loading, setLoading] = useState(true);
  const [busyKey, setBusyKey] = useState('');
  const [couponCode, setCouponCode] = useState('');
  const [couponBusy, setCouponBusy] = useState(false);

  const loadCart = useCallback(async () => {
    if (!token) {
      setLoading(false);
      return;
    }

    try {
      const response = await API.get('/carts');
      setCart(response.data);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Could not load your cart');
    } finally {
      setLoading(false);
    }
  }, [token, toast]);

  useEffect(() => {
    loadCart();
  }, [loadCart]);

  const items = cart?.items || [];
  const subtotal = Number(cart?.subtotal) || 0;
  const discount = Number(cart?.discountAmount) || 0;
  const total = Number(cart?.total) || 0;

  const changeQuantity = async (item, quantity) => {
    const productId = item.product?._id || item.product;

    if (quantity < 1) {
      await removeItem(item);
      return;
    }

    setBusyKey(productId);

    try {
      const response = await API.patch('/carts/items', { productId, quantity });
      setCart(response.data);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Could not update that item');
    } finally {
      setBusyKey('');
    }
  };

  const removeItem = async (item) => {
    const productId = item.product?._id || item.product;
    setBusyKey(productId);

    try {
      const response = await API.delete(`/carts/items/${productId}`);
      setCart(response.data);
      toast.success('Item removed');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Could not remove that item');
    } finally {
      setBusyKey('');
    }
  };

  const clearCart = async () => {
    if (!window.confirm('Remove everything from your cart?')) {
      return;
    }

    setBusyKey('clear');

    try {
      const response = await API.delete('/carts/clear');
      setCart(response.data);
      toast.success('Cart cleared');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Could not clear your cart');
    } finally {
      setBusyKey('');
    }
  };

  const applyCoupon = async (event) => {
    event.preventDefault();

    if (!couponCode.trim()) {
      return;
    }

    setCouponBusy(true);

    try {
      const response = await API.post('/carts/coupon', { code: couponCode.trim() });
      setCart(response.data);
      setCouponCode('');
      toast.success('Coupon applied');
    } catch (error) {
      toast.error(error.response?.data?.message || 'That coupon is not valid');
    } finally {
      setCouponBusy(false);
    }
  };

  const removeCoupon = async () => {
    setCouponBusy(true);

    try {
      const response = await API.delete('/carts/coupon');
      setCart(response.data);
      toast.success('Coupon removed');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Could not remove the coupon');
    } finally {
      setCouponBusy(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[320px] items-center justify-center">
        <Spinner size="lg" />
      </div>
    );
  }

  if (!token) {
    return (
      <div className="mx-auto max-w-lg rounded-xl border border-slate-200 bg-white p-10 text-center dark:border-slate-800 dark:bg-slate-900">
        <ShoppingBag className="mx-auto h-10 w-10 text-slate-300 dark:text-slate-600" />
        <h1 className="mt-4 text-xl font-bold text-slate-900 dark:text-white">Sign in to see your cart</h1>
        <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
          Your cart follows your account, so sign in and it will be waiting here.
        </p>
        <Button className="mt-6" onClick={() => navigate('/login', { state: { from: '/cart' } })}>
          Sign in
        </Button>
      </div>
    );
  }

  if (!items.length) {
    return (
      <div className="mx-auto max-w-lg rounded-xl border border-slate-200 bg-white p-10 text-center dark:border-slate-800 dark:bg-slate-900">
        <ShoppingBag className="mx-auto h-10 w-10 text-slate-300 dark:text-slate-600" />
        <h1 className="mt-4 text-xl font-bold text-slate-900 dark:text-white">Your cart is empty</h1>
        <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
          Add a product and it will show up here right away.
        </p>
        <Link to="/shop">
          <Button className="mt-6">Browse products</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">Your cart</h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            {cart?.itemCount || 0} items ready to check out.
          </p>
        </div>
        <Button variant="ghost" size="sm" icon={Trash2} onClick={clearCart} disabled={busyKey === 'clear'}>
          Clear cart
        </Button>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.6fr_1fr]">
        <ul className="divide-y divide-slate-200 rounded-xl border border-slate-200 bg-white dark:divide-slate-800 dark:border-slate-800 dark:bg-slate-900">
          {items.map((item) => {
            const productId = item.product?._id || item.product;
            const lineTotal = Number(item.price) * Number(item.quantity);

            return (
              <li key={item._id || productId} className="flex flex-wrap items-center gap-4 p-4 sm:flex-nowrap">
                {item.image ? (
                  <img
                    src={item.image}
                    alt={item.name}
                    className="h-20 w-20 shrink-0 rounded-lg border border-slate-200 object-cover dark:border-slate-700"
                  />
                ) : (
                  <span className="flex h-20 w-20 shrink-0 items-center justify-center rounded-lg bg-slate-100 dark:bg-slate-800">
                    <ShoppingBag className="h-6 w-6 text-slate-400" />
                  </span>
                )}

                <div className="min-w-0 flex-1">
                  <Link
                    to={`/products/${productId}`}
                    className="truncate text-sm font-semibold text-slate-800 hover:underline dark:text-slate-100"
                  >
                    {item.name}
                  </Link>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                    {formatPrice(item.price)} each
                  </p>
                </div>

                <div className="flex items-center rounded-lg border border-slate-200 dark:border-slate-700">
                  <button
                    type="button"
                    onClick={() => changeQuantity(item, Number(item.quantity) - 1)}
                    disabled={busyKey === productId}
                    aria-label={`Decrease quantity of ${item.name}`}
                    className="p-2 text-slate-600 disabled:opacity-40 dark:text-slate-300"
                  >
                    <Minus className="h-4 w-4" />
                  </button>
                  <span className="min-w-8 text-center text-sm font-semibold text-slate-800 dark:text-slate-100">
                    {item.quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => changeQuantity(item, Number(item.quantity) + 1)}
                    disabled={busyKey === productId}
                    aria-label={`Increase quantity of ${item.name}`}
                    className="p-2 text-slate-600 disabled:opacity-40 dark:text-slate-300"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>

                <p className="w-24 text-end text-sm font-bold text-slate-900 dark:text-white">
                  {formatPrice(lineTotal)}
                </p>

                <button
                  type="button"
                  onClick={() => removeItem(item)}
                  disabled={busyKey === productId}
                  aria-label={`Remove ${item.name}`}
                  className="rounded-lg p-2 text-slate-400 transition-colors hover:bg-rose-50 hover:text-rose-600 disabled:opacity-40 dark:hover:bg-rose-500/10"
                >
                  <X className="h-4 w-4" />
                </button>
              </li>
            );
          })}
        </ul>

        <aside className="h-fit space-y-4 rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <h2 className="text-base font-bold text-slate-900 dark:text-white">Order summary</h2>

          <dl className="space-y-2 text-sm">
            <div className="flex items-center justify-between text-slate-600 dark:text-slate-300">
              <dt>Subtotal</dt>
              <dd className="font-semibold">{formatPrice(subtotal)}</dd>
            </div>
            {discount > 0 ? (
              <div className="flex items-center justify-between text-emerald-600 dark:text-emerald-400">
                <dt>Coupon discount</dt>
                <dd className="font-semibold">-{formatPrice(discount)}</dd>
              </div>
            ) : null}
            <div className="flex items-center justify-between border-t border-slate-200 pt-3 text-base font-bold text-slate-900 dark:border-slate-800 dark:text-white">
              <dt>Cart total</dt>
              <dd>{formatPrice(total)}</dd>
            </div>
          </dl>

          <form onSubmit={applyCoupon} className="space-y-2">
            <label htmlFor="coupon" className="block text-xs font-semibold uppercase tracking-wide text-slate-400">
              Coupon
            </label>
            <div className="flex gap-2">
              <input
                id="coupon"
                type="text"
                value={couponCode}
                onChange={(event) => setCouponCode(event.target.value)}
                placeholder="SAVE10"
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800 placeholder:text-slate-400 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/30 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              />
              <Button type="submit" size="sm" icon={Ticket} loading={couponBusy}>
                Apply
              </Button>
            </div>
          </form>

          {cart?.coupon?.code ? (
            <p className="flex items-center justify-between rounded-lg bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300">
              {cart.coupon.code}
              <button type="button" onClick={removeCoupon} disabled={couponBusy} className="underline">
                Remove
              </button>
            </p>
          ) : null}

          <Button fullWidth iconRight={ArrowRight} onClick={() => navigate('/checkout')}>
            Checkout
          </Button>

          <p className="text-xs text-slate-500 dark:text-slate-400">
            Shipping and tax are added at checkout, and the server confirms the final total there.
          </p>
        </aside>
      </div>
    </div>
  );
}
