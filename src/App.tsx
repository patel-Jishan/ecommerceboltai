import { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  Mail,
  MapPin,
  Phone,
  ChevronLeft,
  ChevronRight,
  Filter,
  Heart,
  LoaderCircle,
  Minus,
  Plus,
  Search,
  ShieldCheck,
  Sparkles,
  Truck,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  BrowserRouter,
  Link,
  Route,
  Routes,
  useLocation,
  useNavigate,
  useParams,
  useSearchParams,
} from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { CartProvider, useCart } from './context/CartContext';
import { catalogApi } from './lib/api';
import type { Banner, Campaign, Category, Product, StoreSettings } from './lib/types';
import { discountPercent, effectivePrice, formatINR } from './lib/utils';
import CartDrawer from './components/CartDrawer';
import Footer from './components/Footer';
import HeroCanvas from './components/HeroCanvas';
import Navbar from './components/Navbar';
import ProductCard from './components/ProductCard';
import QuickView from './components/QuickView';

function AppShell() {
  const [settings, setSettings] = useState<StoreSettings | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);

  useEffect(() => {
    Promise.all([catalogApi.settings(), catalogApi.categories()])
      .then(([nextSettings, nextCategories]) => {
        setSettings(nextSettings);
        setCategories(nextCategories);
      })
      .catch(() => {
        setSettings(null);
        setCategories([]);
      });
  }, []);

  return (
    <div className="min-h-screen bg-paper">
      <Navbar announcement={settings?.announcement ?? 'New season drops are live — complimentary shipping above Rs 999'} />
      <Routes>
        <Route path="/" element={<HomePage categories={categories} settings={settings} />} />
        <Route path="/shop" element={<ShopPage categories={categories} />} />
        <Route path="/search" element={<ShopPage categories={categories} searchMode />} />
        <Route path="/product/:slug" element={<ProductPage />} />
        <Route path="/wishlist" element={<WishlistPage />} />
        <Route path="/cart" element={<CartPage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/contact" element={<ContactPage />} />
        <Route path="/policies/:policy" element={<PolicyPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
      <CartDrawer />
      <Footer categories={categories} settings={settings} />
    </div>
  );
}

function HomePage({ categories, settings }: { categories: Category[]; settings: StoreSettings | null }) {
  const [banners, setBanners] = useState<Banner[]>([]);
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [activeBanner, setActiveBanner] = useState(0);
  const [quickView, setQuickView] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  useEffect(() => {
    Promise.all([
      catalogApi.banners(),
      catalogApi.campaigns(),
      catalogApi.products({ limit: 24 }),
    ])
      .then(([nextBanners, nextCampaigns, nextProducts]) => {
        setBanners(nextBanners);
        setCampaigns(nextCampaigns);
        setProducts(nextProducts);
      })
      .catch(() => setLoadError('The catalog is taking a moment to respond. Please refresh to try again.'))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (banners.length < 2) return;
    const timer = window.setInterval(() => setActiveBanner((current) => (current + 1) % banners.length), 6000);
    return () => window.clearInterval(timer);
  }, [banners.length]);

  const featured = products.filter((p) => p.is_featured);
  const trending = products.filter((p) => p.is_trending);
  const newArrivals = products.filter((p) => p.is_new);
  const deals = products.filter((p) => p.on_sale);
  const hero = banners[activeBanner];

  return (
    <main>
      {loadError && <div className="container-x pt-5"><p className="rounded-2xl border border-warning/20 bg-warning/10 px-4 py-3 text-sm text-warning">{loadError}</p></div>}
      <section className="relative min-h-[640px] overflow-hidden border-b border-line bg-paper lg:min-h-[720px]">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_72%_42%,rgba(255,90,31,0.14),transparent_30%),radial-gradient(circle_at_92%_92%,rgba(16,16,18,0.08),transparent_35%)]" />
        <HeroCanvas />
        <div className="container-x relative z-10 flex min-h-[640px] items-center py-20 lg:min-h-[720px]">
          <div className="max-w-xl">
            <motion.p initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }} className="eyebrow text-accent">
              {hero?.subtitle ?? 'The NEXORA edit'}
            </motion.p>
            <motion.h1 initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25, duration: 0.7 }} className="mt-5 font-display text-[clamp(3.5rem,8vw,7.8rem)] font-bold leading-[0.9] tracking-[-0.07em]">
              {hero?.title ?? 'A new standard of shopping.'}
            </motion.h1>
            <motion.p initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }} className="mt-7 max-w-md text-base leading-relaxed text-smoke">
              {hero?.description ?? 'Curated objects, considered design and everyday essentials for a life well lived.'}
            </motion.p>
            <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }} className="mt-9 flex flex-wrap gap-3">
              <Link to={hero?.cta_link ?? '/shop'} className="group flex items-center gap-3 rounded-full bg-ink px-6 py-3.5 text-sm font-bold text-white transition hover:bg-accent">
                {hero?.cta_text ?? 'Explore the edit'} <ArrowUpRight size={17} className="transition group-hover:rotate-45" />
              </Link>
              <Link to="/shop?deals=true" className="rounded-full border border-ink px-6 py-3.5 text-sm font-bold transition hover:bg-ink hover:text-white">
                Shop deals
              </Link>
            </motion.div>
          </div>
        </div>
        <div className="container-x absolute bottom-8 left-1/2 flex -translate-x-1/2 items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            {(banners.length ? banners : [{ id: 'default' } as Banner]).map((banner, index) => (
              <button key={banner.id} onClick={() => setActiveBanner(index)} className={`h-1.5 rounded-full transition-all ${index === activeBanner ? 'w-12 bg-accent' : 'w-5 bg-ink/20'}`} aria-label={`Slide ${index + 1}`} />
            ))}
          </div>
          <div className="hidden items-center gap-2 sm:flex">
            <button onClick={() => setActiveBanner((activeBanner - 1 + Math.max(banners.length, 1)) % Math.max(banners.length, 1))} className="grid h-10 w-10 place-items-center rounded-full border border-ink/20 transition hover:bg-ink hover:text-white"><ChevronLeft size={17} /></button>
            <button onClick={() => setActiveBanner((activeBanner + 1) % Math.max(banners.length, 1))} className="grid h-10 w-10 place-items-center rounded-full border border-ink/20 transition hover:bg-ink hover:text-white"><ChevronRight size={17} /></button>
          </div>
        </div>
      </section>

      <section className="container-x py-16 sm:py-24">
        <SectionHeading eyebrow="Browse the world" title="Shop by category" action="View all" href="/shop" />
        <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {categories.slice(0, 6).map((category, index) => {
            const categoryImage = products.find((p) => p.category_id === category.id)?.images[0];
            return <Link key={category.id} to={`/shop?category=${category.slug}`} className="group relative aspect-[0.82] overflow-hidden rounded-3xl bg-ink">
              {categoryImage && <img src={categoryImage} alt={category.name} className="absolute inset-0 h-full w-full object-cover opacity-65 transition duration-700 group-hover:scale-110 group-hover:opacity-80" />}
              <div className="absolute inset-0 bg-gradient-to-t from-ink/80 via-transparent to-transparent" />
              <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between text-white"><span className="font-display text-sm font-bold sm:text-base">{category.name}</span><ArrowUpRight size={16} className="transition group-hover:translate-x-1 group-hover:-translate-y-1" /></div>
            </Link>;
          })}
        </div>
      </section>

      <ProductSection title="Trending now" eyebrow="Most wanted" products={trending.length ? trending : products.slice(0, 6)} onQuickView={setQuickView} />
      <section className="bg-ink py-20 text-paper sm:py-28">
        <div className="container-x grid items-center gap-12 lg:grid-cols-[0.85fr_1.15fr]">
          <div><p className="eyebrow text-accent">The NEXORA promise</p><h2 className="mt-4 max-w-lg font-display text-4xl font-bold leading-tight sm:text-6xl">Good design belongs in every part of life.</h2><p className="mt-6 max-w-md leading-relaxed text-paper/60">From your first coffee to the last light, we find the pieces that make the ordinary feel considered.</p><Link to="/about" className="mt-8 inline-flex items-center gap-2 text-sm font-bold text-accent">Our point of view <ArrowRight size={16} /></Link></div>
          <div className="grid grid-cols-2 gap-3 sm:gap-5"><PromiseCard icon={<Sparkles size={19} />} title="Curated" text="Less noise. Better choices." /><PromiseCard icon={<Truck size={19} />} title="Delivered" text="Fast, across India." /><PromiseCard icon={<ShieldCheck size={19} />} title="Trusted" text="Secure checkout, always." /><PromiseCard icon={<Heart size={19} />} title="Considered" text="Made to be loved longer." /></div>
        </div>
      </section>
      <ProductSection title="The latest arrivals" eyebrow="Just in" products={newArrivals.length ? newArrivals : products.slice(6, 12)} onQuickView={setQuickView} />
      <ProductSection title="Prices worth moving for" eyebrow="Limited time" products={deals.length ? deals : products.slice(12, 18)} onQuickView={setQuickView} muted />

      {campaigns.length > 0 && <section className="container-x py-16 sm:py-24"><SectionHeading eyebrow="Stories in season" title="Explore campaigns" /><div className="mt-8 grid gap-4 md:grid-cols-3">{campaigns.slice(0, 3).map((campaign) => <Link key={campaign.id} to={campaign.cta_link ?? '/shop'} className="group relative aspect-[1.2] overflow-hidden rounded-3xl bg-ink"><img src={campaign.image_url ?? ''} alt={campaign.name} className="absolute inset-0 h-full w-full object-cover opacity-70 transition duration-700 group-hover:scale-105" /><div className="absolute inset-0 bg-gradient-to-t from-ink/90 to-transparent" /><div className="absolute bottom-5 left-5 right-5 text-white"><p className="eyebrow text-accent">Campaign</p><h3 className="mt-2 font-display text-2xl font-bold">{campaign.name}</h3><span className="mt-3 inline-flex items-center gap-2 text-sm font-bold">{campaign.cta_text ?? 'Explore'} <ArrowRight size={15} /></span></div></Link>)}</div></section>}
      <Newsletter />
      <QuickView product={quickView} onClose={() => setQuickView(null)} />
    </main>
  );
}

