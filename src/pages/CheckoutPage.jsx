import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import {
  ArrowLeft,
  ArrowRight,
  Banknote,
  Check,
  MapPin,
  PackageCheck,
  ShieldCheck,
  ShoppingBag,
  Truck,
} from 'lucide-react';
import Button from '../components/common/Button';
import Input from '../components/common/Input';
import Spinner from '../components/common/Spinner';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'https://e-commerce-api-3wara.vercel.app';

const STEPS = [
  { id: 1, title: 'Shipping address', icon: MapPin },
  { id: 2, title: 'Payment method', icon: Banknote },
  { id: 3, title: 'Review and confirm', icon: PackageCheck },
];

const EMPTY_ADDRESS = {
  fullName: '',
  phone: '',
  country: 'Egypt',
  city: '',
  address: '',
  postalCode: '',
};

function formatPrice(value) {
  return `${Number(value || 0).toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })} EGP`;
}

export default function CheckoutPage() {
  const navigate = useNavigate();
  const { token, user } = useAuth();
  const toast = useToast();

  const [step, setStep] = useState(1);
  const [cart, setCart] = useState(null);
  const [loading, setLoading] = useState(true);
  const [placing, setPlacing] = useState(false);
  const [address, setAddress] = useState(EMPTY_ADDRESS);
  const [paymentMethod, setPaymentMethod] = useState('cash');
  const [customerNote, setCustomerNote] = useState('');
  const [errors, setErrors] = useState({});

  useEffect(() => {
    let active = true;

    const loadCart = async () => {
      try {
        const res = await axios.get(`${API_BASE_URL}/carts`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        if (active) {
          setCart(res.data);
        }
      } catch (error) {
        toast.error(error.response?.data?.message || 'Could not load your cart');
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    loadCart();

    return () => {
      active = false;
    };
  }, [token]);

  useEffect(() => {
    setAddress((current) => ({
      ...current,
      fullName: current.fullName || user?.username || '',
      phone: current.phone || user?.phone || '',
      country: current.country || 'Egypt',
    }));
  }, [user]);

  const items = cart?.items || [];
  const subtotal = cart?.subtotal || 0;
  const discount = cart?.discountAmount || 0;
  const shippingFee = subtotal >= 1000 ? 0 : 50;
  const tax = useMemo(() => Math.round(subtotal * 0.14 * 100) / 100, [subtotal]);
  const total = Math.max(subtotal - discount + shippingFee + tax, 0);

  const updateField = (field) => (event) => {
    setAddress((current) => ({ ...current, [field]: event.target.value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
  };

  const validateAddress = () => {
    const nextErrors = {};

    if (!address.fullName.trim()) {
      nextErrors.fullName = 'Full name is required';
    }

    if (!address.phone.trim()) {
      nextErrors.phone = 'Phone number is required';
    } else if (address.phone.trim().length < 8) {
      nextErrors.phone = 'Enter a valid phone number';
    }

    if (!address.country.trim()) {
      nextErrors.country = 'Country is required';
    }

    if (!address.city.trim()) {
      nextErrors.city = 'City is required';
    }

    if (!address.address.trim()) {
      nextErrors.address = 'Street address is required';
    }

    setErrors(nextErrors);

    return Object.keys(nextErrors).length === 0;
  };

  const goNext = () => {
    if (step === 1 && !validateAddress()) {
      return;
    }

    setStep((current) => Math.min(current + 1, STEPS.length));
  };

  const goBack = () => setStep((current) => Math.max(current - 1, 1));

  const placeOrder = async () => {
    setPlacing(true);

    try {
      const res = await axios.post(
        `${API_BASE_URL}/orders`,
        {
          shippingAddress: {
            fullName: address.fullName.trim(),
            phone: address.phone.trim(),
            country: address.country.trim(),
            city: address.city.trim(),
            address: address.address.trim(),
            postalCode: address.postalCode.trim(),
          },
          paymentMethod,
          customerNote: customerNote.trim(),
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      toast.success('Order placed successfully');
      navigate('/order-success', { replace: true, state: { order: res.data.order } });
    } catch (error) {
      toast.error(error.response?.data?.message || 'Could not place your order');
    } finally {
      setPlacing(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[320px] items-center justify-center">
        <Spinner size="lg" />
      </div>
    );
  }

  if (!items.length) {
    return (
      <div className="mx-auto max-w-lg rounded-xl border border-slate-200 bg-white p-10 text-center dark:border-slate-800 dark:bg-slate-900">
        <ShoppingBag className="mx-auto h-10 w-10 text-slate-300 dark:text-slate-600" />
        <h1 className="mt-4 text-xl font-bold text-slate-900 dark:text-white">Your cart is empty</h1>
        <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
          Add a few products before you head to checkout.
        </p>
        <Button className="mt-6" onClick={() => navigate('/shop')}>
          Browse products
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">Checkout</h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Three quick steps and your order is on its way.
          </p>
        </div>
        <Link
          to="/cart"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary-600 hover:underline dark:text-primary-300"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to cart
        </Link>
      </div>

      <ol className="grid gap-3 sm:grid-cols-3">
        {STEPS.map(({ id, title, icon: Icon }) => {
          const isDone = step > id;
          const isActive = step === id;

          return (
            <li
              key={id}
              className={`flex items-center gap-3 rounded-xl border p-4 ${
                isActive
                  ? 'border-primary-500 bg-primary-50 dark:border-primary-500/60 dark:bg-primary-500/10'
                  : 'border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900'
              }`}
            >
              <span
                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-bold ${
                  isDone
                    ? 'bg-emerald-500 text-white'
                    : isActive
                      ? 'bg-primary-600 text-white'
                      : 'bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400'
                }`}
              >
                {isDone ? <Check className="h-4 w-4" /> : id}
              </span>
              <div className="min-w-0">
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">Step {id}</p>
                <p className="truncate text-sm font-semibold text-slate-800 dark:text-slate-100">{title}</p>
              </div>
              <Icon className="ml-auto h-4 w-4 text-slate-300 dark:text-slate-600" />
            </li>
          );
        })}
      </ol>

      <div className="grid gap-6 lg:grid-cols-[1.6fr_1fr]">
        <div className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6 dark:border-slate-800 dark:bg-slate-900">
          {step === 1 ? (
            <div className="space-y-4">
              <div>
                <h2 className="text-base font-bold text-slate-900 dark:text-white">Where should we deliver?</h2>
                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                  We use this address for the delivery and the order confirmation email.
                </p>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <Input
                  label="Full name"
                  placeholder="Mariam Ghaly"
                  value={address.fullName}
                  onChange={updateField('fullName')}
                  error={errors.fullName}
                />
                <Input
                  label="Phone number"
                  placeholder="+20 115 253 6437"
                  value={address.phone}
                  onChange={updateField('phone')}
                  error={errors.phone}
                />
                <Input
                  label="Country"
                  placeholder="Egypt"
                  value={address.country}
                  onChange={updateField('country')}
                  error={errors.country}
                />
                <Input
                  label="City"
                  placeholder="Cairo"
                  value={address.city}
                  onChange={updateField('city')}
                  error={errors.city}
                />
                <Input
                  containerClassName="sm:col-span-2"
                  label="Street address"
                  placeholder="12 Road 9, Maadi"
                  value={address.address}
                  onChange={updateField('address')}
                  error={errors.address}
                />
                <Input
                  label="Postal code"
                  placeholder="11511"
                  hint="Optional"
                  value={address.postalCode}
                  onChange={updateField('postalCode')}
                />
              </div>
            </div>
          ) : null}

          {step === 2 ? (
            <div className="space-y-4">
              <div>
                <h2 className="text-base font-bold text-slate-900 dark:text-white">How would you like to pay?</h2>
                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                  Pay the courier in cash when your order arrives.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setPaymentMethod('cash')}
                className={`flex w-full items-start gap-3 rounded-xl border p-4 text-left transition-colors ${
                  paymentMethod === 'cash'
                    ? 'border-primary-500 bg-primary-50 dark:border-primary-500/60 dark:bg-primary-500/10'
                    : 'border-slate-200 hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-800/60'
                }`}
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-300">
                  <Banknote className="h-5 w-5" />
                </span>
                <span className="flex-1">
                  <span className="block text-sm font-semibold text-slate-900 dark:text-white">
                    Cash on delivery
                  </span>
                  <span className="mt-0.5 block text-xs text-slate-500 dark:text-slate-400">
                    Pay in cash when the courier hands over your order.
                  </span>
                </span>
                <span
                  className={`mt-1 flex h-5 w-5 items-center justify-center rounded-full border-2 ${
                    paymentMethod === 'cash'
                      ? 'border-primary-600 bg-primary-600 text-white'
                      : 'border-slate-300 dark:border-slate-600'
                  }`}
                >
                  {paymentMethod === 'cash' ? <Check className="h-3 w-3" /> : null}
                </span>
              </button>

              <div className="flex items-start gap-2 rounded-lg bg-slate-50 p-3 text-xs text-slate-500 dark:bg-slate-800/60 dark:text-slate-400">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
                Card payments are not available in this training build, so every order is cash on delivery.
              </div>
            </div>
          ) : null}

          {step === 3 ? (
            <div className="space-y-5">
              <div>
                <h2 className="text-base font-bold text-slate-900 dark:text-white">Check everything once more</h2>
                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                  Placing the order clears your cart and sends a confirmation email.
                </p>
              </div>

              <div className="rounded-lg border border-slate-200 p-4 dark:border-slate-800">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-400">Delivering to</h3>
                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    className="text-xs font-semibold text-primary-600 hover:underline dark:text-primary-300"
                  >
                    Edit
                  </button>
                </div>
                <p className="mt-2 text-sm font-semibold text-slate-900 dark:text-white">{address.fullName}</p>
                <p className="text-sm text-slate-600 dark:text-slate-300">
                  {address.address}, {address.city}, {address.country}
                  {address.postalCode ? `, ${address.postalCode}` : ''}
                </p>
                <p className="text-sm text-slate-500 dark:text-slate-400">{address.phone}</p>
              </div>

              <div className="rounded-lg border border-slate-200 p-4 dark:border-slate-800">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-400">Payment</h3>
                  <button
                    type="button"
                    onClick={() => setStep(2)}
                    className="text-xs font-semibold text-primary-600 hover:underline dark:text-primary-300"
                  >
                    Edit
                  </button>
                </div>
                <p className="mt-2 inline-flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-white">
                  <Banknote className="h-4 w-4 text-emerald-500" />
                  Cash on delivery
                </p>
              </div>

              <div>
                <label
                  htmlFor="customerNote"
                  className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300"
                >
                  Delivery note
                </label>
                <textarea
                  id="customerNote"
                  rows={3}
                  value={customerNote}
                  onChange={(event) => setCustomerNote(event.target.value)}
                  placeholder="Please call before delivery"
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800 placeholder:text-slate-400 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/30 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500"
                />
              </div>

              <ul className="divide-y divide-slate-200 rounded-lg border border-slate-200 dark:divide-slate-800 dark:border-slate-800">
                {items.map((item) => (
                  <li key={item._id || item.product} className="flex items-center gap-3 p-3">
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
            </div>
          ) : null}

          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-4 dark:border-slate-800">
            <Button variant="ghost" onClick={goBack} disabled={step === 1 || placing} icon={ArrowLeft}>
              Back
            </Button>

            {step < STEPS.length ? (
              <Button onClick={goNext} iconRight={ArrowRight}>
                Continue
              </Button>
            ) : (
              <Button onClick={placeOrder} loading={placing} icon={PackageCheck}>
                Place order
              </Button>
            )}
          </div>
        </div>

        <aside className="h-fit rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <h2 className="text-base font-bold text-slate-900 dark:text-white">Order summary</h2>

          <dl className="mt-4 space-y-2 text-sm">
            <div className="flex items-center justify-between text-slate-600 dark:text-slate-300">
              <dt>Subtotal ({cart?.itemCount || 0} items)</dt>
              <dd className="font-semibold">{formatPrice(subtotal)}</dd>
            </div>
            {discount > 0 ? (
              <div className="flex items-center justify-between text-emerald-600 dark:text-emerald-400">
                <dt>Discount</dt>
                <dd className="font-semibold">-{formatPrice(discount)}</dd>
              </div>
            ) : null}
            <div className="flex items-center justify-between text-slate-600 dark:text-slate-300">
              <dt className="inline-flex items-center gap-1.5">
                <Truck className="h-4 w-4" />
                Shipping
              </dt>
              <dd className="font-semibold">{shippingFee === 0 ? 'Free' : formatPrice(shippingFee)}</dd>
            </div>
            <div className="flex items-center justify-between text-slate-600 dark:text-slate-300">
              <dt>Tax (14%)</dt>
              <dd className="font-semibold">{formatPrice(tax)}</dd>
            </div>
            <div className="flex items-center justify-between border-t border-slate-200 pt-3 text-base font-bold text-slate-900 dark:border-slate-800 dark:text-white">
              <dt>Total</dt>
              <dd>{formatPrice(total)}</dd>
            </div>
          </dl>

          <p className="mt-4 text-xs text-slate-500 dark:text-slate-400">
            Shipping is free on orders above 1,000 EGP. The final total is confirmed by the server when you place the
            order.
          </p>
        </aside>
      </div>
    </div>
  );
}
