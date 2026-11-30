import { useEffect } from 'react';
import { X, Minus, Plus, Trash2, ShoppingBag } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useCart } from '../context/CartContext';
import { formatINR, effectivePrice } from '../lib/utils';

export default function CartDrawer() {
  const { cartOpen, setCartOpen, items, updateQty, removeItem } = useCart();
  const navigate = useNavigate();
  const subtotal = items.reduce((s, i) => s + effectivePrice(i.product!) * i.quantity, 0);

  useEffect(() => {
    document.body.style.overflow = cartOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [cartOpen]);

  return (
    <AnimatePresence>
      {cartOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[60] bg-ink/40 backdrop-blur-sm"
            onClick={() => setCartOpen(false)}
          />
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 32, stiffness: 320 }}
            className="fixed inset-y-0 right-0 z-[61] flex w-full max-w-md flex-col bg-paper shadow-lift"
          >
            <div className="flex items-center justify-between border-b border-line px-6 py-5">
              <h2 className="font-display text-lg font-bold">Your Bag ({items.length})</h2>
              <button onClick={() => setCartOpen(false)} aria-label="Close cart" className="grid h-9 w-9 place-items-center rounded-full hover:bg-ink/5">
                <X size={19} />
              </button>
            </div>

            {items.length === 0 ? (
              <div className="flex flex-1 flex-col items-center justify-center gap-4 px-6 text-center">
                <div className="grid h-16 w-16 place-items-center rounded-full bg-line">
                  <ShoppingBag size={24} className="text-smoke" />
                </div>
                <p className="font-display text-lg font-semibold">Your bag is empty</p>
                <p className="text-sm text-smoke">Add something beautiful to it.</p>
                <button
                  onClick={() => {
                    setCartOpen(false);
                    navigate('/shop');
                  }}
                  className="mt-2 rounded-full bg-ink px-8 py-3 text-sm font-bold text-white transition hover:bg-accent"
                >
                  Start Shopping
                </button>
              </div>
            ) : (
              <>
                <div className="flex-1 space-y-4 overflow-y-auto px-6 py-5">
                  {items.map((i) => (
                    <motion.div key={i.id} layout className="flex gap-4 rounded-3xl bg-white p-3 shadow-card">
                      <img src={i.product?.images[0]} alt="" className="h-20 w-20 rounded-2xl object-cover" />
                      <div className="flex min-w-0 flex-1 flex-col">
                        <p className="truncate text-sm font-semibold">{i.product?.name}</p>
                        <p className="mt-0.5 text-xs text-smoke">
                          {[i.size, i.color].filter(Boolean).join(' · ') || i.product?.brand}
                        </p>
                        <div className="mt-auto flex items-center justify-between pt-2">
                          <div className="flex items-center gap-2 rounded-full border border-line px-2 py-1">
                            <button onClick={() => updateQty(i.id, i.quantity - 1)} aria-label="Decrease">
                              <Minus size={13} />
                            </button>
                            <span className="w-5 text-center text-sm font-bold">{i.quantity}</span>
                            <button onClick={() => updateQty(i.id, i.quantity + 1)} aria-label="Increase">
                              <Plus size={13} />
                            </button>
                          </div>
                          <span className="text-sm font-bold">{formatINR(effectivePrice(i.product!) * i.quantity)}</span>
                        </div>
                      </div>
                      <button onClick={() => removeItem(i.id)} aria-label="Remove" className="self-start p-1 text-smoke transition hover:text-error">
                        <Trash2 size={15} />
                      </button>
                    </motion.div>
                  ))}
                </div>
                <div className="border-t border-line bg-white px-6 py-5">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-smoke">Subtotal</span>
                    <span className="font-display text-lg font-bold">{formatINR(subtotal)}</span>
                  </div>
                  <p className="mt-1 text-xs text-smoke">Shipping and coupons calculated at checkout.</p>
                  <div className="mt-4 flex gap-3">
                    <button
                      onClick={() => {
                        setCartOpen(false);
                        navigate('/cart');
                      }}
                      className="flex-1 rounded-full border border-ink py-3 text-sm font-bold transition hover:bg-ink hover:text-white"
                    >
                      View Bag
                    </button>
                    <button
                      onClick={() => {
                        setCartOpen(false);
                        navigate('/checkout');
                      }}
                      className="flex-1 rounded-full bg-ink py-3 text-sm font-bold text-white transition hover:bg-accent"
                    >
                      Checkout
                    </button>
                  </div>
                </div>
              </>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