function SectionHeading({ eyebrow, title, action, href }: { eyebrow: string; title: string; action?: string; href?: string }) {
  return <div className="flex items-end justify-between gap-4"><div><p className="eyebrow text-accent">{eyebrow}</p><h2 className="mt-2 font-display text-3xl font-bold tracking-tight sm:text-5xl">{title}</h2></div>{action && href && <Link to={href} className="hidden items-center gap-2 text-sm font-bold transition hover:text-accent sm:flex">{action} <ArrowRight size={15} /></Link>}</div>;
}

function ProductSection({ title, eyebrow, products, onQuickView, muted = false }: { title: string; eyebrow: string; products: Product[]; onQuickView: (product: Product) => void; muted?: boolean }) {
  return <section className={muted ? 'bg-white py-16 sm:py-24' : 'py-16 sm:py-24'}><div className="container-x"><SectionHeading eyebrow={eyebrow} title={title} action="Shop all" href="/shop" />{products.length ? <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">{products.slice(0, 6).map((product, index) => <ProductCard key={product.id} product={product} index={index} onQuickView={onQuickView} />)}</div> : <EmptyState label="No products are available yet." />}</div></section>;
}

function PromiseCard({ icon, title, text }: { icon: React.ReactNode; title: string; text: string }) {
  return <div className="rounded-3xl border border-white/10 bg-white/5 p-5 transition hover:border-accent/50"><div className="grid h-10 w-10 place-items-center rounded-full bg-accent text-white">{icon}</div><h3 className="mt-5 font-display font-bold">{title}</h3><p className="mt-1 text-sm text-paper/50">{text}</p></div>;
}

function Newsletter() {
  const [sent, setSent] = useState(false);
  return <section className="container-x py-16 sm:py-24"><div className="relative overflow-hidden rounded-[2rem] bg-accent px-6 py-12 text-white sm:px-14 sm:py-16"><div className="absolute -right-16 -top-24 h-72 w-72 rounded-full border-[40px] border-white/10" /><div className="relative grid items-center gap-8 lg:grid-cols-2"><div><p className="eyebrow text-white/70">Stay in the loop</p><h2 className="mt-3 max-w-lg font-display text-3xl font-bold sm:text-5xl">A little good news, in your inbox.</h2></div><form onSubmit={(event) => { event.preventDefault(); setSent(true); }} className="flex flex-col gap-3 sm:flex-row"><input required type="email" placeholder="Your email address" className="min-w-0 flex-1 rounded-full border border-white/20 bg-white/10 px-5 py-3.5 text-sm text-white outline-none placeholder:text-white/60 focus:bg-white/20" /><button className="rounded-full bg-ink px-6 py-3.5 text-sm font-bold transition hover:bg-white hover:text-ink">{sent ? 'You’re on the list' : 'Subscribe'}</button></form></div></div></section>;
}

function ShopPage({ categories, searchMode = false }: { categories: Category[]; searchMode?: boolean }) {
  const [params] = useSearchParams();
  const category = params.get('category') ?? undefined;
  const deals = params.get('deals') === 'true';
  const query = params.get('q') ?? '';
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [sort, setSort] = useState('newest');
  const [showFilters, setShowFilters] = useState(false);
  const [quickView, setQuickView] = useState<Product | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    setLoading(true);
    catalogApi.products({ categorySlug: category, deals, search: searchMode ? query : undefined })
      .then(setProducts)
      .catch(() => setError('Products could not be loaded right now.'))
      .finally(() => setLoading(false));
  }, [category, deals, query, searchMode]);

  const sorted = useMemo(() => [...products].sort((a, b) => sort === 'price-low' ? effectivePrice(a) - effectivePrice(b) : sort === 'price-high' ? effectivePrice(b) - effectivePrice(a) : sort === 'rating' ? b.rating - a.rating : new Date(b.created_at).getTime() - new Date(a.created_at).getTime()), [products, sort]);
  const heading = searchMode ? `Results for “${query}”` : deals ? 'Today’s deals' : categories.find((c) => c.slug === category)?.name ?? 'All products';

  return <main className="container-x py-12 sm:py-20"><div className="flex flex-col justify-between gap-5 border-b border-line pb-8 sm:flex-row sm:items-end"><div><p className="eyebrow text-accent">{searchMode ? 'Search' : 'The collection'}</p><h1 className="mt-3 font-display text-4xl font-bold tracking-tight sm:text-6xl">{heading}</h1><p className="mt-3 text-sm text-smoke">{products.length} pieces to explore</p></div><div className="flex items-center gap-2"><button onClick={() => setShowFilters((v) => !v)} className="flex items-center gap-2 rounded-full border border-line px-4 py-2.5 text-sm font-bold sm:hidden"><Filter size={15} /> Filters</button><select value={sort} onChange={(event) => setSort(event.target.value)} className="rounded-full border border-line bg-transparent px-4 py-2.5 text-sm font-bold outline-none"><option value="newest">Sort: Newest</option><option value="price-low">Price: Low to high</option><option value="price-high">Price: High to low</option><option value="rating">Top rated</option></select></div></div><div className="mt-8 grid gap-8 lg:grid-cols-[220px_1fr]"><aside className={`${showFilters ? 'block' : 'hidden'} lg:block`}><div className="sticky top-28"><p className="eyebrow text-smoke">Categories</p><div className="mt-4 space-y-1">{categories.map((c) => <Link key={c.id} to={`/shop?category=${c.slug}`} className={`block rounded-xl px-3 py-2.5 text-sm font-semibold transition hover:bg-white ${category === c.slug ? 'bg-white text-accent shadow-card' : ''}`}>{c.name}</Link>)}</div><Link to="/shop" className="mt-3 block px-3 text-sm font-bold text-accent">Clear filters</Link></div></aside><div>{error && <p className="mb-5 rounded-2xl bg-error/10 px-4 py-3 text-sm text-error">{error}</p>}{loading ? <LoadingGrid /> : sorted.length ? <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">{sorted.map((product, index) => <ProductCard key={product.id} product={product} index={index} onQuickView={setQuickView} />)}</div> : <EmptyState label="No products match this collection yet." />}</div></div><QuickView product={quickView} onClose={() => setQuickView(null)} /></main>;
}

