import { Link } from 'react-router-dom';
import { Heart, Star, ShoppingBag, Eye } from 'lucide-react';
import { motion } from 'framer-motion';
import type { Product } from '../lib/types';
import { formatINR, effectivePrice, discountPercent, cn } from '../lib/utils';
import { useCart } from '../context/CartContext';

interface Props {
  product: Product;
  index?: number;
  onQuickView?: (p: Product) => void;
}

export default function ProductCard({ product, index = 0, onQuickView }: Props) {
  const { addToCart, toggleWishlist, wishlistIds } = useCart();
  const price = effectivePrice(product);
  const off = discountPercent(product);
  const inWishlist = wishlistIds.has(product.id);
  const outOfStock = product.stock_quantity <= 0;

  return (
    <motion.article
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ duration: 0.5, delay: Math.min(index * 0.06, 0.3), ease: [0.22, 1, 0.36, 1] }}
      className="group relative flex flex-col overflow-hidden rounded-3xl bg-white shadow-card transition-shadow duration-300 hover:shadow-lift"
    >
      <Link to={`/product/${product.slug}`} className="relative block aspect-[4/5] overflow-hidden bg-paper">
        <img
          src={product.images[0]}
          alt={product.name}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.06]"
        />
        {product.images[1] && (
          <img
            src={product.images[1]}
            alt=""
            loading="lazy"
            className="absolute inset-0 h-full w-full object-cover opacity-0 transition-opacity duration-500 group-hover:opacity-100"
          />
        )}
        {off > 0 && (
          <span className="absolute left-3 top-3 rounded-full bg-ink px-3 py-1 text-[11px] font-bold tracking-wide text-white">
            {off}% OFF
          </span>
        )}
        {outOfStock && (
          <span className="absolute inset-x-0 top-1/2 -translate-y-1/2 bg-ink/80 py-2 text-center text-xs font-bold uppercase tracking-widest2 text-white">
            Sold Out
          </span>
        )}
      </Link>

      <div className="absolute right-3 top-3 flex flex-col gap-2 opacity-0 transition-all duration-300 group-hover:opacity-100">
        <button
          onClick={() => toggleWishlist(product.id)}
          aria-label="Toggle wishlist"
          className={cn(
            'grid h-9 w-9 place-items-center rounded-full bg-white/95 shadow-card backdrop-blur transition hover:scale-110',
            inWishlist && 'text-accent'
          )}
        >
          <Heart size={16} fill={inWishlist ? 'currentColor' : 'none'} />
        </button>
        {onQuickView && (
          <button
            onClick={() => onQuickView(product)}
            aria-label="Quick view"
            className="grid h-9 w-9 place-items-center rounded-full bg-white/95 shadow-card backdrop-blur transition hover:scale-110"
          >
            <Eye size={16} />
          </button>
        )}
      </div>

      <div className="flex flex-1 flex-col gap-1 p-4">
        <p className="text-[11px] font-semibold uppercase tracking-widest2 text-smoke">{product.brand}</p>
        <Link to={`/product/${product.slug}`} className="line-clamp-1 font-display text-[15px] font-semibold hover:text-accent">
          {product.name}
        </Link>
        <div className="mt-1 flex items-center gap-1.5">
          <Star size={13} className="fill-amber-400 text-amber-400" />
          <span className="text-xs font-semibold">{product.rating.toFixed(1)}</span>
          <span className="text-xs text-smoke">({product.num_reviews})</span>
        </div>
        <div className="mt-auto flex items-end justify-between pt-3">
          <div>
            <span className="font-display text-base font-bold">{formatINR(price)}</span>
            {off > 0 && <span className="ml-2 text-xs text-smoke line-through">{formatINR(product.price)}</span>}
          </div>
          <button
            onClick={() => addToCart(product, product.sizes[0] ?? null, product.colors[0] ?? null)}
            disabled={outOfStock}
            aria-label="Add to cart"
            className="grid h-10 w-10 place-items-center rounded-full bg-ink text-white transition hover:bg-accent disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ShoppingBag size={16} />
          </button>
        </div>
      </div>
    </motion.article>
  );
}
