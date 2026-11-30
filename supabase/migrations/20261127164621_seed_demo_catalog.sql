/*
# Seed demo catalog: categories, subcategories, products, banners, campaigns, coupons, settings

1. Purpose
- Populate the storefront with realistic Indian-market demo data so every page has
  real backend content from first load. Admin can change all of it afterwards.

2. Data
- 13 categories with subcategories; 22 products with royalty-free Pexels photos.
- 5 homepage banners, 6 festival campaigns, 3 coupons, 1 store settings row.

3. Security
- No policy changes. Public catalog tables only. Idempotent via ON CONFLICT DO NOTHING.
*/

INSERT INTO categories (name, slug, description, display_order, is_active) VALUES
('Electronics', 'electronics', 'Audio, mobiles and smart technology', 1, true),
('Fashion', 'fashion', 'Seasonal edits and statement pieces', 2, true),
('Mens Clothing', 'mens-clothing', 'Tailoring and everyday essentials', 3, true),
('Womens Clothing', 'womens-clothing', 'Dresses, knits and silhouettes', 4, true),
('Kids & Baby', 'kids-baby', 'Playful essentials for little ones', 5, true),
('Home & Kitchen', 'home-kitchen', 'Objects for beautiful living', 6, true),
('Beauty & Personal Care', 'beauty-personal-care', 'Skincare rituals and colour', 7, true),
('Sports & Fitness', 'sports-fitness', 'Train, recover, repeat', 8, true),
('Footwear', 'footwear', 'Sneakers, boots and everything between', 9, true),
('Watches & Accessories', 'watches-accessories', 'Timepieces and finishing touches', 10, true),
('Toys & Games', 'toys-games', 'Play, build and imagine', 11, true),
('Grocery', 'grocery', 'Everyday staples, delivered', 12, true),
('Automotive Accessories', 'automotive-accessories', 'Upgrade every drive', 13, true)
ON CONFLICT (slug) DO NOTHING;

INSERT INTO subcategories (category_id, name, slug, display_order) VALUES
((SELECT id FROM categories WHERE slug='electronics'), 'Audio', 'audio', 1),
((SELECT id FROM categories WHERE slug='electronics'), 'Mobiles', 'mobiles', 2),
((SELECT id FROM categories WHERE slug='mens-clothing'), 'Shirts', 'shirts', 1),
((SELECT id FROM categories WHERE slug='mens-clothing'), 'Blazers', 'blazers', 2),
((SELECT id FROM categories WHERE slug='womens-clothing'), 'Dresses', 'dresses', 1),
((SELECT id FROM categories WHERE slug='home-kitchen'), 'Decor', 'decor', 1),
((SELECT id FROM categories WHERE slug='home-kitchen'), 'Dining', 'dining', 2),
((SELECT id FROM categories WHERE slug='home-kitchen'), 'Kitchen Tools', 'kitchen-tools', 3),
((SELECT id FROM categories WHERE slug='beauty-personal-care'), 'Skincare', 'skincare', 1),
((SELECT id FROM categories WHERE slug='beauty-personal-care'), 'Makeup', 'makeup', 2),
((SELECT id FROM categories WHERE slug='footwear'), 'Sneakers', 'sneakers', 1),
((SELECT id FROM categories WHERE slug='watches-accessories'), 'Wrist Watches', 'wrist-watches', 1)
ON CONFLICT DO NOTHING;

INSERT INTO products (name, slug, description, brand, sku, category_id, subcategory_id, specs, price, discounted_price, stock_quantity, sizes, colors, images, rating, num_reviews, is_featured, is_trending, is_new, is_bestseller, on_sale)
SELECT v.name, v.slug, v.description, v.brand, v.sku,
  (SELECT id FROM categories WHERE slug = v.cat),
  (SELECT id FROM subcategories WHERE slug = v.sub),
  v.specs, v.price, v.dp, v.stock, v.sizes, v.colors, v.images,
  v.rating, v.reviews, v.featured, v.trending, v.is_new, v.bestseller, v.sale