function ProductPage() {
  const { slug } = useParams();
  const { addToCart, toggleWishlist, wishlistIds } = useCart();
  const [product, setProduct] = useState<Product | null>(null);
  const [related, setRelated] = useState<Product[]>([]);
  const [image, setImage] = useState(0);
  const [size, setSize] = useState<string | null>(null);
  const [color, setColor] = useState<string | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [added, setAdded] = useState(false);

  useEffect(() => {
    if (!slug) return;
    catalogApi.productBySlug(slug).then(async (next) => { setProduct(next); if (next) setRelated(await catalogApi.related(next.id, next.category_id)); }).finally(() => setLoading(false));
  }, [slug]);

  if (loading) return <div className="container-x flex min-h-[60vh] items-center justify-center"><LoaderCircle className="animate-spin text-accent" /></div>;
  if (!product) return <NotFoundPage />;
  const price = effectivePrice(product);
  const inWishlist = wishlistIds.has(product.id);
  return <main className="container-x py-8 sm:py-14"><div className="mb-6 text-sm text-smoke"><Link to="/shop" className="hover:text-accent">Shop</Link> <span className="px-2">/</span> {product.name}</div><div className="grid gap-10 lg:grid-cols-2"><div className="grid gap-3 sm:grid-cols-[88px_1fr]"><div className="order-2 flex gap-2 overflow-x-auto sm:order-1 sm:flex-col">{product.images.map((src, index) => <button key={src} onClick={() => setImage(index)} className={`h-20 w-20 shrink-0 overflow-hidden rounded-2xl border-2 ${image === index ? 'border-accent' : 'border-transparent'}`}><img src={src} alt="" className="h-full w-full object-cover" /></button>)}</div><div className="order-1 aspect-[4/5] overflow-hidden rounded-[2rem] bg-white sm:order-2"><img src={product.images[image]} alt={product.name} className="h-full w-full object-cover" /></div></div><div className="flex flex-col justify-center"><p className="eyebrow text-accent">{product.brand}</p><h1 className="mt-3 font-display text-3xl font-bold leading-tight sm:text-5xl">{product.name}</h1><div className="mt-4 flex items-center gap-2 text-sm"><span className="rounded-full bg-success/10 px-3 py-1 font-bold text-success">★ {product.rating.toFixed(1)}</span><span className="text-smoke">{product.num_reviews} verified reviews</span></div><div className="mt-7 flex items-baseline gap-3"><span className="font-display text-3xl font-bold">{formatINR(price)}</span>{discountPercent(product) > 0 && <><span className="text-sm text-smoke line-through">{formatINR(product.price)}</span><span className="font-bold text-success">{discountPercent(product)}% off</span></>}</div><p className="mt-6 max-w-xl leading-relaxed text-smoke">{product.description}</p>{product.sizes.length > 0 && <Choice label="Size" options={product.sizes} value={size} onChange={setSize} />}{product.colors.length > 0 && <Choice label="Colour" options={product.colors} value={color} onChange={setColor} />}<div className="mt-6 flex items-center gap-4"><div className="flex items-center gap-4 rounded-full border border-line px-4 py-3"><button onClick={() => setQuantity(Math.max(1, quantity - 1))}><Minus size={15} /></button><span className="w-5 text-center text-sm font-bold">{quantity}</span><button onClick={() => setQuantity(Math.min(product.stock_quantity, quantity + 1))}><Plus size={15} /></button></div><span className="text-sm text-smoke">{product.stock_quantity} in stock</span></div><div className="mt-7 flex gap-3"><button onClick={async () => { await addToCart(product, size ?? product.sizes[0] ?? null, color ?? product.colors[0] ?? null, quantity); setAdded(true); window.setTimeout(() => setAdded(false), 2200); }} className="flex flex-1 items-center justify-center gap-2 rounded-full bg-ink py-4 text-sm font-bold text-white transition hover:bg-accent">{added ? <><Check size={17} /> Added to bag</> : 'Add to bag'}</button><button onClick={() => toggleWishlist(product.id)} className={`grid h-14 w-14 place-items-center rounded-full border transition ${inWishlist ? 'border-accent text-accent' : 'border-line hover:border-ink'}`}><Heart size={19} fill={inWishlist ? 'currentColor' : 'none'} /></button></div><div className="mt-8 grid grid-cols-3 gap-2 border-t border-line pt-6 text-center text-[11px] font-semibold"><div><Truck size={17} className="mx-auto mb-2 text-accent" />Fast delivery</div><div><ShieldCheck size={17} className="mx-auto mb-2 text-accent" />Secure payment</div><div><Sparkles size={17} className="mx-auto mb-2 text-accent" />Easy returns</div></div></div></div>{product.specs?.length > 0 && <section className="mt-20 border-t border-line pt-12"><p className="eyebrow text-accent">Details</p><h2 className="mt-2 font-display text-3xl font-bold">Made for the considered life.</h2><div className="mt-8 grid max-w-2xl gap-4 sm:grid-cols-2">{product.specs.map((spec) => <div key={spec.label} className="rounded-2xl bg-white p-4"><p className="text-xs text-smoke">{spec.label}</p><p className="mt-1 text-sm font-bold">{spec.value}</p></div>)}</div></section>}{related.length > 0 && <ProductSection title="You may also like" eyebrow="Curated for you" products={related} onQuickView={() => {}} />}</main>;
}

