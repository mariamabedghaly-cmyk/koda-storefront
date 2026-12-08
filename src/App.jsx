import { BrowserRouter, Link } from 'react-router-dom';
import { Toaster } from 'sonner';
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { ToastProvider } from './context/ToastContext';
import AppRoutes from './routes/AppRoutes';
import Navbar from './components/layout/Navbar';
import Footer from './components/layout/Footer';

export default function App() {
  return (
    <ThemeProvider>
      <ToastProvider>
        <AuthProvider>
          <BrowserRouter>
            <div className="min-h-screen flex flex-col bg-slate-50 text-slate-800 dark:bg-slate-950 dark:text-slate-100">
              <Navbar />
              <Toaster position="top-right" richColors />

              <div className="bg-white border-b px-6 py-2 flex flex-wrap gap-4 text-xs font-semibold text-primary-600 dark:bg-slate-900 dark:border-slate-800 dark:text-primary-300">
                <Link to="/" className="hover:underline">Home</Link>
                <Link to="/shop" className="hover:underline">Shop</Link>
                <Link to="/cart" className="hover:underline">Cart</Link>
                <Link to="/wishlist" className="hover:underline">Wishlist</Link>
                <Link to="/checkout" className="hover:underline">Checkout</Link>
                <Link to="/orders" className="hover:underline">Orders</Link>
                <Link to="/profile" className="hover:underline">Profile</Link>
                <Link to="/login" className="hover:underline">Login</Link>
                <Link to="/register" className="hover:underline">Register</Link>
              </div>

              <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6">
                <AppRoutes />
              </main>

              <Footer />
            </div>
          </BrowserRouter>
        </AuthProvider>
      </ToastProvider>
    </ThemeProvider>
  );
}
