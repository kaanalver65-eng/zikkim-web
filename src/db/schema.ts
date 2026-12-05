import {
  pgTable, serial, text, integer, boolean, timestamp, jsonb, doublePrecision, uniqueIndex, index,
} from 'drizzle-orm/pg-core';

// Para birimleri tam sayı olarak KURUŞ cinsinden tutulur (12,50 TL = 1250).

export const settings = pgTable('settings', {
  key: text('key').primaryKey(),
  value: jsonb('value').notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  email: text('email').notNull(),
  passwordHash: text('password_hash').notNull(),
  name: text('name').notNull(),
  phone: text('phone'),
  role: text('role').notNull().default('customer'), // customer | admin
  isMember: boolean('is_member').notNull().default(false), // ZIKKIM Cemiyeti
  memberNo: integer('member_no'),
  marketingConsent: boolean('marketing_consent').notNull().default(false),
  marketingConsentAt: timestamp('marketing_consent_at'),
  kvkkAckAt: timestamp('kvkk_ack_at'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
}, (t) => [uniqueIndex('users_email_idx').on(t.email)]);

export const passwordResets = pgTable('password_resets', {
  id: serial('id').primaryKey(),
  userId: integer('user_id').notNull(),
  tokenHash: text('token_hash').notNull(),
  expiresAt: timestamp('expires_at').notNull(),
  usedAt: timestamp('used_at'),
});

export const addresses = pgTable('addresses', {
  id: serial('id').primaryKey(),
  userId: integer('user_id').notNull(),
  title: text('title').notNull(),
  fullName: text('full_name').notNull(),
  phone: text('phone').notNull(),
  city: text('city').notNull(),
  district: text('district').notNull(),
  line: text('line').notNull(),
  postalCode: text('postal_code'),
  isDefault: boolean('is_default').notNull().default(false),
});

export const categories = pgTable('categories', {
  id: serial('id').primaryKey(),
  slug: text('slug').notNull(),
  name: text('name').notNull(),
  type: text('type').notNull(), // beverage | merch | collection
  description: text('description'),
  image: text('image'),
  sort: integer('sort').notNull().default(0),
  published: boolean('published').notNull().default(false),
}, (t) => [uniqueIndex('categories_slug_idx').on(t.slug)]);

export const products = pgTable('products', {
  id: serial('id').primaryKey(),
  slug: text('slug').notNull(),
  name: text('name').notNull(),
  kind: text('kind').notNull(), // beverage | merch
  categoryId: integer('category_id'),
  collectionId: integer('collection_id'),
  tagline: text('tagline'),
  description: text('description'),
  volume: text('volume'),
  price: integer('price'), // kuruş, null = henüz belirlenmedi
  compareAtPrice: integer('compare_at_price'),
  images: jsonb('images').$type<string[]>().notNull().default([]),
  accent: text('accent'), // ürün kartı vurgu rengi
  // draft: gizli | showcase: vitrinde, satışa kapalı | active: satışta (yalnızca LIVE modda)
  status: text('status').notNull().default('draft'),
  isDemo: boolean('is_demo').notNull().default(false),
  isPrototype: boolean('is_prototype').notNull().default(false),
  sort: integer('sort').notNull().default(0),
  seoTitle: text('seo_title'),
  seoDescription: text('seo_description'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
}, (t) => [uniqueIndex('products_slug_idx').on(t.slug)]);

export const variants = pgTable('variants', {
  id: serial('id').primaryKey(),
  productId: integer('product_id').notNull(),
  name: text('name').notNull(), // "6'lı Paket", "M"
  sku: text('sku'),
  price: integer('price').notNull(),
  packSize: integer('pack_size'),
  stock: integer('stock').notNull().default(0),
  active: boolean('active').notNull().default(true),
  sort: integer('sort').notNull().default(0),
}, (t) => [index('variants_product_idx').on(t.productId)]);

export const coupons = pgTable('coupons', {
  id: serial('id').primaryKey(),
  code: text('code').notNull(),
  type: text('type').notNull(), // percent | fixed | free_shipping
  value: integer('value').notNull().default(0), // percent: 10 = %10, fixed: kuruş
  minTotal: integer('min_total').notNull().default(0),
  maxUses: integer('max_uses'),
  usedCount: integer('used_count').notNull().default(0),
  membersOnly: boolean('members_only').notNull().default(false),
  startsAt: timestamp('starts_at'),
  endsAt: timestamp('ends_at'),
  active: boolean('active').notNull().default(false),
}, (t) => [uniqueIndex('coupons_code_idx').on(t.code)]);

export const campaigns = pgTable('campaigns', {
  id: serial('id').primaryKey(),
  title: text('title').notNull(),
  description: text('description'),
  image: text('image'),
  href: text('href'),
  placement: text('placement').notNull().default('home'), // home | shop | cemiyet
  startsAt: timestamp('starts_at'),
  endsAt: timestamp('ends_at'),
  active: boolean('active').notNull().default(false),
});

export const heroSlides = pgTable('hero_slides', {
  id: serial('id').primaryKey(),
  eyebrow: text('eyebrow'),
  title: text('title').notNull(),
  subtitle: text('subtitle'),
  primaryLabel: text('primary_label'),
  primaryHref: text('primary_href'),
  secondaryLabel: text('secondary_label'),
  secondaryHref: text('secondary_href'),
  mediaType: text('media_type').notNull().default('image'), // image | video
  mediaUrl: text('media_url'),
  mobileMediaUrl: text('mobile_media_url'),
  posterUrl: text('poster_url'),
  sort: integer('sort').notNull().default(0),
  active: boolean('active').notNull().default(true),
});

export const orders = pgTable('orders', {
  id: serial('id').primaryKey(),
  orderNo: text('order_no').notNull(),
  userId: integer('user_id'),
  email: text('email').notNull(),
  status: text('status').notNull().default('pending_payment'),
  items: jsonb('items').$type<OrderItem[]>().notNull(),
  subtotal: integer('subtotal').notNull(),
  discount: integer('discount').notNull().default(0),
  shipping: integer('shipping').notNull().default(0),
  total: integer('total').notNull(),
  couponCode: text('coupon_code'),
  shippingAddress: jsonb('shipping_address').$type<AddressSnapshot>().notNull(),
  billingAddress: jsonb('billing_address').$type<AddressSnapshot>(),
  paymentProvider: text('payment_provider'),
  paymentRef: text('payment_ref'),
  paymentMode: text('payment_mode'), // test | live
  carrier: text('carrier'),
  trackingNo: text('tracking_no'),
  note: text('note'),
  adminNote: text('admin_note'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
}, (t) => [uniqueIndex('orders_no_idx').on(t.orderNo)]);

export const returnRequests = pgTable('return_requests', {
  id: serial('id').primaryKey(),
  orderId: integer('order_id').notNull(),
  userId: integer('user_id'),
  type: text('type').notNull(), // cancel | return
  reason: text('reason').notNull(),
  status: text('status').notNull().default('open'), // open | approved | rejected | done
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const videos = pgTable('videos', {
  id: serial('id').primaryKey(),
  title: text('title').notNull(),
  category: text('category').notNull(), // reklam | sokak | absurt | kamera-arkasi | is-birligi
  youtubeId: text('youtube_id'),
  videoUrl: text('video_url'),
  thumbnail: text('thumbnail'),
  description: text('description'),
  duration: text('duration'),
  featured: boolean('featured').notNull().default(false),
  sort: integer('sort').notNull().default(0),
  published: boolean('published').notNull().default(false),
});

export const stores = pgTable('stores', {
  id: serial('id').primaryKey(),
  name: text('name').notNull(),
  type: text('type').notNull().default('market'),
  city: text('city').notNull(),
  district: text('district').notNull(),
  address: text('address').notNull(),
  phone: text('phone'),
  hours: text('hours'),
  lat: doublePrecision('lat'),
  lng: doublePrecision('lng'),
  published: boolean('published').notNull().default(false),
});

export const distributorApplications = pgTable('distributor_applications', {
  id: serial('id').primaryKey(),
  companyName: text('company_name').notNull(),
  contactName: text('contact_name').notNull(),
  phone: text('phone').notNull(),
  email: text('email').notNull(),
  city: text('city').notNull(),
  businessType: text('business_type').notNull(),
  branchCount: integer('branch_count'),
  estimatedVolume: text('estimated_volume'),
  message: text('message'),
  status: text('status').notNull().default('new'), // new | contacted | qualified | rejected
  adminNote: text('admin_note'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const contactMessages = pgTable('contact_messages', {
  id: serial('id').primaryKey(),
  name: text('name').notNull(),
  email: text('email').notNull(),
  subject: text('subject').notNull(),
  message: text('message').notNull(),
  status: text('status').notNull().default('new'), // new | read | answered
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const subscribers = pgTable('subscribers', {
  id: serial('id').primaryKey(),
  email: text('email').notNull(),
  source: text('source').notNull().default('newsletter'),
  marketingConsent: boolean('marketing_consent').notNull().default(false),
  marketingConsentAt: timestamp('marketing_consent_at'),
  kvkkAckAt: timestamp('kvkk_ack_at').notNull(),
  unsubscribed: boolean('unsubscribed').notNull().default(false),
  createdAt: timestamp('created_at').defaultNow().notNull(),
}, (t) => [uniqueIndex('subscribers_email_idx').on(t.email)]);

export const preorders = pgTable('preorders', {
  id: serial('id').primaryKey(),
  name: text('name').notNull(),
  email: text('email').notNull(),
  phone: text('phone'),
  city: text('city').notNull(),
  quantity: integer('quantity').notNull().default(1),
  marketingConsent: boolean('marketing_consent').notNull().default(false),
  kvkkAckAt: timestamp('kvkk_ack_at').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const legalPages = pgTable('legal_pages', {
  id: serial('id').primaryKey(),
  slug: text('slug').notNull(),
  title: text('title').notNull(),
  content: text('content').notNull(),
  isDraft: boolean('is_draft').notNull().default(true),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
}, (t) => [uniqueIndex('legal_slug_idx').on(t.slug)]);

export const faqs = pgTable('faqs', {
  id: serial('id').primaryKey(),
  question: text('question').notNull(),
  answer: text('answer').notNull(),
  group: text('group').notNull().default('Genel'),
  sort: integer('sort').notNull().default(0),
  published: boolean('published').notNull().default(true),
});

export type OrderItem = {
  variantId: number;
  productId: number;
  productName: string;
  variantName: string;
  slug: string;
  image?: string | null;
  unitPrice: number;
  quantity: number;
};

export type AddressSnapshot = {
  fullName: string;
  phone: string;
  city: string;
  district: string;
  line: string;
  postalCode?: string | null;
};