function Choice({ label, options, value, onChange }: { label: string; options: string[]; value: string | null; onChange: (value: string) => void }) {
  return <div className="mt-6"><p className="eyebrow text-smoke">{label}</p><div className="mt-2 flex flex-wrap gap-2">{options.map((option) => <button key={option} onClick={() => onChange(option)} className={`rounded-full border px-4 py-2 text-sm font-semibold transition ${value === option ? 'border-ink bg-ink text-white' : 'border-line hover:border-ink'}`}>{option}</button>)}</div></div>;
}

function WishlistPage() {
  const { wishlistIds } = useCart();
  const [items, setItems] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const { session } = useAuth();
  useEffect(() => { if (!session) { setLoading(false); return; } catalogApi.products({ limit: 100 }).then((products) => setItems(products.filter((p) => wishlistIds.has(p.id)))).finally(() => setLoading(false)); }, [session, wishlistIds]);
  if (!session) return <AuthPrompt title="Your wishlist is waiting" text="Sign in to save the pieces you love." />;
  return <main className="container-x py-14 sm:py-20"><p className="eyebrow text-accent">Saved for later</p><h1 className="mt-3 font-display text-4xl font-bold sm:text-6xl">Wishlist</h1>{loading ? <LoadingGrid /> : items.length ? <div className="mt-10 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">{items.map((product) => <ProductCard key={product.id} product={product} />)}</div> : <div className="mt-10"><EmptyState label="Your wishlist is empty. Start saving pieces you love." /></div>}</main>;
}