FROM (VALUES
 ('Aura Sound Pro X1 Wireless Headphones','aura-sound-pro-x1',
  'Reference-grade 40mm drivers with adaptive noise cancellation, 60-hour battery and memory-foam earcups finished in brushed aluminium. Tuned in collaboration with studio engineers for a wide, detailed soundstage.',
  'Aura Audio','AUR-HP-X1','electronics','audio',
  '[{"label":"Driver","value":"40mm dynamic"},{"label":"Battery","value":"60 hours"},{"label":"ANC","value":"Adaptive hybrid"},{"label":"Weight","value":"248g"}]'::jsonb,
  24999, 17999, 42, '{}'::text[], ARRAY['Charcoal','Ivory']::text[],
  ARRAY['https://images.pexels.com/photos/8038331/pexels-photo-8038331.jpeg','https://images.pexels.com/photos/3394654/pexels-photo-3394654.jpeg']::text[],
  4.8, 214, true, true, false, true, true),
 ('Aura Buds Mini True Wireless Earbuds','aura-buds-mini',
  'Featherweight buds with dual-device pairing, transparency mode and IPX5 sweat resistance. The charging case slips into any pocket and adds three extra charges.',
  'Aura Audio','AUR-EB-MINI','electronics','audio',
  '[{"label":"Battery","value":"30 hours with case"},{"label":"Rating","value":"IPX5"},{"label":"Codec","value":"AAC"}]'::jsonb,
  8999, 5499, 88, '{}'::text[], ARRAY['Black','White']::text[],
  ARRAY['https://images.pexels.com/photos/16703772/pexels-photo-16703772.jpeg','https://images.pexels.com/photos/33298188/pexels-photo-33298188.jpeg']::text[],
  4.6, 341, false, true, true, false, true),
 ('Studio One Over-Ear Reference Headphones','studio-one-over-ear',
  'A closed-back studio monitor headphone with a neutral response curve, detachable braided cable and replaceable velour pads built for long mixing sessions.',
  'Aura Audio','AUR-HP-S1','electronics','audio',
  '[{"label":"Response","value":"10Hz-30kHz"},{"label":"Impedance","value":"80 ohm"},{"label":"Cable","value":"Detachable 2.5m"}]'::jsonb,
  14499, 11999, 25, '{}'::text[], ARRAY['Black']::text[],
  ARRAY['https://images.pexels.com/photos/3394663/pexels-photo-3394663.jpeg','https://images.pexels.com/photos/8038331/pexels-photo-8038331.jpeg']::text[],
  4.7, 96, true, false, false, false, true),
 ('Nova X5 Pro 5G Smartphone 8GB 256GB','nova-x5-pro',
  'A flagship experience with a 6.7-inch 120Hz AMOLED display, 50MP OIS camera system and 67W fast charging. Wrapped in gorilla glass with an aerospace aluminium frame.',
  'Nova Tech','NV-X5-PRO','electronics','mobiles',
  '[{"label":"Display","value":"6.7-inch AMOLED 120Hz"},{"label":"Camera","value":"50MP OIS dual"},{"label":"Battery","value":"5000mAh 67W"},{"label":"Storage","value":"256GB"}]'::jsonb,
  42999, 36999, 30, '{}'::text[], ARRAY['Midnight','Frost']::text[],
  ARRAY['https://images.pexels.com/photos/19217223/pexels-photo-19217223.jpeg','https://images.pexels.com/photos/8154664/pexels-photo-8154664.jpeg']::text[],
  4.5, 189, true, true, true, true, true),
 ('Nova Lite 5G Smartphone 6GB 128GB','nova-lite-5g',
  'Everything essential, nothing extra. A crisp 90Hz display, clean software and a two-day battery in a slim polycarbonate body.',
  'Nova Tech','NV-LITE-5G','electronics','mobiles',
  '[{"label":"Display","value":"6.5-inch 90Hz"},{"label":"Battery","value":"5000mAh"},{"label":"Storage","value":"128GB"}]'::jsonb,
  21999, 18499, 55, '{}'::text[], ARRAY['Graphite','Mint']::text[],
  ARRAY['https://images.pexels.com/photos/30173133/pexels-photo-30173133.jpeg','https://images.pexels.com/photos/19217223/pexels-photo-19217223.jpeg']::text[],
  4.3, 122, false, false, true, false, true),
 ('Meridian Chrono Automatic Watch','meridian-chrono-automatic',
  'A Swiss-movement automatic chronograph with sapphire crystal, exhibition caseback and hand-finished steel bracelet. Water resistant to 100 metres.',
  'Meridian','MR-CH-401','watches-accessories','wrist-watches',
  '[{"label":"Movement","value":"Automatic chronograph"},{"label":"Crystal","value":"Sapphire"},{"label":"Water resistance","value":"100m"}]'::jsonb,
  34999, 27499, 12, '{}'::text[], ARRAY['Steel','Gold']::text[],
  ARRAY['https://images.pexels.com/photos/33058091/pexels-photo-33058091.jpeg','https://images.pexels.com/photos/190819/pexels-photo-190819.jpeg']::text[],
  4.9, 67, true, false, false, true, true),
 ('Meridian Classic Leather Watch','meridian-classic-leather',
  'A slim dress watch with a two-hand layout, sunray dial and full-grain Italian leather strap that ages beautifully.',
  'Meridian','MR-CL-210','watches-accessories','wrist-watches',
  '[{"label":"Movement","value":"Quartz"},{"label":"Case","value":"40mm steel"},{"label":"Strap","value":"Italian leather"}]'::jsonb,
  12999, 9999, 34, '{}'::text[], ARRAY['Brown','Black']::text[],
  ARRAY['https://images.pexels.com/photos/13002000/pexels-photo-13002000.jpeg','https://images.pexels.com/photos/5062899/pexels-photo-5062899.png']::text[],
  4.6, 88, false, true, false, false, true),
 ('Onyx Stealth Diver Watch','onyx-stealth-diver',
  'Matte black on matte black. A 200m dive watch with luminous markers, ceramic bezel and a solid end-link bracelet.',
  'Onyx','OX-DV-77','watches-accessories','wrist-watches',
  '[{"label":"Water resistance","value":"200m"},{"label":"Bezel","value":"Ceramic"},{"label":"Lug width","value":"22mm"}]'::jsonb,
  18999, 15499, 18, '{}'::text[], ARRAY['Onyx']::text[],
  ARRAY['https://images.pexels.com/photos/8839887/pexels-photo-8839887.jpeg','https://images.pexels.com/photos/39620354/pexels-photo-39620354.jpeg']::text[],
  4.7, 45, false, false, true, false, true),
 ('Velocity Air Runner Sneakers','velocity-air-runner',
  'A daily trainer with responsive foam, engineered mesh upper and a rocker geometry that keeps your stride light over long distances.',
  'Velocity','VL-AR-01','footwear','sneakers',
  '[{"label":"Drop","value":"8mm"},{"label":"Weight","value":"236g"},{"label":"Use","value":"Road running"}]'::jsonb,
  7999, 5999, 60, ARRAY['UK6','UK7','UK8','UK9','UK10']::text[], ARRAY['White','Black','Neon']::text[],
  ARRAY['https://images.pexels.com/photos/16947159/pexels-photo-16947159/free-photo-of-sports-shoe-studio-shoot.jpeg','https://images.pexels.com/photos/8979071/pexels-photo-8979071.jpeg']::text[],
  4.6, 412, true, true, false, true, true),
 ('Cloudstep Court Sneakers','cloudstep-court',
  'A low-profile court silhouette in full-grain leather with a cushioned insole and gum outsole. Goes with everything, wears with everything.',
  'Cloudstep','CS-CT-02','footwear','sneakers',
  '[{"label":"Upper","value":"Leather"},{"label":"Sole","value":"Gum rubber"}]'::jsonb,
  6499, 4299, 74, ARRAY['UK6','UK7','UK8','UK9']::text[], ARRAY['White','Sage']::text[],
  ARRAY['https://images.pexels.com/photos/16947117/pexels-photo-16947117/free-photo-of-shoe-hovering-on-white-background.jpeg','https://images.pexels.com/photos/12725054/pexels-photo-12725054.jpeg']::text[],
  4.4, 203, false, true, false, false, true),
 ('Streetline High-Top Sneakers','streetline-high-top',
  'Statement high-tops with a padded collar, contrast stitching and a suede-and-canvas upper that breaks in fast.',
  'Streetline','SL-HT-09','footwear','sneakers',
  '[{"label":"Upper","value":"Suede and canvas"},{"label":"Collar","value":"Padded"}]'::jsonb,
  5999, 4499, 41, ARRAY['UK6','UK7','UK8','UK9','UK10']::text[], ARRAY['Black','Olive']::text[],
  ARRAY['https://images.pexels.com/photos/5413294/pexels-photo-5413294.jpeg','https://images.pexels.com/photos/20066686/pexels-photo-20066686.jpeg']::text[],
  4.5, 156, false, false, true, false, true),
 ('Everyday Canvas Sneakers','everyday-canvas',
  'Simple, honest canvas sneakers with a vulcanised sole. The pair you reach for without thinking.',
  'Cloudstep','CS-CN-03','footwear','sneakers',
  '[{"label":"Upper","value":"Cotton canvas"},{"label":"Sole","value":"Vulcanised rubber"}]'::jsonb,
  3499, 2299, 96, ARRAY['UK5','UK6','UK7','UK8']::text[], ARRAY['White','Navy']::text[],
  ARRAY['https://images.pexels.com/photos/1027130/pexels-photo-1027130.jpeg','https://images.pexels.com/photos/35618111/pexels-photo-35618111.jpeg']::text[],
  4.2, 287, false, false, false, true, true),
 ('Lumiere Glow Vitamin C Serum','lumiere-glow-serum',
  'A 15% stabilized vitamin C serum with ferulic acid that fades dark spots and restores radiance in four weeks. Fragrance-free and dermatologist tested.',
  'Lumiere','LM-SK-101','beauty-personal-care','skincare',
  '[{"label":"Volume","value":"30ml"},{"label":"Key actives","value":"15% Vitamin C, Ferulic acid"},{"label":"Skin type","value":"All"}]'::jsonb,
  2499, 1899, 130, '{}'::text[], ARRAY['Universal']::text[],
  ARRAY['https://images.pexels.com/photos/31552020/pexels-photo-31552020.jpeg','https://images.pexels.com/photos/7446413/pexels-photo-7446413.jpeg']::text[],
  4.7, 523, true, false, true, true, true),
 ('Lumiere Velvet Matte Lipstick Set','lumiere-lipstick-set',
  'Three best-selling matte shades with a weightless velvet finish and eight-hour wear. Enriched with vitamin E so lips never feel dry.',
  'Lumiere','LM-MK-220','beauty-personal-care','makeup',
  '[{"label":"Shades","value":"3-piece set"},{"label":"Finish","value":"Velvet matte"},{"label":"Wear","value":"8 hours"}]'::jsonb,
  1999, 1499, 85, '{}'::text[], ARRAY['Brick','Rose','Plum']::text[],
  ARRAY['https://images.pexels.com/photos/9748717/pexels-photo-9748717.jpeg','https://images.pexels.com/photos/23228944/pexels-photo-23228944.jpeg']::text[],
  4.5, 318, false, true, false, true, true),
 ('Aurum Skincare Ritual Set','aurum-ritual-set',
  'A four-step ritual: gentle cleanser, hydrating essence, barrier cream and overnight mask. Housed in refillable glass vessels.',
  'Aurum','AU-SK-300','beauty-personal-care','skincare',
  '[{"label":"Steps","value":"4-piece ritual"},{"label":"Packaging","value":"Refillable glass"}]'::jsonb,
  4999, 3799, 38, '{}'::text[], ARRAY['Universal']::text[],
  ARRAY['https://images.pexels.com/photos/17545641/pexels-photo-17545641/free-photo-of-close-up-of-cosmetics.jpeg','https://images.pexels.com/photos/31552020/pexels-photo-31552020.jpeg']::text[],
  4.8, 141, true, false, true, false, true),
 ('Atelier Oversized Cotton Shirt','atelier-oversized-shirt',
  'Cut from 2-fold Egyptian cotton with a soft collar and mother-of-pearl buttons. Designed oversized, wears effortlessly.',
  'Atelier','AT-SH-501','mens-clothing','shirts',
  '[{"label":"Fabric","value":"Egyptian cotton"},{"label":"Fit","value":"Oversized"},{"label":"Care","value":"Machine wash cold"}]'::jsonb,
  2999, 2199, 64, ARRAY['S','M','L','XL']::text[], ARRAY['White','Sky','Sand']::text[],
  ARRAY['https://images.pexels.com/photos/38256849/pexels-photo-38256849.jpeg','https://images.pexels.com/photos/36983437/pexels-photo-36983437.jpeg']::text[],
  4.4, 97, false, true, true, false, true),
 ('Atelier Tailored Linen Blazer','atelier-linen-blazer',
  'A half-lined summer blazer in breathable Irish linen with patch pockets and a soft shoulder. Sharp without trying.',
  'Atelier','AT-BZ-510','mens-clothing','blazers',
  '[{"label":"Fabric","value":"100% linen"},{"label":"Lining","value":"Half-lined"},{"label":"Fit","value":"Tailored"}]'::jsonb,
  8999, 6999, 22, ARRAY['S','M','L','XL']::text[], ARRAY['Ecru','Navy']::text[],
  ARRAY['https://images.pexels.com/photos/35220235/pexels-photo-35220235.jpeg','https://images.pexels.com/photos/9241744/pexels-photo-9241744.jpeg']::text[],
  4.6, 58, true, false, false, false, true),
 ('Elan Satin Slip Dress','elan-satin-slip-dress',
  'A bias-cut satin midi slip with adjustable straps and a subtle cowl back. Moves like liquid, photographs like a dream.',
  'Elan','EL-DR-701','womens-clothing','dresses',
  '[{"label":"Fabric","value":"Satin crepe"},{"label":"Length","value":"Midi"},{"label":"Care","value":"Dry clean"}]'::jsonb,
  5499, 4199, 33, ARRAY['XS','S','M','L']::text[], ARRAY['Champagne','Emerald']::text[],
  ARRAY['https://images.pexels.com/photos/11036273/pexels-photo-11036273.jpeg','https://images.pexels.com/photos/38290948/pexels-photo-38290948.jpeg']::text[],
  4.7, 76, true, true, true, false, true),
 ('Casa Ceramic Vase Set','casa-vase-set',
  'Three hand-thrown stoneware vases in graduated heights with a reactive glaze, so no two are identical.',
  'Casa Living','CL-DC-801','home-kitchen','decor',
  '[{"label":"Material","value":"Stoneware"},{"label":"Pieces","value":"Set of 3"},{"label":"Finish","value":"Reactive glaze"}]'::jsonb,
  2799, 1999, 47, '{}'::text[], ARRAY['Ivory']::text[],
  ARRAY['https://images.pexels.com/photos/15602694/pexels-photo-15602694/free-photo-of-ceramic-bowls-and-eucalyptus-twigs-in-a-vase-on-a-table.jpeg','https://images.pexels.com/photos/7512041/pexels-photo-7512041.jpeg']::text[],
  4.5, 64, false, false, true, false, true),
 ('Casa Modern Dinnerware Set 16 Piece','casa-dinnerware-16',
  'Sixteen pieces of chip-resistant stoneware: dinner plates, side plates, bowls and mugs in a warm matte glaze. Dishwasher and microwave safe.',
  'Casa Living','CL-DN-810','home-kitchen','dining',
  '[{"label":"Pieces","value":"16"},{"label":"Material","value":"Stoneware"},{"label":"Safe","value":"Dishwasher and microwave"}]'::jsonb,
  5999, 4499, 29, '{}'::text[], ARRAY['Stone','Slate']::text[],
  ARRAY['https://images.pexels.com/photos/7535018/pexels-photo-7535018.jpeg','https://images.pexels.com/photos/7031759/pexels-photo-7031759.jpeg']::text[],
  4.6, 89, false, false, false, true, true),
 ('Brew Master Pour-Over Coffee Set','brew-master-set',
  'A borosilicate carafe, stainless dripper and precision kettle spout. Everything needed for a slow Sunday brew.',
  'Casa Living','CL-KT-820','home-kitchen','kitchen-tools',
  '[{"label":"Carafe","value":"600ml borosilicate"},{"label":"Dripper","value":"Stainless steel"}]'::jsonb,
  3499, 2799, 52, '{}'::text[], ARRAY['Clear']::text[],
  ARRAY['https://images.pexels.com/photos/9757618/pexels-photo-9757618.png','https://images.pexels.com/photos/19227248/pexels-photo-19227248.jpeg']::text[],
  4.4, 73, false, false, false, false, true),
 ('Haven Room Diffuser Trio','haven-diffuser-trio',
  'Three reed diffusers with 90-day scent life: sandalwood, white fig and amber cedar. Phthalate-free oils in glass vessels.',
  'Casa Living','CL-DC-830','home-kitchen','decor',
  '[{"label":"Scent life","value":"90 days each"},{"label":"Notes","value":"Sandalwood, fig, cedar"}]'::jsonb,
  2999, 2499, 44, '{}'::text[], ARRAY['Assorted']::text[],
  ARRAY['https://images.pexels.com/photos/35189746/pexels-photo-35189746.jpeg','https://images.pexels.com/photos/27059630/pexels-photo-27059630.jpeg']::text[],
  4.3, 51, false, false, true, false, true)
) AS v(name, slug, description, brand, sku, cat, sub, specs, price, dp, stock, sizes, colors, images, rating, reviews, featured, trending, is_new, bestseller, sale)
ON CONFLICT (slug) DO NOTHING;

