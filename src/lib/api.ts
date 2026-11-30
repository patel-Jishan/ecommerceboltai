import { supabase } from './supabase';
import type {
  Address, Banner, Campaign, Category, Coupon, Order, OrderItem,
  Product, Profile, Review, StoreSettings, Subcategory, WishlistItem, CartItem,
} from './types';
import { orderNumber } from './utils';

/* ---------------- catalog ---------------- */

export const catalogApi = {
  async categories(activeOnly = true) {
    let q = supabase.from('categories').select('*').order('display_order');
    if (activeOnly) q = q.eq('is_active', true);
    const { data, error } = await q;
    if (error) throw error;
    return (data ?? []) as Category[];
  },
  async allCategories() {
    const { data, error } = await supabase.from('categories').select('*').order('display_order');
    if (error) throw error;
    return (data ?? []) as Category[];
  },
  async subcategories(categoryId?: string) {
    let q = supabase.from('subcategories').select('*').order('display_order');
    if (categoryId) q = q.eq('category_id', categoryId);
    const { data, error } = await q;
    if (error) throw error;
    return (data ?? []) as Subcategory[];
  },
  async products(opts: {
    categorySlug?: string;
    subcategorySlug?: string;
    search?: string;
    deals?: boolean;
    limit?: number;
  } = {}) {
    let q = supabase
      .from('products')
      .select('*, category:categories(*), subcategory:subcategories(*)')
      .eq('is_active', true)
      .order('created_at', { ascending: false });
    if (opts.categorySlug) q = q.eq('category.slug', opts.categorySlug);
    if (opts.subcategorySlug) q = q.eq('subcategory.slug', opts.subcategorySlug);
    if (opts.search) q = q.ilike('name', `%${opts.search}%`);
    if (opts.deals) q = q.eq('on_sale', true);
    if (opts.limit) q = q.limit(opts.limit);
    const { data, error } = await q;
    if (error) throw error;
    return (data ?? []) as Product[];
  },
  async productBySlug(slug: string) {
    const { data, error } = await supabase
      .from('products')
      .select('*, category:categories(*), subcategory:subcategories(*)')
      .eq('slug', slug)
      .maybeSingle();
    if (error) throw error;
    return (data as Product) ?? null;
  },
  async productById(id: string) {
    const { data, error } = await supabase
      .from('products')
      .select('*, category:categories(*), subcategory:subcategories(*)')
      .eq('id', id)
      .maybeSingle();
    if (error) throw error;
    return (data as Product) ?? null;
  },
  async related(productId: string, categoryId: string | null) {
    const { data, error } = await supabase
      .from('products')
      .select('*, category:categories(*), subcategory:subcategories(*)')
      .eq('is_active', true)
      .eq('category_id', categoryId ?? '')
      .neq('id', productId)
      .limit(8);
    if (error) throw error;
    return (data ?? []) as Product[];
  },
  async banners() {
    const now = new Date().toISOString();
    const { data, error } = await supabase
      .from('banners')
      .select('*')
      .eq('is_active', true)
      .or(`start_date.is.null,start_date.lte.${now}`)
      .or(`end_date.is.null,end_date.gte.${now}`)
      .order('display_order');
    if (error) throw error;
    return (data ?? []) as Banner[];
  },
  async campaigns() {
    const now = new Date().toISOString();
    const { data, error } = await supabase
      .from('campaigns')
      .select('*')
      .eq('is_active', true)
      .or(`start_date.is.null,start_date.lte.${now}`)
      .or(`end_date.is.null,end_date.gte.${now}`)
      .order('display_order');
    if (error) throw error;
    return (data ?? []) as Campaign[];
  },
  async activeCoupons() {
    const now = new Date().toISOString();
    const { data, error } = await supabase
      .from('coupons')
      .select('*')
      .eq('is_active', true)
      .lte('start_date', now)
      .or(`end_date.is.null,end_date.gte.${now}`);
    if (error) throw error;
    return (data ?? []) as Coupon[];
  },
  async reviews(productId: string) {
    const { data, error } = await supabase
      .from('reviews')
      .select('*')
      .eq('product_id', productId)
      .eq('status', 'approved')
      .order('created_at', { ascending: false });
    if (error) throw error;
    return (data ?? []) as Review[];
  },
  async settings() {
    const { data, error } = await supabase.from('store_settings').select('*').eq('id', 1).maybeSingle();
    if (error) throw error;
    return (data as StoreSettings) ?? null;
  },
};