function CartPage() {
  const { items, updateQty, removeItem } = useCart();
  const navigate = useNavigate();
  const subtotal = items.reduce((sum, item) => sum + effectivePrice(item.product!) * item.quantity, 0);
  return <main className="container-x py-14 sm:py-20"><p className="eyebrow text-accent">Almost yours</p><h1 className="mt-3 font-display text-4xl font-bold sm:text-6xl">Shopping bag</h1>{items.length ? <div className="mt-10 grid gap-8 lg:grid-cols-[1fr_360px]"><div className="space-y-3">{items.map((item) => <div key={item.id} className="flex gap-4 rounded-3xl bg-white p-4 shadow-card"><img src={item.product?.images[0]} alt="" className="h-28 w-24 rounded-2xl object-cover" /><div className="flex min-w-0 flex-1 flex-col"><p className="font-display font-bold">{item.product?.name}</p><p className="mt-1 text-sm text-smoke">{[item.size, item.color].filter(Boolean).join(' · ')}</p><div className="mt-auto flex items-center justify-between"><div className="flex items-center gap-4 rounded-full border border-line px-3 py-2"><button onClick={() => updateQty(item.id, item.quantity - 1)}><Minus size={14} /></button><span className="text-sm font-bold">{item.quantity}</span><button onClick={() => updateQty(item.id, item.quantity + 1)}><Plus size={14} /></button></div><span className="font-bold">{formatINR(effectivePrice(item.product!) * item.quantity)}</span></div></div><button onClick={() => removeItem(item.id)} className="self-start text-smoke hover:text-error"><X size={18} /></button></div>)}</div><div className="h-fit rounded-3xl bg-white p-6 shadow-card"><p className="eyebrow text-smoke">Summary</p><div className="mt-5 flex justify-between text-sm"><span className="text-smoke">Subtotal</span><span className="font-bold">{formatINR(subtotal)}</span></div><div className="mt-3 flex justify-between text-sm"><span className="text-smoke">Shipping</span><span className="font-bold">Calculated at checkout</span></div><div className="mt-5 border-t border-line pt-5 flex justify-between"><span className="font-display font-bold">Total</span><span className="font-display text-xl font-bold">{formatINR(subtotal)}</span></div><button onClick={() => navigate('/checkout')} className="mt-6 w-full rounded-full bg-ink py-3.5 text-sm font-bold text-white transition hover:bg-accent">Proceed to checkout</button></div></div> : <AuthPrompt title="Your bag is empty" text="Sign in and add something beautiful to your bag." />}</main>;
}

