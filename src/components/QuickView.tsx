import { useState } from 'react';
import { Link } from 'react-router-dom';
import { X, Star, ShoppingBag, Heart } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import type { Product } from '../lib/types';
import { formatINR, effectivePrice, discountPercent } from '../lib/utils';
import { useCart } from '../context/CartContext';
import { cn } from '../lib/utils';

export default function QuickView({ product, onClose }: { product: Product | null; onClose: () => void }) {
  const { addToCart, toggleWishlist, wishlistIds } = useCart();
  const [size, setSize] = useState<string | null>(null);
  const [color, setColor] = useState<string | null>(null);

  return (
    <AnimatePresence>
      {product && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[70] bg-ink/50 backdrop-blur-sm"
            onClick={onClose}
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 20 }}
            transition={{ type: 'spring', damping: 28, stiffness: 320 }}
            className="fixed left-1/2 top-1/2 z-[71] w-[92%] max-w-3xl -translate-x-1/2 -translate-y-1/2 overflow-hidden rounded-[2rem] bg-paper shadow-lift"
          >
            <button onClick={onClose} aria-label="Close" className="absolute right-4 top-4 z-10 grid h-9 w-9 place-items-center rounded-full bg-white shadow-card">
              <X size={17} />
            </button>
            <div className="grid md:grid-cols-2">
              <img src={product.images[0]} alt={product.name} className="h-64 w-full object-cover md:h-full" />
              <div className="flex flex-col p-7">
                <p className="eyebrow text-smoke">{product.brand}</p>
                <h3 className="mt-2 font-display text-2xl font-bold">{product.name}</h3>
                <div className="mt-2 flex items-center gap-2">
                  <div className="flex">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} size={14} className={i < Math.round(product.rating) ? 'fill-amber-400 text-amber-400' : 'text-line'} />
                    ))}
                  </div>
                  <span className="text-xs text-smoke">{product.num_reviews} reviews</span>
                </div>
                <div className="mt-4 flex items-baseline gap-3">
                  <span className="font-display text-2xl font-bold">{formatINR(effectivePrice(product))}</span>
                  {discountPercent(product) > 0 && (
                    <>
                      <span className="text-sm text-smoke line-through">{formatINR(product.price)}</span>
                      <span className="text-sm font-bold text-success">{discountPercent(product)}% off</span>
                    </>
                  )}
                </div>
                {product.sizes.length > 0 && (
                  <div className="mt-5">
                    <p className="eyebrow text-smoke">Size</p>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {product.sizes.map((s) => (
                        <button
                          key={s}
                          onClick={() => setSize(s)}
                          className={cn(
                            'rounded-full border px-4 py-1.5 text-sm font-semibold transition',
                            size === s ? 'border-ink bg-ink text-white' : 'border-line hover:border-ink'
                          )}
                        >
                          {s}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
                {product.colors.length > 0 && (
                  <div className="mt-4">
                    <p className="eyebrow text-smoke">Colour</p>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {product.colors.map((c) => (
                        <button
                          key={c}
                          onClick={() => setColor(c)}
                          className={cn(
                            'rounded-full border px-4 py-1.5 text-sm font-semibold transition',
                            color === c ? 'border-ink bg-ink text-white' : 'border-line hover:border-ink'
                          )}
                        >
                          {c}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
                <div className="mt-auto flex gap-3 pt-7">
                  <button
                    onClick={() => {
                      addToCart(product, size ?? product.sizes[0] ?? null, color ?? product.colors[0] ?? null);
                      onClose();
                    }}
                    className="flex flex-1 items-center justify-center gap-2 rounded-full bg-ink py-3.5 text-sm font-bold text-white transition hover:bg-accent"
                  >
                    <ShoppingBag size={16} /> Add to Bag
                  </button>
                  <button
                    onClick={() => toggleWishlist(product.id)}
                    aria-label="Wishlist"
                    className="grid h-12 w-12 place-items-center rounded-full border border-line transition hover:border-ink"
                  >
                    <Heart size={18} fill={wishlistIds.has(product.id) ? '#ff5a1f' : 'none'} className={wishlistIds.has(product.id) ? 'text-accent' : ''} />
                  </button>
                </div>
                <Link to={`/product/${product.slug}`} className="mt-4 text-center text-sm font-semibold text-smoke underline-offset-4 hover:underline">
                  View full details
                </Link>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
