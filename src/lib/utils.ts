export function formatINR(value: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(value);
}

export function effectivePrice(p: { price: number; discounted_price: number | null }): number {
  return p.discounted_price ?? p.price;
}

export function discountPercent(p: { price: number; discounted_price: number | null }): number {
  if (!p.discounted_price || p.discounted_price >= p.price) return 0;
  return Math.round(((p.price - p.discounted_price) / p.price) * 100);
}

export function orderNumber(): string {
  const rand = Math.random().toString(36).slice(2, 8).toUpperCase();
  return `NX-${Date.now().toString(36).toUpperCase()}-${rand}`;
}

export function formatDate(d: string | null | undefined): string {
  if (!d) return '—';
  return new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}

export function statusLabel(s: string): string {
  return s.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
}

export function cn(...parts: (string | false | null | undefined)[]): string {
  return parts.filter(Boolean).join(' ');
}
