
import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import {
  ShoppingCart,
  Trash2,
  Plus,
  Minus,
  Tag,
  ArrowLeft,
  ShoppingBag,
} from 'lucide-react';

import CartDrawer from '../components/cart/CartDrawer';

const API_URL =
  import.meta.env.VITE_API_BASE_URL ||
  'https://e-commerce-api-3wara.vercel.app';

export default function CartPage() {
  const navigate = useNavigate();

  const [cart, setCart] = useState(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [couponCode, setCouponCode] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [drawerOpen, setDrawerOpen] = useState(false);

  const token = localStorage.getItem('token');

  const getHeaders = () => ({
    Authorization: `Bearer ${localStorage.getItem('token')}`,
  });

  const fetchCart = useCallback(async () => {
    const currentToken = localStorage.getItem('token');

    if (!currentToken) {
      setError('Please login to view your cart.');
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError('');

      const response = await axios.get(`${API_URL}/carts`, {
        headers: {
          Authorization: `Bearer ${currentToken}`,
        },
      });

      setCart(response.data);
    } catch (err) {
      setError(
        err.response?.data?.message || 'Failed to load your cart.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCart();
  }, [fetchCart]);

  const runCartAction = async (action, successMessage) => {
    try {
      setActionLoading(true);
      setError('');
      setMessage('');

      await action();
      await fetchCart();

      if (successMessage) {
        setMessage(successMessage);
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Something went wrong. Please try again.'
      );
    } finally {
      setActionLoading(false);
    }
  };

  const getProductId = (item) => {
    if (typeof item.product === 'string') {
      return item.product;
    }

    return item.product?._id || item._id;
  };

  const updateQuantity = async (item, newQuantity) => {
    if (newQuantity < 1) return;

    await runCartAction(
      () =>
        axios.patch(
          `${API_URL}/carts/items`,
          {
            productId: getProductId(item),
            quantity: newQuantity,
          },
          { headers: getHeaders() }
        ),
      'Cart updated successfully.'
    );
  };

  const removeItem = async (item) => {
    await runCartAction(
      () =>
        axios.delete(
          `${API_URL}/carts/items/${getProductId(item)}`,
          { headers: getHeaders() }
        ),
      'Item removed from cart.'
    );
  };

  const applyCoupon = async (e) => {
    e.preventDefault();

    if (!couponCode.trim()) {
      setError('Please enter a coupon code.');
      return;
    }

    await runCartAction(
      () =>
        axios.post(
          `${API_URL}/carts/coupon`,
          { code: couponCode.trim().toUpperCase() },
          { headers: getHeaders() }
        ),
      'Coupon applied successfully.'
    );

    setCouponCode('');
  };

  const removeCoupon = async () => {
    await runCartAction(
      () =>
        axios.delete(`${API_URL}/carts/coupon`, {
          headers: getHeaders(),
        }),
      'Coupon removed successfully.'
    );
  };

  const clearCart = async () => {
    if (!window.confirm('Are you sure you want to clear your cart?')) {
      return;
    }

    await runCartAction(
      () =>
        axios.delete(`${API_URL}/carts/clear`, {
          headers: getHeaders(),
        }),
      'Your cart has been cleared.'
    );
  };

  const formatPrice = (price) =>
    `EGP ${Number(price || 0).toFixed(2)}`;

  if (loading) {
    return (
      <div className="min-h-[50vh] flex items-center justify-center">
        <p className="text-gray-500 text-lg">Loading your cart...</p>
      </div>
    );
  }

  if (!token) {
    return (
      <div className="min-h-[55vh] flex flex-col items-center justify-center gap-4 p-8">
        <ShoppingCart size={48} className="text-gray-400" />
        <h2 className="text-2xl font-bold">Your cart is waiting</h2>
        <p className="text-gray-500">
          Please login to view your shopping cart.
        </p>
        <Link
          to="/login"
          className="bg-indigo-600 text-white px-6 py-3 rounded-lg hover:bg-indigo-700"
        >
          Login
        </Link>
      </div>
    );
  }

  const items = cart?.items || [];

  return (
    <div className="max-w-6xl mx-auto px-4 py-10">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">
            Shopping Cart
          </h1>
          <p className="text-gray-500 mt-2">
            {cart?.itemCount || 0} item(s) in your cart
          </p>
        </div>

        <button
          onClick={() => setDrawerOpen(true)}
          className="border rounded-lg px-4 py-2 flex items-center gap-2 hover:bg-gray-50"
        >
          <ShoppingBag size={18} />
          Quick Cart
        </button>
      </div>

      {error && (
        <div role="alert" className="mb-5 rounded-lg bg-red-50 p-4 text-red-600">
          {error}
        </div>
      )}

      {message && (
        <div role="status" className="mb-5 rounded-lg bg-green-50 p-4 text-green-700">
          {message}
        </div>
      )}

      {items.length === 0 ? (
        <div className="text-center py-20 border rounded-xl bg-white">
          <ShoppingCart size={52} className="mx-auto text-gray-300 mb-4" />
          <h2 className="text-xl font-semibold mb-2">
            Your cart is empty
          </h2>
          <p className="text-gray-500 mb-6">
            Looks like you haven't added anything yet.
          </p>
          <Link
            to="/shop"
            className="inline-flex items-center gap-2 bg-indigo-600 text-white px-6 py-3 rounded-lg hover:bg-indigo-700"
          >
            Continue Shopping
            <ArrowLeft size={18} />
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <section className="lg:col-span-2 space-y-4">
            {items.map((item) => (
              <div
                key={item._id || getProductId(item)}
                className="bg-white border rounded-xl p-4 flex flex-col sm:flex-row gap-5"
              >
                <img
                  src={item.image}
                  alt={item.name}
                  className="w-full sm:w-28 h-28 object-contain rounded-lg bg-gray-50"
                />

                <div className="flex-1">
                  <h3 className="font-semibold text-lg text-gray-900">
                    {item.name}
                  </h3>

                  <p className="text-indigo-600 font-bold mt-2">
                    {formatPrice(item.price)}
                  </p>

                  <div className="flex flex-wrap items-center justify-between gap-4 mt-4">
                    <div className="flex items-center border rounded-lg">
                      <button
                        onClick={() =>
                          updateQuantity(item, item.quantity - 1)
                        }
                        disabled={actionLoading || item.quantity <= 1}
                        aria-label="Decrease quantity"
                        className="p-2 hover:bg-gray-100 disabled:opacity-40"
                      >
                        <Minus size={16} />
                      </button>

                      <span className="px-4 font-medium">
                        {item.quantity}
                      </span>

                      <button
                        onClick={() =>
                          updateQuantity(item, item.quantity + 1)
                        }
                        disabled={actionLoading}
                        aria-label="Increase quantity"
                        className="p-2 hover:bg-gray-100 disabled:opacity-40"
                      >
                        <Plus size={16} />
                      </button>
                    </div>

                    <button
                      onClick={() => removeItem(item)}
                      disabled={actionLoading}
                      className="flex items-center gap-2 text-red-600 hover:text-red-700 disabled:opacity-50"
                    >
                      <Trash2 size={17} />
                      Remove
                    </button>
                  </div>
                </div>

                <div className="sm:text-right font-semibold">
                  {formatPrice(item.price * item.quantity)}
                </div>
              </div>
            ))}

            <button
              onClick={clearCart}
              disabled={actionLoading}
              className="text-red-600 hover:text-red-700 flex items-center gap-2 disabled:opacity-50"
            >
              <Trash2 size={17} />
              Clear Cart
            </button>
          </section>

          <aside className="bg-white border rounded-xl p-6 h-fit">
            <h2 className="text-xl font-bold mb-6">Order Summary</h2>

            <form onSubmit={applyCoupon} className="mb-6">
              <label className="block text-sm font-medium mb-2">
                Coupon Code
              </label>

              <div className="flex gap-2">
                <input
                  type="text"
                  value={couponCode}
                  onChange={(e) => setCouponCode(e.target.value)}
                  placeholder="Enter coupon"
                  className="min-w-0 flex-1 border rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-indigo-500"
                />

                <button
                  type="submit"
                  disabled={actionLoading}
                  className="bg-indigo-600 text-white px-4 rounded-lg hover:bg-indigo-700 disabled:opacity-50"
                >
                  Apply
                </button>
              </div>
            </form>

            {cart?.coupon && (
              <div className="flex items-center justify-between bg-green-50 rounded-lg p-3 mb-5">
                <div className="flex items-center gap-2 text-green-700">
                  <Tag size={17} />
                  <span className="font-medium">{cart.coupon}</span>
                </div>

                <button
                  onClick={removeCoupon}
                  disabled={actionLoading}
                  className="text-sm text-red-600 hover:underline"
                >
                  Remove
                </button>
              </div>
            )}

            <div className="space-y-3 border-b pb-5">
              <div className="flex justify-between text-gray-600">
                <span>Subtotal</span>
                <span>{formatPrice(cart?.subtotal)}</span>
              </div>

              <div className="flex justify-between text-green-600">
                <span>Discount</span>
                <span>- {formatPrice(cart?.discountAmount)}</span>
              </div>
            </div>

            <div className="flex justify-between text-xl font-bold py-5">
              <span>Total</span>
              <span className="text-indigo-600">
                {formatPrice(cart?.total)}
              </span>
            </div>

            <button
              onClick={() => navigate('/checkout')}
              disabled={actionLoading || items.length === 0}
              className="w-full bg-indigo-600 text-white py-3 rounded-lg font-semibold hover:bg-indigo-700 disabled:opacity-50"
            >
              Proceed to Checkout
            </button>

            <Link
              to="/shop"
              className="block text-center text-gray-500 hover:text-indigo-600 mt-4"
            >
              Continue Shopping
            </Link>
          </aside>
        </div>
      )}

      <CartDrawer
        isOpen={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        cart={cart}
        onUpdateQuantity={updateQuantity}
        onRemoveItem={removeItem}
        onCheckout={() => navigate('/checkout')}
        actionLoading={actionLoading}
      />
    </div>
  );
}