INSERT INTO banners (title, subtitle, description, image_desktop, image_mobile, cta_text, cta_link, display_order, start_date, end_date, is_active)
SELECT v.title, v.subtitle, v.description, v.img_d, v.img_m, v.cta, v.link, v.ord, now() - interval '1 day', now() + interval '90 days', true
FROM (VALUES
 ('The New Season Edit','AURA ONE','Fresh silhouettes, timeless audio and objects made to last. Discover the pieces defining this season.',
  'https://images.pexels.com/photos/38256849/pexels-photo-38256849.jpeg','https://images.pexels.com/photos/36983437/pexels-photo-36983437.jpeg','Shop the Edit','/shop',1),
 ('Sound, Perfected','Flagship Audio','Adaptive noise cancellation and 60-hour battery. Meet the Aura Sound Pro X1.',
  'https://images.pexels.com/photos/8038331/pexels-photo-8038331.jpeg','https://images.pexels.com/photos/3394654/pexels-photo-3394654.jpeg','Explore Audio','/shop?category=electronics',2),
 ('Wrist Icons','Timepieces','Swiss movements, sapphire crystal and hand-finished bracelets for every occasion.',
  'https://images.pexels.com/photos/39640293/pexels-photo-39640293.jpeg','https://images.pexels.com/photos/33058091/pexels-photo-33058091.jpeg','View Watches','/shop?category=watches-accessories',3),
 ('The Glow Edit','Beauty Rituals','Dermatologist-tested skincare and weightless colour. Radiance, simplified.',
  'https://images.pexels.com/photos/7446413/pexels-photo-7446413.jpeg','https://images.pexels.com/photos/31552020/pexels-photo-31552020.jpeg','Shop Beauty','/shop?category=beauty-personal-care',4),
 ('Step Into Comfort','Footwear Week','Cushioned foams, premium leathers and silhouettes for every stride. Up to 40% off.',
  'https://images.pexels.com/photos/16947159/pexels-photo-16947159/free-photo-of-sports-shoe-studio-shoot.jpeg','https://images.pexels.com/photos/8979071/pexels-photo-8979071.jpeg','Shop Footwear','/shop?category=footwear',5)
) AS v(title, subtitle, description, img_d, img_m, cta, link, ord);