function AuthPrompt({ title, text }: { title: string; text: string }) {
  return <main className="container-x flex min-h-[60vh] flex-col items-center justify-center text-center"><div className="grid h-16 w-16 place-items-center rounded-full bg-accent/10 text-accent"><Heart size={25} /></div><h1 className="mt-6 font-display text-3xl font-bold">{title}</h1><p className="mt-2 text-sm text-smoke">{text}</p><Link to="/login" className="mt-7 rounded-full bg-ink px-7 py-3.5 text-sm font-bold text-white hover:bg-accent">Sign in</Link></main>;
}

function LoadingGrid() {
  return <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4"><div className="skeleton aspect-[4/5]" /><div className="skeleton aspect-[4/5]" /><div className="skeleton aspect-[4/5]" /><div className="skeleton aspect-[4/5]" /></div>;
}

function EmptyState({ label }: { label: string }) {
  return <div className="rounded-3xl border border-dashed border-line px-6 py-16 text-center text-sm text-smoke">{label}</div>;
}

function AboutPage() {
  return <main>
    <section className="relative overflow-hidden bg-ink py-24 text-paper sm:py-36">
      <div className="absolute -right-28 -top-40 h-[34rem] w-[34rem] rounded-full border-[70px] border-accent/20" />
      <div className="container-x relative"><p className="eyebrow text-accent">Our point of view</p><h1 className="mt-5 max-w-4xl font-display text-5xl font-bold leading-[0.95] tracking-tight sm:text-8xl">Shopping should feel like discovery.</h1><p className="mt-8 max-w-xl text-base leading-relaxed text-paper/60 sm:text-lg">NEXORA is a considered collection of things worth bringing home. We look for exceptional design, honest materials and the little details that make everyday life feel more yours.</p></div>
    </section>
    <section className="container-x grid gap-12 py-20 sm:py-28 lg:grid-cols-[1fr_1.3fr] lg:items-center"><div><p className="eyebrow text-accent">Less, but better</p><h2 className="mt-4 font-display text-4xl font-bold leading-tight sm:text-6xl">A sharper way to shop.</h2></div><div className="space-y-5 text-base leading-relaxed text-smoke"><p>We believe a great store is not a warehouse of endless options. It is a point of view. NEXORA brings together electronics, fashion, beauty, home and more through a lens of quality, usefulness and quiet confidence.</p><p>Every edit is made for modern India — thoughtfully priced, easy to discover and delivered with the care it deserves.</p></div></section>
    <section className="bg-white py-20 sm:py-28"><div className="container-x grid gap-4 sm:grid-cols-3"><AboutValue number="01" title="Curated" text="A tighter selection means more time finding the right thing." /><AboutValue number="02" title="Considered" text="We look beyond the label to the details that matter." /><AboutValue number="03" title="Human" text="Real support, simple returns and a store that listens." /></div></section>
    <section className="container-x flex flex-col items-start justify-between gap-6 py-20 sm:flex-row sm:items-center"><div><p className="eyebrow text-accent">Come say hello</p><h2 className="mt-3 font-display text-3xl font-bold sm:text-5xl">Have a question?</h2></div><Link to="/contact" className="inline-flex items-center gap-2 rounded-full bg-ink px-7 py-3.5 text-sm font-bold text-white transition hover:bg-accent">Talk to our team <ArrowRight size={16} /></Link></section>
  </main>;
}

