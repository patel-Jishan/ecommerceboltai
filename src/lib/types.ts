export type OrderStatus =
  | 'pending'
  | 'confirmed'
  | 'processing'
  | 'shipped'
  | 'out_for_delivery'
  | 'delivered'
  | 'cancelled'
  | 'refund_initiated'
  | 'refunded';

export type PaymentStatus = 'pending' | 'paid' | 'failed' | 'refunded';

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  image_url: string | null;
  display_order: number;
  is_active: boolean;
  created_at: string;
}

export interface Subcategory {
  id: string;
  category_id: string;
  name: string;
  slug: string;
  image_url: string | null;
  display_order: number;
  is_active: boolean;
}

export interface Product {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  brand: string | null;
  sku: string | null;
  category_id: string | null;
  subcategory_id: string | null;
  specs: { label: string; value: string }[];
  price: number;
  discounted_price: number | null;
  stock_quantity: number;
  sizes: string[];
  colors: string[];
  images: string[];
  rating: number;
  num_reviews: number;
  is_featured: boolean;
  is_trending: boolean;
  is_new: boolean;
  is_bestseller: boolean;
  on_sale: boolean;
  is_active: boolean;
  created_at: string;
  category?: Category;
  subcategory?: Subcategory;
}

export interface Banner {
  id: string;
  title: string;
  subtitle: string | null;
  description: string | null;
  image_desktop: string | null;
  image_mobile: string | null;
  cta_text: string | null;
  cta_link: string | null;
  display_order: number;
  start_date: string | null;
  end_date: string | null;
  is_active: boolean;
}

export interface Campaign {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  image_url: string | null;
  cta_text: string | null;
  cta_link: string | null;
  start_date: string | null;
  end_date: string | null;
  is_active: boolean;
  display_order: number;
}

export interface Coupon {
  id: string;
  code: string;
  discount_type: 'percent' | 'fixed';
  discount_value: number;
  min_order_amount: number;
  max_discount: number | null;
  start_date: string;
  end_date: string | null;
  usage_limit: number | null;
  usage_limit_per_customer: number | null;
  used_count: number;
  is_active: boolean;
}

export interface CartItem {
  id: string;
  cart_id: string;
  product_id: string;
  size: string | null;
  color: string | null;
  quantity: number;
  product?: Product;
}

export interface WishlistItem {
  id: string;
  user_id: string;
  product_id: string;
  product?: Product;
}

export interface Address {
  id: string;
  user_id: string;
  label: string | null;
  full_name: string;
  phone: string;
  line1: string;
  line2: string | null;
  city: string;
  state: string;
  pincode: string;
  is_default: boolean;
}

export interface Order {
  id: string;
  user_id: string;
  order_number: string;
  status: OrderStatus;
  subtotal: number;
  discount: number;
  shipping_fee: number;
  total: number;
  coupon_code: string | null;
  payment_method: string;
  payment_status: PaymentStatus;
  shipping_address: Address;
  awb_number: string | null;
  courier_name: string | null;
  tracking_url: string | null;
  cancelled_at: string | null;
  created_at: string;
  order_items?: OrderItem[];
  profiles?: { full_name: string | null } | null;
}

export interface OrderItem {
  id: string;
  order_id: string;
  product_id: string | null;
  name: string;
  image_url: string | null;
  sku: string | null;
  size: string | null;
  color: string | null;
  unit_price: number;
  quantity: number;
}

export interface Review {
  id: string;
  product_id: string;
  user_id: string | null;
  reviewer_name: string;
  rating: number;
  title: string | null;
  body: string | null;
  status: 'pending' | 'approved' | 'rejected';
  created_at: string;
}

export interface Profile {
  id: string;
  full_name: string | null;
  phone: string | null;
  is_active: boolean;
  is_admin: boolean;
  created_at: string;
}

export interface StoreSettings {
  id: number;
  store_name: string;
  announcement: string | null;
  support_email: string | null;
  support_phone: string | null;
  cod_enabled: boolean;
  free_shipping_threshold: number;
  shipping_fee: number;
  social_instagram: string | null;
  social_twitter: string | null;
  social_facebook: string | null;
}

export interface InventoryEntry {
  id: string;
  product_id: string;
  change: number;
  reason: string | null;
  created_at: string;
  product?: { name: string; sku: string | null };
}