INSERT INTO campaigns (name, slug, description, image_url, cta_text, cta_link, start_date, end_date, is_active, display_order)
SELECT v.name, v.slug, v.description, v.img, v.cta, v.link, now() - interval '1 day', now() + interval '60 days', true, v.ord
FROM (VALUES
 ('Diwali Sale','diwali-sale','Festive prices on everything you love. Extra savings with AURA10.','https://images.pexels.com/photos/35505513/pexels-photo-35505513.jpeg','Shop Deals','/shop?deals=true',1),
 ('End of Season Sale','end-of-season-sale','Final markdowns across fashion and footwear.','https://images.pexels.com/photos/35220235/pexels-photo-35220235.jpeg','Shop Fashion','/shop?category=mens-clothing',2),
 ('Flash Sale','flash-sale','48 hours only. Lightning prices on trending picks.','https://images.pexels.com/photos/16703772/pexels-photo-16703772.jpeg','Grab Now','/shop?deals=true',3),
 ('Monsoon Sale','monsoon-sale','Rainy day comforts for home, kitchen and beyond.','https://images.pexels.com/photos/27059630/pexels-photo-27059630.jpeg','Shop Home','/shop?category=home-kitchen',4),
 ('Christmas Sale','christmas-sale','Gifting, solved. Curated sets and premium picks.','https://images.pexels.com/photos/23228944/pexels-photo-23228944.jpeg','Gift Ideas','/shop',5),
 ('New Year Sale','new-year-sale','Start 2027 with something exceptional.','https://images.pexels.com/photos/8839887/pexels-photo-8839887.jpeg','Shop Now','/shop?deals=true',6)
) AS v(name, slug, description, img, cta, link, ord)
ON CONFLICT (slug) DO NOTHING;

INSERT INTO coupons (code, discount_type, discount_value, min_order_amount, max_discount, start_date, end_date, usage_limit, usage_limit_per_customer, is_active) VALUES
('AURA10','percent',10,999,1000, now() - interval '1 day', now() + interval '90 days', 1000, 5, true),
('FIRST200','fixed',200,1499,NULL, now() - interval '1 day', now() + interval '90 days', 500, 1, true),
('FESTIVE25','percent',25,4999,2500, now() - interval '1 day', now() + interval '45 days', 200, 2, true)
ON CONFLICT (code) DO NOTHING;

INSERT INTO store_settings (id, store_name, announcement, support_email, support_phone, cod_enabled, free_shipping_threshold, shipping_fee, social_instagram, social_twitter, social_facebook)
SELECT 1, 'AURA', 'Complimentary shipping on orders above Rs 999  |  Easy 7-day returns  |  New season drops live now',
'care@aura.store', '+91 98765 43210', true, 999, 99,
'https://instagram.com', 'https://twitter.com', 'https://facebook.com'
WHERE NOT EXISTS (SELECT 1 FROM store_settings WHERE id = 1);
