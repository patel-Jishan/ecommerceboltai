import { Link } from 'react-router-dom';
import { Instagram, Twitter, Facebook, Mail, Phone, MapPin } from 'lucide-react';
import type { Category, StoreSettings } from '../lib/types';

export default function Footer({ categories, settings }: { categories: Category[]; settings: StoreSettings | null }) {
  return (
    <footer className="bg-ink text-paper">
      <div className="container-x grid gap-12 py-16 md:grid-cols-2 lg:grid-cols-4">
        <div>
          <Link to="/" className="font-display text-2xl font-extrabold">
            NEXORA<span className="text-accent">.</span>
          </Link>
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-paper/60">
            A new standard of shopping. Curated electronics, fashion, beauty and home essentials, delivered across India with care.
          </p>
          <div className="mt-6 flex gap-3">
            {[
              { icon: Instagram, href: settings?.social_instagram },
              { icon: Twitter, href: settings?.social_twitter },
              { icon: Facebook, href: settings?.social_facebook },
            ].map(
              (s, i) =>
                s.href && (
                  <a
                    key={i}
                    href={s.href}
                    target="_blank"
                    rel="noreferrer"
                    className="grid h-10 w-10 place-items-center rounded-full border border-white/15 transition hover:border-accent hover:bg-accent"
                  >
                    <s.icon size={16} />
                  </a>
                )
            )}
          </div>
        </div>

        <div>
          <p className="eyebrow text-paper/50">Shop</p>
          <ul className="mt-5 space-y-2.5 text-sm">
            {categories.slice(0, 7).map((c) => (
              <li key={c.id}>
                <Link to={`/shop?category=${c.slug}`} className="text-paper/70 transition hover:text-accent">
                  {c.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <p className="eyebrow text-paper/50">Company</p>
          <ul className="mt-5 space-y-2.5 text-sm">
            {[
              { to: '/about', label: 'About Us' },
              { to: '/contact', label: 'Contact Us' },
              { to: '/policies/privacy', label: 'Privacy Policy' },
              { to: '/policies/terms', label: 'Terms & Conditions' },
              { to: '/policies/returns', label: 'Return & Refund Policy' },
            ].map((l) => (
              <li key={l.to}>
                <Link to={l.to} className="text-paper/70 transition hover:text-accent">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <p className="eyebrow text-paper/50">Support</p>
          <ul className="mt-5 space-y-3 text-sm text-paper/70">
            {settings?.support_email && (
              <li className="flex items-center gap-3">
                <Mail size={15} className="text-accent" /> {settings.support_email}
              </li>
            )}
            {settings?.support_phone && (
              <li className="flex items-center gap-3">
                <Phone size={15} className="text-accent" /> {settings.support_phone}
              </li>
            )}
            <li className="flex items-center gap-3">
              <MapPin size={15} className="text-accent" /> Delivering across India
            </li>
          </ul>
          <div className="mt-6">
            <p className="eyebrow text-paper/50">Newsletter</p>
            <form
              className="mt-3 flex overflow-hidden rounded-full border border-white/15 focus-within:border-accent"
              onSubmit={(e) => {
                e.preventDefault();
                const input = e.currentTarget.querySelector('input');
                if (input) input.value = '';
                const note = e.currentTarget.querySelector('span');
                if (note) note.textContent = 'Subscribed. Welcome to the list.';
              }}
            >
              <input
                type="email"
                required
                placeholder="Email address"
                className="w-full bg-transparent px-4 py-2.5 text-sm outline-none placeholder:text-paper/40"
              />
              <button className="bg-accent px-5 text-sm font-bold transition hover:bg-accent-hover">Join</button>
            </form>
            <span className="mt-2 block text-xs text-paper/50" />
          </div>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="container-x flex flex-col items-center justify-between gap-2 py-6 text-xs text-paper/40 sm:flex-row">
          <p>© {new Date().getFullYear()} NEXORA Retail Pvt. Ltd. All rights reserved.</p>
          <p>Crafted in India.</p>
        </div>
      </div>
    </footer>
  );
}
