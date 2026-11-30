import { FormEvent, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Check, ChevronLeft, LoaderCircle, MapPin, ShieldCheck, Truck } from 'lucide-react';
import { accountApi } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import type { Address, Order } from '../lib/types';
import { effectivePrice, formatINR } from '../lib/utils';

type AddressForm = Pick<Address, 'full_name' | 'phone' | 'line1' | 'line2' | 'city' | 'state' | 'pincode'>;
const blankAddress: AddressForm = { full_name: '', phone: '', line1: '', line2: '', city: '', state: '', pincode: '' };

export default function CheckoutPage() {
  const { session } = useAuth();
  const { items, clearCart } = useCart();
  const navigate = useNavigate();
  const [form, setForm] = useState<AddressForm>(blankAddress);
  const [payment, setPayment] = useState<'cod' | 'online'>('cod');
  const [order, setOrder] = useState<Order | null>(null);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const subtotal = items.reduce((sum, item) => sum + effectivePrice(item.product!) * item.quantity, 0);
  const shipping = subtotal >= 999 ? 0 : 99;
  const total = subtotal + shipping;

  useEffect(() => {
    if (!session) return;
    accountApi.addresses().then((addresses) => {
      const address = addresses.find((item) => item.is_default) ?? addresses[0];
      if (address) setForm(address);
    }).catch(() => {});
  }, [session]);

  if (!session) return <main className="container-x flex min-h-[60vh] flex-col items-center justify-center text-center"><p className="eyebrow text-accent">Secure checkout</p><h1 className="mt-4 font-display text-4xl font-bold">Sign in to continue.</h1><p className="mt-3 text-sm text-smoke">Your bag is saved to your account so checkout stays simple.</p><Link to="/login" state={{ from: '/checkout' }} className="mt-7 rounded-full bg-ink px-7 py-3.5 text-sm font-bold text-white hover:bg-accent">Sign in</Link></main>;

  if (order) return <main className="container-x flex min-h-[60vh] flex-col items-center justify-center py-16 text-center"><div className="grid h-20 w-20 place-items-center rounded-full bg-success/10 text-success"><Check size={34} /></div><p className="eyebrow mt-7 text-success">Order confirmed</p><h1 className="mt-3 font-display text-4xl font-bold sm:text-6xl">Thank you for shopping with us.</h1><p className="mt-4 max-w-md text-sm leading-relaxed text-smoke">Your order <strong className="text-ink">{order.order_number}</strong> has been placed with cash on delivery. We’ll keep you updated as it moves.</p><div className="mt-8 flex gap-3"><Link to="/" className="rounded-full bg-ink px-7 py-3.5 text-sm font-bold text-white hover:bg-accent">Continue shopping</Link><Link to="/account" className="rounded-full border border-ink px-7 py-3.5 text-sm font-bold hover:bg-ink hover:text-white">View account</Link></div></main>;

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');
    setSaving(true);
    try {
      if (!items.length) throw new Error('Your bag is empty. Add a product before checkout.');
      if (payment === 'online') throw new Error('Online payments are being connected. Please choose Cash on Delivery for now.');
      const shippingAddress = { id: '', user_id: session.user.id, label: 'Checkout', ...form, is_default: false } as Address;
      const created = await accountApi.placeOrder({
        items: items.map((item) => ({ product: item.product!, quantity: item.quantity, size: item.size, color: item.color })),
        address: shippingAddress,
        subtotal,
        discount: 0,
        shippingFee: shipping,
        total,
        couponCode: null,
        paymentMethod: 'cod',
      });
      await clearCart();
      setOrder(created);
    } catch (nextError) {
      setError(nextError instanceof Error ? nextError.message : 'Unable to place the order right now.');
    } finally {
      setSaving(false);
    }
  }

  function update(field: keyof AddressForm, value: string) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  return <main className="container-x py-12 sm:py-20"><button onClick={() => navigate(-1)} className="mb-8 flex items-center gap-2 text-sm font-bold text-smoke hover:text-ink"><ChevronLeft size={16} /> Back to bag</button><div className="grid gap-10 lg:grid-cols-[1fr_380px]"><div><p className="eyebrow text-accent">Secure checkout</p><h1 className="mt-3 font-display text-4xl font-bold sm:text-6xl">Almost there.</h1><form onSubmit={submit} className="mt-10 space-y-8"><section><div className="flex items-center gap-3"><span className="grid h-8 w-8 place-items-center rounded-full bg-ink text-sm font-bold text-white">1</span><h2 className="font-display text-xl font-bold">Delivery address</h2></div><div className="mt-5 grid gap-4 rounded-3xl bg-white p-5 shadow-card sm:grid-cols-2 sm:p-7"><Field label="Full name" value={form.full_name} onChange={(value) => update('full_name', value)} required /><Field label="Phone number" value={form.phone} onChange={(value) => update('phone', value)} required /><Field label="Address" value={form.line1} onChange={(value) => update('line1', value)} required wide /><Field label="Apartment, suite (optional)" value={form.line2 ?? ''} onChange={(value) => update('line2', value)} wide /><Field label="City" value={form.city} onChange={(value) => update('city', value)} required /><Field label="State" value={form.state} onChange={(value) => update('state', value)} required /><Field label="Pincode" value={form.pincode} onChange={(value) => update('pincode', value)} required /></div></section><section><div className="flex items-center gap-3"><span className="grid h-8 w-8 place-items-center rounded-full bg-ink text-sm font-bold text-white">2</span><h2 className="font-display text-xl font-bold">Payment method</h2></div><div className="mt-5 grid gap-3"><label className={`flex cursor-pointer items-center justify-between rounded-3xl border bg-white p-5 ${payment === 'cod' ? 'border-ink' : 'border-line'}`}><span className="flex items-center gap-3"><input type="radio" checked={payment === 'cod'} onChange={() => setPayment('cod')} /> <span><strong className="block text-sm">Cash on Delivery</strong><small className="text-xs text-smoke">Pay when your order arrives</small></span></span><Truck size={18} className="text-accent" /></label><label className="flex cursor-pointer items-center justify-between rounded-3xl border border-line bg-white p-5 opacity-60"><span className="flex items-center gap-3"><input type="radio" checked={payment === 'online'} onChange={() => setPayment('online')} /> <span><strong className="block text-sm">Card / UPI</strong><small className="text-xs text-smoke">Online payment coming soon</small></span></span><ShieldCheck size={18} /></label></div></section>{error && <p className="rounded-2xl bg-error/10 px-4 py-3 text-sm text-error">{error}</p>}<button disabled={saving || !items.length} className="flex w-full items-center justify-center gap-2 rounded-full bg-ink py-4 text-sm font-bold text-white transition hover:bg-accent disabled:cursor-not-allowed disabled:opacity-50">{saving ? <LoaderCircle size={18} className="animate-spin" /> : 'Place order'}</button></form></div><aside className="h-fit rounded-3xl bg-white p-6 shadow-card lg:sticky lg:top-28"><p className="eyebrow text-smoke">Order summary</p><div className="mt-5 space-y-4">{items.map((item) => <div key={item.id} className="flex gap-3"><img src={item.product?.images[0]} alt="" className="h-14 w-14 rounded-xl object-cover" /><div className="min-w-0 flex-1"><p className="truncate text-sm font-semibold">{item.product?.name}</p><p className="text-xs text-smoke">Qty {item.quantity}</p></div><span className="text-sm font-bold">{formatINR(effectivePrice(item.product!) * item.quantity)}</span></div>)}</div><div className="mt-6 space-y-3 border-t border-line pt-5 text-sm"><div className="flex justify-between"><span className="text-smoke">Subtotal</span><span className="font-bold">{formatINR(subtotal)}</span></div><div className="flex justify-between"><span className="text-smoke">Shipping</span><span className="font-bold">{shipping ? formatINR(shipping) : 'Free'}</span></div><div className="flex justify-between border-t border-line pt-4"><span className="font-display font-bold">Total</span><span className="font-display text-xl font-bold">{formatINR(total)}</span></div></div><div className="mt-6 flex items-start gap-3 rounded-2xl bg-paper p-4 text-xs leading-relaxed text-smoke"><MapPin size={16} className="mt-0.5 shrink-0 text-accent" />Delivering across India. Free shipping above Rs 999.</div></aside></div></main>;
}

function Field({ label, value, onChange, required = false, wide = false }: { label: string; value: string; onChange: (value: string) => void; required?: boolean; wide?: boolean }) {
  return <label className={`block text-sm font-semibold ${wide ? 'sm:col-span-2' : ''}`}>{label}<input required={required} value={value} onChange={(event) => onChange(event.target.value)} className="mt-2 w-full rounded-2xl border border-line bg-paper px-4 py-3.5 text-sm font-normal outline-none focus:border-ink" /></label>;
}
