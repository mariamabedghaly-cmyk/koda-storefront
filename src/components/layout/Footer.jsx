import { Link } from 'react-router-dom';
import { Zap } from 'lucide-react';

const LINK = 'text-xs text-slate-500 transition-colors hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-100';

export default function Footer() {
  return (
    <footer className="mt-10 border-t border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-950">
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-6 px-4 py-8 sm:px-6 md:flex-row md:items-start md:justify-between">
        <div className="max-w-sm">
          <div className="flex items-center gap-2 text-primary-600 dark:text-primary-300">
            <Zap className="h-5 w-5 stroke-[2.2]" />
            <span className="text-sm font-bold tracking-tight">Koda Store</span>
          </div>
          <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
            An online store built by the Koda team: browse, order and track everything from one account.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-8 sm:grid-cols-3">
          <div className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">Shop</p>
            <p>
              <Link to="/shop" className={LINK}>
                All products
              </Link>
            </p>
            <p>
              <Link to="/wishlist" className={LINK}>
                Wishlist
              </Link>
            </p>
          </div>

          <div className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">Account</p>
            <p>
              <Link to="/orders" className={LINK}>
                My orders
              </Link>
            </p>
            <p>
              <Link to="/profile" className={LINK}>
                Profile
              </Link>
            </p>
          </div>

          <div className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">Help</p>
            <p>
              <Link to="/cart" className={LINK}>
                Your cart
              </Link>
            </p>
            <p>
              <Link to="/login" className={LINK}>
                Sign in
              </Link>
            </p>
          </div>
        </div>
      </div>

      <div className="border-t border-slate-100 px-4 py-4 text-center text-xs text-slate-400 sm:px-6 dark:border-slate-800">
        © {new Date().getFullYear()} Koda Store. All prices in EGP.
      </div>
    </footer>
  );
}
