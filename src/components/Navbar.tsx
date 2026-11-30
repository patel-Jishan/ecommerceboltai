import { useEffect, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Search, Heart, ShoppingBag, User, Menu, X, ChevronDown } from 'lucide-react';
import { catalogApi } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useDebounce } from '../hooks/useUi';
import type { Category, Product } from '../lib/types';
import { formatINR, effectivePrice } from '../lib/utils';

export default function Navbar({ announcement }: { announcement: string | null }) {
  const { session, profile } = useAuth();
  const { count, setCartOpen, wishlistIds } = useCart();
  const [cats, setCats] = useState<Category[]>([]);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [q, setQ] = useState('');
  const dq = useDebounce(q, 250);
  const [results, setResults] = useState<Product[]>([]);
  const navigate = useNavigate();

  useEffect(() => {
    catalogApi.categories().then(setCats).catch(() => {});
  }, []);

  useEffect(() => {
    if (!dq.trim()) {
      setResults([]);
      return;
    }
    catalogApi.products({ search: dq.trim(), limit: 6 }).then(setResults).catch(() => {});
  }, [dq]);

  const navLink = ({ isActive }: { isActive: boolean }) =>
    cnOrNull('text-sm font-semibold hover-underline', isActive && 'text-accent');

  return (
    <header className="sticky top-0 z-40">
      {announcement && (
        <div className="bg-ink px-4 py-2 text-center text-[11px] font-semibold uppercase tracking-widest2 text-paper">
          {announcement}
        </div>
      )}
      <div className="border-b border-line bg-paper/90 backdrop-blur-xl">
        <div className="container-x flex h-16 items-center justify-between gap-4">
          <div className="flex items-center gap-10">
            <Link to="/" className="font-display text-xl font-extrabold tracking-tight">
              NEXORA<span className="text-accent">.</span>
            </Link>
            <nav className="hidden items-center gap-7 lg:flex">
              <NavLink to="/shop" className={navLink}>
                Shop All
              </NavLink>
              <div className="group relative">
                <button className="flex items-center gap-1 text-sm font-semibold">
                  Categories <ChevronDown size={14} />
                </button>
                <div className="invisible absolute left-1/2 top-full z-50 w-[560px] -translate-x-1/2 pt-4 opacity-0 transition-all group-hover:visible group-hover:opacity-100">
                  <div className="grid grid-cols-3 gap-1 rounded-3xl border border-line bg-white p-4 shadow-lift">
                    {cats.slice(0, 9).map((c) => (
                      <Link
                        key={c.id}
                        to={`/shop?category=${c.slug}`}
                        className="rounded-2xl px-4 py-2.5 text-sm font-semibold transition hover:bg-paper hover:text-accent"
                      >
                        {c.name}
                      </Link>
                    ))}
                    <Link to="/shop" className="rounded-2xl px-4 py-2.5 text-sm font-bold text-accent">
                      View all
                    </Link>
                  </div>
                </div>
              </div>
              <NavLink to="/shop?deals=true" className={navLink}>
                Deals
              </NavLink>
              <NavLink to="/about" className={navLink}>
                About
              </NavLink>
              <NavLink to="/contact" className={navLink}>
                Contact
              </NavLink>
            </nav>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              onClick={() => setSearchOpen((v) => !v)}
              aria-label="Search"
              className="grid h-10 w-10 place-items-center rounded-full transition hover:bg-ink/5"
            >
              <Search size={19} strokeWidth={2.2} />
            </button>
            <Link to="/wishlist" aria-label="Wishlist" className="relative grid h-10 w-10 place-items-center rounded-full transition hover:bg-ink/5">
              <Heart size={19} strokeWidth={2.2} />
              {wishlistIds.size > 0 && (
                <span className="absolute right-0.5 top-0.5 grid h-4 min-w-4 place-items-center rounded-full bg-accent px-1 text-[10px] font-bold text-white">
                  {wishlistIds.size}
                </span>
              )}
            </Link>
            <button
              onClick={() => (session ? navigate('/account') : navigate('/login'))}
              aria-label="Account"
              className="grid h-10 w-10 place-items-center rounded-full transition hover:bg-ink/5"
            >
              <User size={19} strokeWidth={2.2} />
            </button>
            <button
              onClick={() => setCartOpen(true)}
              aria-label="Cart"
              className="relative grid h-10 w-10 place-items-center rounded-full transition hover:bg-ink/5"
            >
              <ShoppingBag size={19} strokeWidth={2.2} />
              {count > 0 && (
                <motion.span
                  key={count}
                  initial={{ scale: 0.5 }}
                  animate={{ scale: 1 }}
                  className="absolute right-0.5 top-0.5 grid h-4 min-w-4 place-items-center rounded-full bg-accent px-1 text-[10px] font-bold text-white"
                >
                  {count}
                </motion.span>
              )}
            </button>
            <button
              onClick={() => setMobileOpen(true)}
              aria-label="Menu"
              className="grid h-10 w-10 place-items-center rounded-full transition hover:bg-ink/5 lg:hidden"
            >
              <Menu size={20} />
            </button>
          </div>
        </div>

        <AnimatePresence>
          {searchOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden border-t border-line bg-white"
            >
              <div className="container-x py-4">
                <div className="relative mx-auto max-w-2xl">
                  <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-smoke" />
                  <input
                    autoFocus
                    value={q}
                    onChange={(e) => setQ(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && q.trim()) {
                        navigate(`/search?q=${encodeURIComponent(q.trim())}`);
                        setSearchOpen(false);
                      }
                    }}
                    placeholder="Search products, brands…"
                    className="w-full rounded-full border border-line bg-paper py-3 pl-11 pr-4 text-sm outline-none focus:border-ink"
                  />
                  {results.length > 0 && (
                    <div className="absolute inset-x-0 top-full z-50 mt-2 overflow-hidden rounded-3xl border border-line bg-white shadow-lift">
                      {results.map((r) => (
                        <Link
                          key={r.id}
                          to={`/product/${r.slug}`}
                          onClick={() => setSearchOpen(false)}
                          className="flex items-center gap-3 px-4 py-3 transition hover:bg-paper"
                        >
                          <img src={r.images[0]} alt="" className="h-11 w-11 rounded-xl object-cover" />
                          <div className="min-w-0">
                            <p className="truncate text-sm font-semibold">{r.name}</p>
                            <p className="text-xs text-smoke">{formatINR(effectivePrice(r))}</p>
                          </div>
                        </Link>
                      ))}
                      <button
                        onClick={() => {
                          navigate(`/search?q=${encodeURIComponent(q.trim())}`);
                          setSearchOpen(false);
                        }}
                        className="w-full border-t border-line py-3 text-center text-sm font-bold text-accent"
                      >
                        See all results
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 bg-ink/40"
              onClick={() => setMobileOpen(false)}
            />
            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 30, stiffness: 300 }}
              className="fixed inset-y-0 left-0 z-50 flex w-[85%] max-w-sm flex-col bg-paper p-6"
            >
              <div className="flex items-center justify-between">
                <span className="font-display text-xl font-extrabold">
                  NEXORA<span className="text-accent">.</span>
                </span>
                <button onClick={() => setMobileOpen(false)} aria-label="Close menu">
                  <X size={22} />
                </button>
              </div>
              <nav className="mt-8 flex flex-col gap-1">
                {[
                  { to: '/shop', label: 'Shop All' },
                  { to: '/shop?deals=true', label: 'Today’s Deals' },
                  { to: '/wishlist', label: 'Wishlist' },
                  { to: '/account', label: session ? 'My Account' : 'Sign In' },
                  { to: '/about', label: 'About' },
                  { to: '/contact', label: 'Contact' },
                ].map((l) => (
                  <Link
                    key={l.label}
                    to={l.to}
                    onClick={() => setMobileOpen(false)}
                    className="rounded-2xl px-4 py-3 font-display text-lg font-semibold transition hover:bg-white"
                  >
                    {l.label}
                  </Link>
                ))}
              </nav>
              <p className="eyebrow mt-8 px-4 text-smoke">Categories</p>
              <div className="mt-2 flex flex-col overflow-y-auto">
                {cats.map((c) => (
                  <Link
                    key={c.id}
                    to={`/shop?category=${c.slug}`}
                    onClick={() => setMobileOpen(false)}
                    className="rounded-2xl px-4 py-2.5 text-sm font-semibold transition hover:bg-white"
                  >
                    {c.name}
                  </Link>
                ))}
              </div>
              {profile?.is_admin && (
                <Link
                  to="/admin"
                  className="mt-4 rounded-full bg-ink py-3 text-center text-sm font-bold text-white"
                >
                  Admin Dashboard
                </Link>
              )}
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </header>
  );
}

function cnOrNull(...parts: (string | false | undefined)[]) {
  return parts.filter(Boolean).join(' ') || undefined;
}