function AboutValue({ number, title, text }: { number: string; title: string; text: string }) {
  return <div className="rounded-3xl bg-paper p-7"><p className="eyebrow text-accent">{number}</p><h3 className="mt-10 font-display text-2xl font-bold">{title}</h3><p className="mt-3 text-sm leading-relaxed text-smoke">{text}</p></div>;
}

function ContactPage() {
  const [sent, setSent] = useState(false);
  return <main className="container-x py-14 sm:py-24"><div className="grid gap-14 lg:grid-cols-[0.8fr_1.2fr] lg:items-start"><div><p className="eyebrow text-accent">We’re here to help</p><h1 className="mt-4 font-display text-5xl font-bold leading-tight sm:text-7xl">Let’s talk.</h1><p className="mt-6 max-w-md leading-relaxed text-smoke">Whether you need help with an order, want to share feedback or simply want to say hello, our team is ready.</p><div className="mt-10 space-y-5 text-sm"><a href="mailto:care@nexora.store" className="flex items-center gap-4 font-semibold transition hover:text-accent"><span className="grid h-11 w-11 place-items-center rounded-full bg-white shadow-card"><Mail size={17} /></span>care@nexora.store</a><a href="tel:+919876543210" className="flex items-center gap-4 font-semibold transition hover:text-accent"><span className="grid h-11 w-11 place-items-center rounded-full bg-white shadow-card"><Phone size={17} /></span>+91 98765 43210</a><div className="flex items-center gap-4 font-semibold"><span className="grid h-11 w-11 place-items-center rounded-full bg-white shadow-card"><MapPin size={17} /></span>Mon–Sat, 10am–7pm IST</div></div></div><div className="rounded-[2rem] bg-white p-6 shadow-card sm:p-10">{sent ? <div className="flex min-h-[420px] flex-col items-center justify-center text-center"><div className="grid h-16 w-16 place-items-center rounded-full bg-success/10 text-success"><Check size={28} /></div><h2 className="mt-6 font-display text-3xl font-bold">Message received.</h2><p className="mt-3 max-w-sm text-sm leading-relaxed text-smoke">Thanks for reaching out. Our team will get back to you during support hours.</p><button onClick={() => setSent(false)} className="mt-7 text-sm font-bold text-accent underline-offset-4 hover:underline">Send another message</button></div> : <form onSubmit={(event) => { event.preventDefault(); setSent(true); }} className="space-y-5"><div className="grid gap-5 sm:grid-cols-2"><label className="text-sm font-semibold">Your name<input required className="mt-2 w-full rounded-2xl border border-line bg-paper px-4 py-3.5 text-sm outline-none transition focus:border-ink" placeholder="Aarav Sharma" /></label><label className="text-sm font-semibold">Email address<input required type="email" className="mt-2 w-full rounded-2xl border border-line bg-paper px-4 py-3.5 text-sm outline-none transition focus:border-ink" placeholder="you@example.com" /></label></div><label className="block text-sm font-semibold">What can we help with?<select className="mt-2 w-full rounded-2xl border border-line bg-paper px-4 py-3.5 text-sm outline-none focus:border-ink"><option>Order support</option><option>Product question</option><option>Returns and refunds</option><option>Feedback</option><option>Something else</option></select></label><label className="block text-sm font-semibold">Your message<textarea required rows={6} className="mt-2 w-full resize-none rounded-2xl border border-line bg-paper px-4 py-3.5 text-sm outline-none focus:border-ink" placeholder="Tell us a little more…" /></label><button className="w-full rounded-full bg-ink py-4 text-sm font-bold text-white transition hover:bg-accent">Send message</button></form>}</div></div></main>;
}

