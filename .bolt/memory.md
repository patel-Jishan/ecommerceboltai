# Project memory

## Product intent & audience

- **NEXORA**: consumer-facing brand site, likely e-commerce or retail (footer includes Privacy, Terms, Returns policy links).
- Core pages: Home, About, Contact, Privacy, Terms, Returns.
- Contact form intended for customer inquiries.

## Brand personality & voice

- NEXORA brand language: polished, distinctive, production-worthy.
- Consistent visual language maintained across all newly added pages.

## Visual design & UX direction

- All pages share a unified NEXORA aesthetic (layout, typography, spacing, components).
- Contact form includes clear on-screen submission confirmation state.
- Footer policy links route to real page destinations, not 404 fallback.

## Decisions, constraints & rationale

- 404 on About/Contact was caused by missing routes, not a system crash; resolved by adding page components and route registrations.
- Added About, Contact, Privacy, Terms, Returns pages in one pass.
- Framework stack: Vite + React, JSX, Tailwind CSS, Lucide React icons, `@/` path alias → `src/`.
- App builds and passes checks after route additions.

## Open questions & assumptions

- Contact form is UI-only; no email delivery or backend integration yet.
- Policy page content (Privacy, Terms, Returns) may be placeholder until legal/real copy is supplied.
- No product catalog or pricing details known yet.