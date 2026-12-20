import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { Heart, LogOut, Moon, Package, ShoppingBag, ShoppingCart, Sun, User, Zap } from 'lucide-react';
import { API } from '../../API';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';

const LINK_BASE =
  'rounded-lg px-3 py-2 text-sm font-medium transition-colors text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white';

export default function Navbar() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { token, user, logout } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const [cartCount, setCartCount] = useState(0);

  useEffect(() => {
    if (!token) {
      setCartCount(0);
      return undefined;
    }

    let active = true;

    API.get('/carts')
      .then((response) => {
        if (active) {
          setCartCount(Number(response.data?.itemCount) || 0);
        }
      })
      .catch(() => {
        if (active) {
          setCartCount(0);
        }
      });

    return () => {
      active = false;
    };
  }, [token, pathname]);

  const handleLogout = () => {
    logout();
    navigate('/', { replace: true });
  };

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/90 backdrop-blur dark:border-slate-800 dark:bg-slate-950/90">
      <div className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
        <Link to="/" className="flex shrink-0 items-center gap-2 text-primary-600 dark:text-primary-300">
          <Zap className="h-6 w-6 stroke-[2.2]" />
          <span className="text-lg font-bold tracking-tight">Koda Store</span>
        </Link>

        <nav className="hidden items-center gap-1 sm:flex">
          <NavLink to="/shop" className={LINK_BASE}>
            Shop
          </NavLink>
          <NavLink to="/wishlist" className={LINK_BASE}>
            Wishlist
          </NavLink>
          <NavLink to="/orders" className={LINK_BASE}>
            Orders
          </NavLink>
        </nav>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
            className="rounded-lg p-2 text-slate-500 transition-colors hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
          >
            {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>

          <Link
            to="/wishlist"
            aria-label="Wishlist"
            className="rounded-lg p-2 text-slate-500 transition-colors hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800 sm:hidden"
          >
            <Heart className="h-4 w-4" />
          </Link>

          <Link
            to="/cart"
            aria-label="Cart"
            className="relative rounded-lg p-2 text-slate-500 transition-colors hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
          >
            <ShoppingCart className="h-5 w-5" />
            {cartCount > 0 ? (
              <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-primary-600 px-1 text-[10px] font-bold text-white">
                {cartCount}
              </span>
            ) : null}
          </Link>

          {token ? (
            <>
              <Link
                to="/orders"
                aria-label="Orders"
                className="rounded-lg p-2 text-slate-500 transition-colors hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800 sm:hidden"
              >
                <Package className="h-4 w-4" />
              </Link>
              <Link
                to="/profile"
                className="hidden items-center gap-2 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800 sm:flex"
              >
                <User className="h-3.5 w-3.5" />
                {user?.username || 'Profile'}
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                aria-label="Sign out"
                className="rounded-lg p-2 text-slate-500 transition-colors hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </>
          ) : (
            <Link to="/login">
              <span className="inline-flex items-center gap-1.5 rounded-lg bg-primary-600 px-3 py-2 text-xs font-semibold text-white hover:bg-primary-700">
                <User className="h-3.5 w-3.5" />
                Sign in
              </span>
            </Link>
          )}
        </div>
      </div>

      <nav className="flex items-center gap-1 overflow-x-auto border-t border-slate-100 px-4 py-1.5 sm:hidden dark:border-slate-800">
        <NavLink to="/shop" className={LINK_BASE}>
          Shop
        </NavLink>
        <NavLink to="/wishlist" className={LINK_BASE}>
          Wishlist
        </NavLink>
        <NavLink to="/orders" className={LINK_BASE}>
          Orders
        </NavLink>
        <NavLink to="/profile" className={LINK_BASE}>
          Profile
        </NavLink>
      </nav>
    </header>
  );
}