/* ---------------- admin ---------------- */

export const adminApi = {
  async upsertProduct(p: Partial<Product> & { name: string }) {
    const { data, error } = await supabase.from('products').upsert(p).select().single();
    if (error) throw error;
    return data as Product;
  },
  async deleteProduct(id: string) {
    const { error } = await supabase.from('products').delete().eq('id', id);
    if (error) throw error;
  },
  async allProductsAdmin() {
    const { data, error } = await supabase
      .from('products')
      .select('*, category:categories(*), subcategory:subcategories(*)')
      .order('created_at', { ascending: false });
    if (error) throw error;
    return (data ?? []) as Product[];
  },
  async upsertCategory(c: Partial<Category> & { name: string }) {
    const { data, error } = await supabase.from('categories').upsert(c).select().single();
    if (error) throw error;
    return data as Category;
  },
  async deleteCategory(id: string) {
    const { error } = await supabase.from('categories').delete().eq('id', id);
    if (error) throw error;
  },
  async upsertSubcategory(s: Partial<Subcategory> & { name: string; category_id: string }) {
    const { data, error } = await supabase.from('subcategories').upsert(s).select().single();
    if (error) throw error;
    return data as Subcategory;
  },
  async deleteSubcategory(id: string) {
    const { error } = await supabase.from('subcategories').delete().eq('id', id);
    if (error) throw error;
  },
  async upsertBanner(b: Partial<Banner> & { title: string }) {
    const { data, error } = await supabase.from('banners').upsert(b).select().single();
    if (error) throw error;
    return data as Banner;
  },
  async deleteBanner(id: string) {
    const { error } = await supabase.from('banners').delete().eq('id', id);
    if (error) throw error;
  },
  async allBanners() {
    const { data, error } = await supabase.from('banners').select('*').order('display_order');
    if (error) throw error;
    return (data ?? []) as Banner[];
  },
  async upsertCampaign(c: Partial<Campaign> & { name: string }) {
    const { data, error } = await supabase.from('campaigns').upsert(c).select().single();
    if (error) throw error;
    return data as Campaign;
  },
  async deleteCampaign(id: string) {
    const { error } = await supabase.from('campaigns').delete().eq('id', id);
    if (error) throw error;
  },
  async allCampaigns() {
    const { data, error } = await supabase.from('campaigns').select('*').order('display_order');
    if (error) throw error;
    return (data ?? []) as Campaign[];
  },
  async upsertCoupon(c: Partial<Coupon> & { code: string }) {
    const { data, error } = await supabase.from('coupons').upsert(c).select().single();
    if (error) throw error;
    return data as Coupon;
  },
  async deleteCoupon(id: string) {
    const { error } = await supabase.from('coupons').delete().eq('id', id);
    if (error) throw error;
  },
  async allCoupons() {
    const { data, error } = await supabase.from('coupons').select('*').order('created_at', { ascending: false });
    if (error) throw error;
    return (data ?? []) as Coupon[];
  },
  async allOrders() {
    const { data, error } = await supabase
      .from('orders')
      .select('*, order_items(*), profiles(full_name)')
      .order('created_at', { ascending: false });
    if (error) throw error;
    return (data ?? []) as Order[];
  },
  async updateOrderStatus(id: string, status: Order['status']) {
    const patch: Partial<Order> = { status };
    if (status === 'cancelled') patch.cancelled_at = new Date().toISOString();
    if (status === 'refunded') patch.payment_status = 'refunded';
    const { data, error } = await supabase.from('orders').update(patch).eq('id', id).select().single();
    if (error) throw error;
    return data as Order;
  },
  async updateTracking(id: string, patch: { awb_number?: string; courier_name?: string; tracking_url?: string }) {
    const { data, error } = await supabase.from('orders').update(patch).eq('id', id).select().single();
    if (error) throw error;
    return data as Order;
  },
  async allCustomers() {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .order('created_at', { ascending: false });
    if (error) throw error;
    return (data ?? []) as Profile[];
  },
  async setCustomerActive(id: string, isActive: boolean) {
    const { data, error } = await supabase.from('profiles').update({ is_active: isActive }).eq('id', id).select().single();
    if (error) throw error;
    return data as Profile;
  },
  async allReviews() {
    const { data, error } = await supabase
      .from('reviews')
      .select('*, product:products(name, slug)')
      .order('created_at', { ascending: false });
    if (error) throw error;
    return (data ?? []) as Review[];
  },
  async setReviewStatus(id: string, status: Review['status']) {
    const { data, error } = await supabase.from('reviews').update({ status }).eq('id', id).select().single();
    if (error) throw error;
    return data as Review;
  },
  async deleteReview(id: string) {
    const { error } = await supabase.from('reviews').delete().eq('id', id);
    if (error) throw error;
  },
  async stockAdjust(productId: string, change: number, reason: string, current: number) {
    const next = Math.max(0, current + change);
    const { data, error } = await supabase.from('products').update({ stock_quantity: next }).eq('id', productId).select().single();
    if (error) throw error;
    await supabase.from('inventory_history').insert({ product_id: productId, change, reason });
    return data as Product;
  },
  async inventoryHistory() {
    const { data, error } = await supabase
      .from('inventory_history')
      .select('*, product:products(name, sku)')
      .order('created_at', { ascending: false })
      .limit(100);
    if (error) throw error;
    return (data ?? []) as import('./types').InventoryEntry[];
  },
  async updateSettings(s: Partial<StoreSettings>) {
    const { data, error } = await supabase.from('store_settings').update(s).eq('id', 1).select().single();
    if (error) throw error;
    return data as StoreSettings;
  },
  async setAdminFlag(userId: string, isAdmin: boolean) {
    const { data, error } = await supabase.from('profiles').update({ is_admin: isAdmin }).eq('id', userId).select().single();
    if (error) throw error;
    return data as Profile;
  },
};