function PolicyPage() {
  const { policy } = useParams();
  const copy: Record<string, { title: string; intro: string }> = { privacy: { title: 'Privacy policy', intro: 'We respect your data and only use it to make your NEXORA experience better.' }, terms: { title: 'Terms & conditions', intro: 'These terms explain the simple rules that make shopping with NEXORA safe and fair.' }, returns: { title: 'Returns & refunds', intro: 'Changed your mind? Most eligible items can be returned within 7 days of delivery.' } };
  const content = copy[policy ?? ''] ?? { title: 'Store policies', intro: 'Please contact our support team if you need help with a policy.' };
  return <main className="container-x max-w-4xl py-16 sm:py-24"><p className="eyebrow text-accent">NEXORA / policy</p><h1 className="mt-4 font-display text-5xl font-bold sm:text-7xl">{content.title}</h1><p className="mt-7 max-w-2xl text-lg leading-relaxed text-smoke">{content.intro}</p><div className="mt-14 space-y-8 border-t border-line pt-10 text-sm leading-relaxed text-smoke"><div><h2 className="font-display text-xl font-bold text-ink">Designed to be clear</h2><p className="mt-3">We keep our policies straightforward. If something is unclear, our support team will always help you understand the next step.</p></div><div><h2 className="font-display text-xl font-bold text-ink">Need help?</h2><p className="mt-3">Reach us through the <Link to="/contact" className="font-bold text-accent underline-offset-4 hover:underline">contact page</Link> and we will be happy to assist.</p></div></div></main>;
}

function NotFoundPage() {
  return <main className="container-x flex min-h-[60vh] flex-col items-center justify-center text-center"><p className="eyebrow text-accent">404</p><h1 className="mt-3 font-display text-5xl font-bold">This page wandered off.</h1><Link to="/" className="mt-7 rounded-full bg-ink px-7 py-3.5 text-sm font-bold text-white hover:bg-accent">Back home</Link></main>;
}

export default function App() {
  return <BrowserRouter><AuthProvider><CartProvider><AppShell /></CartProvider></AuthProvider></BrowserRouter>;
}