/* ---------------- customer ---------------- */

export const accountApi = {
  async myProfile() {
    const { data, error } = await supabase.from('profiles').select('*').maybeSingle();
    if (error) throw error;
    return (data as Profile | null) ?? null;
  },
  async saveProfile(patch: Partial<Profile>) {
    const { data, error } = await supabase.from('profiles').upsert(patch).select().single();
    if (error) throw error;
    return data as Profile;
  },
  async addresses() {
    const { data, error } = await supabase
      .from('addresses')
      .select('*')
      .order('is_default', { ascending: false });
    if (error) throw error;
    return (data ?? []) as Address[];
  },
  async saveAddress(a: Partial<Address>) {
    const { data, error } = await supabase.from('addresses').upsert(a).select().single();
    if (error) throw error;
    return data as Address;
  },
  async deleteAddress(id: string) {
    const { error } = await supabase.from('addresses').delete().eq('id', id);
    if (error) throw error;
  },
  async orders() {
    const { data, error } = await supabase
      .from('orders')
      .select('*, order_items(*)')
      .order('created_at', { ascending: false });
    if (error) throw error;
    return (data ?? []) as Order[];
  },
  async orderById(id: string) {
    const { data, error } = await supabase
      .from('orders')
      .select('*, order_items(*), payments(*)')
      .eq('id', id)
      .maybeSingle();
    if (error) throw error;
    return (data as Order) ?? null;
  },
  async wishlist(): Promise<WishlistItem[]> {
    const { data, error } = await supabase
      .from('wishlist_items')
      .select('*, product:products(*, category:categories(*), subcategory:subcategories(*))')
      .order('created_at', { ascending: false });
    if (error) throw error;
    return (data ?? []) as WishlistItem[];
  },
  async cart(): Promise<CartItem[]> {
    const { data: cart } = await supabase.from('carts').select('id').maybeSingle();
    if (!cart) return [];
    const { data, error } = await supabase
      .from('cart_items')
      .select('*, product:products(*, category:categories(*), subcategory:subcategories(*))')
      .eq('cart_id', cart.id)
      .order('created_at');
    if (error) throw error;
    return (data ?? []) as CartItem[];
  },
  async ensureCart(): Promise<string> {
    const { data: existing } = await supabase.from('carts').select('id').maybeSingle();
    if (existing) return existing.id;
    const { data: created, error } = await supabase.from('carts').insert({}).select('id').single();
    if (error) throw error;
    return created.id;
  },
  async addToCart(cartId: string, productId: string, size: string | null, color: string | null, quantity: number) {
    const { data: existing } = await supabase
      .from('cart_items')
      .select('id, quantity')
      .eq('cart_id', cartId)
      .eq('product_id', productId)
      .eq('size', size)
      .eq('color', color)
      .maybeSingle();
    if (existing) {
      await supabase.from('cart_items').update({ quantity: existing.quantity + quantity }).eq('id', existing.id);
    } else {
      await supabase.from('cart_items').insert({ cart_id: cartId, product_id: productId, size, color, quantity });
    }
  },
  async updateCartItem(id: string, quantity: number) {
    if (quantity <= 0) {
      await supabase.from('cart_items').delete().eq('id', id);
    } else {
      await supabase.from('cart_items').update({ quantity }).eq('id', id);
    }
  },
  async removeCartItem(id: string) {
    const { error } = await supabase.from('cart_items').delete().eq('id', id);
    if (error) throw error;
  },
  async clearCart() {
    const { data: cart, error: cartError } = await supabase.from('carts').select('id').maybeSingle();
    if (cartError) throw cartError;
    if (!cart) return;
    const { error } = await supabase.from('cart_items').delete().eq('cart_id', cart.id);
    if (error) throw error;
  },
  async toggleWishlist(productId: string, has: boolean) {
    if (has) {
      await supabase.from('wishlist_items').delete().eq('product_id', productId);
      return false;
    }
    await supabase.from('wishlist_items').insert({ product_id: productId });
    return true;
  },
  async placeOrder(input: {
    items: { product: Product; quantity: number; size: string | null; color: string | null }[];
    address: Address;
    subtotal: number;
    discount: number;
    shippingFee: number;
    total: number;
    couponCode: string | null;
    paymentMethod: string;
  }): Promise<Order> {
    const { data: ord, error } = await supabase
      .from('orders')
      .insert({
        order_number: orderNumber(),
        subtotal: input.subtotal,
        discount: input.discount,
        shipping_fee: input.shippingFee,
        total: input.total,
        coupon_code: input.couponCode,
        payment_method: input.paymentMethod,
        payment_status: 'pending',
        shipping_address: input.address,
        status: 'pending',
      })
      .select()
      .single();
    if (error) throw error;
    const rows = input.items.map((i) => ({
      order_id: ord.id,
      product_id: i.product.id,
      name: i.product.name,
      image_url: i.product.images[0] ?? null,
      sku: i.product.sku,
      size: i.size,
      color: i.color,
      unit_price: i.product.discounted_price ?? i.product.price,
      quantity: i.quantity,
    }));
    const { error: itemErr } = await supabase.from('order_items').insert(rows);
    if (itemErr) throw itemErr;
    await supabase.from('payments').insert({
      order_id: ord.id,
      method: input.paymentMethod,
      amount: input.total,
      status: 'pending',
    });
    return ord as Order;
  },
  async cancelOrder(id: string) {
    const { data, error } = await supabase
      .from('orders')
      .update({ status: 'cancelled', cancelled_at: new Date().toISOString() })
      .eq('id', id)
      .eq('status', 'pending')
      .select()
      .single();
    if (error) throw error;
    return data as Order;
  },
  async submitReview(productId: string, reviewerName: string, rating: number, title: string, body: string) {
    const { error } = await supabase.from('reviews').insert({
      product_id: productId,
      reviewer_name: reviewerName,
      rating,
      title,
      body,
      status: 'pending',
    });
    if (error) throw error;
  },
};
