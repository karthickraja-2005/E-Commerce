-- ============================================================
-- NEXUS GAMING - SUPABASE DATABASE SCHEMA
-- Run this entire script in Supabase SQL Editor
-- Dashboard → SQL Editor → New Query → Paste & Run
-- ============================================================

-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- ============================================================
-- 1. CATEGORIES
-- ============================================================
create table if not exists public.categories (
  id         uuid primary key default uuid_generate_v4(),
  name       text not null unique,
  slug       text not null unique,
  icon       text,                          -- emoji or icon name
  description text,
  created_at timestamptz default now()
);

comment on table public.categories is 'Product categories (GPU, CPU, RAM, etc.)';

-- ============================================================
-- 2. PRODUCTS
-- ============================================================
create table if not exists public.products (
  id            uuid primary key default uuid_generate_v4(),
  category_id   uuid references public.categories(id) on delete set null,
  name          text not null,
  slug          text not null unique,
  brand         text not null,
  description   text,
  price         numeric(10, 2) not null check (price >= 0),
  original_price numeric(10, 2) check (original_price >= 0),  -- for showing discounts
  stock         integer not null default 0 check (stock >= 0),
  sku           text unique,
  images        text[],                     -- array of image URLs
  specs         jsonb default '{}',         -- flexible key-value specs
  tags          text[] default '{}',        -- searchable tags
  is_featured   boolean default false,
  is_active     boolean default true,
  rating        numeric(3,2) default 0 check (rating >= 0 and rating <= 5),
  review_count  integer default 0,
  created_at    timestamptz default now(),
  updated_at    timestamptz default now()
);

comment on table public.products is 'Gaming hardware product catalog';
comment on column public.products.specs is 'Flexible JSON specs: {"TDP":"250W","Memory":"16GB GDDR6X"}';

-- Auto-update updated_at
create or replace function public.handle_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create trigger products_updated_at
  before update on public.products
  for each row execute function public.handle_updated_at();

-- ============================================================
-- 3. USER PROFILES
-- (Extends Supabase Auth users)
-- ============================================================
create table if not exists public.profiles (
  id            uuid primary key references auth.users(id) on delete cascade,
  username      text unique,
  full_name     text,
  avatar_url    text,
  phone         text,
  date_of_birth date,
  created_at    timestamptz default now(),
  updated_at    timestamptz default now()
);

comment on table public.profiles is 'Extended user profile data linked to Supabase Auth';

create trigger profiles_updated_at
  before update on public.profiles
  for each row execute function public.handle_updated_at();

-- Auto-create profile on user signup
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, full_name, avatar_url)
  values (
    new.id,
    new.raw_user_meta_data->>'full_name',
    new.raw_user_meta_data->>'avatar_url'
  );
  return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ============================================================
-- 4. ADDRESSES
-- ============================================================
create table if not exists public.addresses (
  id           uuid primary key default uuid_generate_v4(),
  user_id      uuid not null references public.profiles(id) on delete cascade,
  label        text default 'Home',         -- Home, Office, etc.
  full_name    text not null,
  phone        text not null,
  address_line1 text not null,
  address_line2 text,
  city         text not null,
  state        text not null,
  postal_code  text not null,
  country      text not null default 'India',
  is_default   boolean default false,
  created_at   timestamptz default now()
);

comment on table public.addresses is 'Saved shipping addresses for users';

-- ============================================================
-- 5. CART ITEMS
-- ============================================================
create table if not exists public.cart_items (
  id          uuid primary key default uuid_generate_v4(),
  user_id     uuid not null references public.profiles(id) on delete cascade,
  product_id  uuid not null references public.products(id) on delete cascade,
  quantity    integer not null default 1 check (quantity > 0),
  added_at    timestamptz default now(),
  unique (user_id, product_id)
);

comment on table public.cart_items is 'Persistent shopping cart items per user';

-- ============================================================
-- 6. ORDERS
-- ============================================================
create type public.order_status as enum (
  'pending',
  'confirmed',
  'processing',
  'shipped',
  'out_for_delivery',
  'delivered',
  'cancelled',
  'refunded'
);

create type public.payment_status as enum (
  'pending',
  'paid',
  'failed',
  'refunded'
);

create table if not exists public.orders (
  id              uuid primary key default uuid_generate_v4(),
  order_number    text not null unique default 'ORD-' || upper(substring(gen_random_uuid()::text, 1, 8)),
  user_id         uuid not null references public.profiles(id) on delete restrict,
  address_id      uuid references public.addresses(id) on delete set null,
  status          public.order_status default 'pending',
  payment_status  public.payment_status default 'pending',
  payment_method  text,                     -- 'card', 'upi', 'cod', etc.
  payment_id      text,                     -- payment gateway transaction ID
  subtotal        numeric(10,2) not null,
  discount        numeric(10,2) default 0,
  shipping_fee    numeric(10,2) default 0,
  tax             numeric(10,2) default 0,
  total           numeric(10,2) not null,
  notes           text,
  created_at      timestamptz default now(),
  updated_at      timestamptz default now()
);

comment on table public.orders is 'Customer orders';

create trigger orders_updated_at
  before update on public.orders
  for each row execute function public.handle_updated_at();

-- ============================================================
-- 7. ORDER ITEMS
-- ============================================================
create table if not exists public.order_items (
  id          uuid primary key default uuid_generate_v4(),
  order_id    uuid not null references public.orders(id) on delete cascade,
  product_id  uuid references public.products(id) on delete set null,
  product_name text not null,              -- snapshot at time of order
  product_image text,
  price       numeric(10,2) not null,       -- price at time of order
  quantity    integer not null check (quantity > 0),
  subtotal    numeric(10,2) generated always as (price * quantity) stored
);

comment on table public.order_items is 'Individual line items within each order';

-- ============================================================
-- 8. REVIEWS
-- ============================================================
create table if not exists public.reviews (
  id          uuid primary key default uuid_generate_v4(),
  product_id  uuid not null references public.products(id) on delete cascade,
  user_id     uuid not null references public.profiles(id) on delete cascade,
  rating      integer not null check (rating >= 1 and rating <= 5),
  title       text,
  body        text,
  is_verified boolean default false,        -- verified purchase
  helpful_count integer default 0,
  created_at  timestamptz default now(),
  updated_at  timestamptz default now(),
  unique (product_id, user_id)              -- one review per product per user
);

comment on table public.reviews is 'User product reviews and ratings';

create trigger reviews_updated_at
  before update on public.reviews
  for each row execute function public.handle_updated_at();

-- Auto-update product rating when a review is added/updated/deleted
create or replace function public.update_product_rating()
returns trigger as $$
begin
  update public.products
  set
    rating = (select avg(rating)::numeric(3,2) from public.reviews where product_id = coalesce(new.product_id, old.product_id)),
    review_count = (select count(*) from public.reviews where product_id = coalesce(new.product_id, old.product_id))
  where id = coalesce(new.product_id, old.product_id);
  return coalesce(new, old);
end;
$$ language plpgsql;

create trigger update_rating_on_review
  after insert or update or delete on public.reviews
  for each row execute function public.update_product_rating();

-- ============================================================
-- 9. WISHLIST
-- ============================================================
create table if not exists public.wishlist (
  id          uuid primary key default uuid_generate_v4(),
  user_id     uuid not null references public.profiles(id) on delete cascade,
  product_id  uuid not null references public.products(id) on delete cascade,
  added_at    timestamptz default now(),
  unique (user_id, product_id)
);

comment on table public.wishlist is 'User saved/wishlisted products';

-- ============================================================
-- 10. PC BUILDS
-- ============================================================
create table if not exists public.pc_builds (
  id          uuid primary key default uuid_generate_v4(),
  user_id     uuid references public.profiles(id) on delete set null,
  name        text not null default 'My Build',
  description text,
  is_public   boolean default false,
  components  jsonb default '{}',  -- {cpu: product_id, gpu: product_id, ...}
  total_price numeric(10,2) default 0,
  created_at  timestamptz default now(),
  updated_at  timestamptz default now()
);

comment on table public.pc_builds is 'Saved PC Builder configurations';
comment on column public.pc_builds.components is 'Map of slot -> product_id: {"cpu":"uuid","gpu":"uuid","ram":"uuid"}';

create trigger pc_builds_updated_at
  before update on public.pc_builds
  for each row execute function public.handle_updated_at();

-- ============================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ============================================================

-- Enable RLS
alter table public.profiles      enable row level security;
alter table public.addresses     enable row level security;
alter table public.cart_items    enable row level security;
alter table public.orders        enable row level security;
alter table public.order_items   enable row level security;
alter table public.reviews       enable row level security;
alter table public.wishlist      enable row level security;
alter table public.pc_builds     enable row level security;

-- Products and categories are publicly readable
alter table public.products    enable row level security;
alter table public.categories  enable row level security;

create policy "Products are publicly readable"
  on public.products for select using (is_active = true);

create policy "Categories are publicly readable"
  on public.categories for select using (true);

-- Profiles
create policy "Users can view their own profile"
  on public.profiles for select using (auth.uid() = id);

create policy "Users can update their own profile"
  on public.profiles for update using (auth.uid() = id);

-- Addresses
create policy "Users manage their own addresses"
  on public.addresses for all using (auth.uid() = user_id);

-- Cart
create policy "Users manage their own cart"
  on public.cart_items for all using (auth.uid() = user_id);

-- Orders (read-only for users)
create policy "Users can view their own orders"
  on public.orders for select using (auth.uid() = user_id);

create policy "Users can create orders"
  on public.orders for insert with check (auth.uid() = user_id);

-- Order items
create policy "Users can view their own order items"
  on public.order_items for select
  using (exists (
    select 1 from public.orders
    where orders.id = order_items.order_id
    and orders.user_id = auth.uid()
  ));

-- Reviews
create policy "Reviews are publicly readable"
  on public.reviews for select using (true);

create policy "Users can manage their own reviews"
  on public.reviews for all using (auth.uid() = user_id);

-- Wishlist
create policy "Users manage their own wishlist"
  on public.wishlist for all using (auth.uid() = user_id);

-- PC Builds
create policy "Public builds are readable by everyone"
  on public.pc_builds for select using (is_public = true or auth.uid() = user_id);

create policy "Users manage their own builds"
  on public.pc_builds for all using (auth.uid() = user_id);

-- ============================================================
-- SEED DATA - CATEGORIES
-- ============================================================
insert into public.categories (name, slug, icon, description) values
  ('Graphics Cards', 'graphics-cards', '🎮', 'Powerful GPUs for gaming and content creation'),
  ('Processors', 'processors', '⚡', 'High-performance CPUs from Intel and AMD'),
  ('Memory', 'memory', '💾', 'DDR4 and DDR5 RAM for every build'),
  ('Storage', 'storage', '💿', 'NVMe SSDs and HDDs for blazing fast storage'),
  ('Motherboards', 'motherboards', '🔧', 'ATX and mATX boards for every socket'),
  ('Power Supplies', 'power-supplies', '🔌', 'Modular and semi-modular PSUs'),
  ('CPU Coolers', 'cpu-coolers', '❄️', 'Air and liquid cooling solutions'),
  ('Cases', 'cases', '🖥️', 'Full tower, mid tower, and mini-ITX cases'),
  ('Monitors', 'monitors', '🖵', '4K and 1440p gaming monitors'),
  ('Peripherals', 'peripherals', '⌨️', 'Keyboards, mice, headsets and more')
on conflict (slug) do nothing;

-- ============================================================
-- SEED DATA - SAMPLE PRODUCTS
-- ============================================================
insert into public.products (
  name, slug, brand, description, price, original_price, stock,
  category_id, images, specs, tags, is_featured
) values
(
  'NVIDIA RTX 5090 Founders Edition',
  'nvidia-rtx-5090-founders-edition',
  'NVIDIA',
  'The most powerful consumer GPU ever made. Experience 4K and 8K gaming at max settings with DLSS 4 and ray tracing.',
  199999.00, 229999.00, 15,
  (select id from public.categories where slug = 'graphics-cards'),
  array['https://images.unsplash.com/photo-1591488320449-011701bb6704?w=800'],
  '{"Memory": "32GB GDDR7X", "TDP": "575W", "CUDA Cores": "21760", "Boost Clock": "2.91 GHz", "Interface": "PCIe 5.0 x16"}',
  array['rtx', '5090', 'nvidia', '4k', '8k', 'dlss4', 'featured'],
  true
),
(
  'AMD Radeon RX 9070 XT',
  'amd-radeon-rx-9070-xt',
  'AMD',
  'AMD RDNA 4 architecture delivers exceptional 1440p and 4K performance with FSR 4 AI upscaling.',
  59999.00, 64999.00, 42,
  (select id from public.categories where slug = 'graphics-cards'),
  array['https://images.unsplash.com/photo-1587202372634-32705e3bf49c?w=800'],
  '{"Memory": "16GB GDDR6", "TDP": "304W", "Stream Processors": "4096", "Boost Clock": "3.0 GHz", "Interface": "PCIe 5.0 x16"}',
  array['amd', 'rx9070xt', 'rdna4', '1440p', '4k', 'fsr4'],
  true
),
(
  'Intel Core Ultra 9 285K',
  'intel-core-ultra-9-285k',
  'Intel',
  'Arrow Lake architecture with 24 cores (8P+16E) and NPU for AI workloads. The ultimate gaming and productivity CPU.',
  44999.00, 49999.00, 28,
  (select id from public.categories where slug = 'processors'),
  array['https://images.unsplash.com/photo-1555617980-8eba0b0b3f35?w=800'],
  '{"Cores": "24 (8P+16E)", "Threads": "24", "Base Clock": "3.7 GHz", "Boost Clock": "5.7 GHz", "TDP": "125W", "Socket": "LGA1851", "Cache": "36MB"}',
  array['intel', 'ultra9', '285k', 'arrow-lake', 'ai-cpu'],
  true
),
(
  'AMD Ryzen 9 9950X',
  'amd-ryzen-9-9950x',
  'AMD',
  'Zen 5 architecture with 16 cores and 32 threads for unmatched multi-threaded performance in gaming and content creation.',
  54999.00, 59999.00, 19,
  (select id from public.categories where slug = 'processors'),
  array['https://images.unsplash.com/photo-1555617980-8eba0b0b3f35?w=800'],
  '{"Cores": "16", "Threads": "32", "Base Clock": "4.3 GHz", "Boost Clock": "5.7 GHz", "TDP": "170W", "Socket": "AM5", "Cache": "80MB"}',
  array['amd', 'ryzen9', '9950x', 'zen5', 'am5'],
  false
),
(
  'Corsair Dominator Titanium 64GB DDR5-6400',
  'corsair-dominator-titanium-64gb-ddr5-6400',
  'Corsair',
  'Premium DDR5 memory kit with iCUE RGB and aluminum heat spreader. Optimized for Intel and AMD platforms.',
  24999.00, 27999.00, 35,
  (select id from public.categories where slug = 'memory'),
  array['https://images.unsplash.com/photo-1562976540-1502c2145851?w=800'],
  '{"Capacity": "64GB (2x32GB)", "Type": "DDR5", "Speed": "6400 MT/s", "Latency": "CL32", "Voltage": "1.4V", "XMP": "3.0"}',
  array['corsair', 'ddr5', 'rgb', '64gb', 'dominator'],
  false
),
(
  'Samsung 990 Pro 4TB NVMe SSD',
  'samsung-990-pro-4tb-nvme',
  'Samsung',
  'PCIe 4.0 x4 NVMe SSD with up to 7,450 MB/s sequential read. Perfect for gaming and professional workloads.',
  19999.00, 22999.00, 60,
  (select id from public.categories where slug = 'storage'),
  array['https://images.unsplash.com/photo-1597872200969-2b65d56bd16b?w=800'],
  '{"Capacity": "4TB", "Interface": "PCIe 4.0 x4 NVMe", "Sequential Read": "7450 MB/s", "Sequential Write": "6900 MB/s", "NAND": "V-NAND 3bit MLC", "Form Factor": "M.2 2280"}',
  array['samsung', '990pro', 'ssd', 'nvme', '4tb', 'pcie4'],
  true
),
(
  'ASUS ROG Maximus Z890 Hero',
  'asus-rog-maximus-z890-hero',
  'ASUS',
  'ATX motherboard for Intel LGA1851 with 20+1 power stages, DDR5, and full ROG ecosystem support.',
  59999.00, 65999.00, 12,
  (select id from public.categories where slug = 'motherboards'),
  array['https://images.unsplash.com/photo-1518770660439-4636190af475?w=800'],
  '{"Socket": "LGA1851", "Chipset": "Intel Z890", "Form Factor": "ATX", "Memory Slots": "4x DDR5", "Max Memory": "256GB", "PCIe": "5.0", "USB4": "Yes"}',
  array['asus', 'rog', 'z890', 'lga1851', 'ddr5', 'atx'],
  false
),
(
  'be quiet! Dark Power Pro 13 1600W',
  'bequiet-dark-power-pro-13-1600w',
  'be quiet!',
  'Fully modular 80+ Titanium PSU for the most demanding gaming rigs. Ultra-silent operation under load.',
  34999.00, 37999.00, 22,
  (select id from public.categories where slug = 'power-supplies'),
  array['https://images.unsplash.com/photo-1591488320449-011701bb6704?w=800'],
  '{"Wattage": "1600W", "Efficiency": "80+ Titanium", "Modular": "Fully Modular", "Fan Size": "135mm", "ATX Version": "ATX 3.1", "PCIe 5.0": "Yes"}',
  array['bequiet', 'psu', '1600w', 'titanium', 'modular'],
  false
),
(
  'Lian Li O11 Dynamic EVO XL',
  'lian-li-o11-dynamic-evo-xl',
  'Lian Li',
  'Iconic dual-chamber full tower case with tempered glass panels. Supports up to 3 x 360mm radiators.',
  22999.00, null, 30,
  (select id from public.categories where slug = 'cases'),
  array['https://images.unsplash.com/photo-1587202372634-32705e3bf49c?w=800'],
  '{"Form Factor": "Full Tower", "Motherboard Support": "E-ATX/ATX/mATX/Mini-ITX", "Drive Bays": "6x 2.5\", 2x 3.5\"", "Radiator Support": "3x 360mm", "Glass Panels": "Dual Tempered Glass"}',
  array['lianli', 'o11', 'case', 'full-tower', 'dual-chamber'],
  false
),
(
  'LG UltraGear 32GS95UV 4K 240Hz OLED',
  'lg-ultragear-32gs95uv-4k-oled',
  'LG',
  '32-inch 4K OLED gaming monitor with 240Hz refresh rate, 0.03ms response time, and G-Sync Ultimate.',
  89999.00, 99999.00, 8,
  (select id from public.categories where slug = 'monitors'),
  array['https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=800'],
  '{"Panel": "OLED", "Resolution": "3840x2160 (4K)", "Refresh Rate": "240Hz", "Response Time": "0.03ms", "HDR": "VESA DisplayHDR True Black 400", "Sync": "G-Sync Ultimate / FreeSync Premium Pro"}',
  array['lg', 'ultragear', 'oled', '4k', '240hz', 'monitor'],
  true
);

-- ============================================================
-- INDEXES for performance
-- ============================================================
create index if not exists products_category_idx    on public.products(category_id);
create index if not exists products_slug_idx        on public.products(slug);
create index if not exists products_brand_idx       on public.products(brand);
create index if not exists products_featured_idx    on public.products(is_featured) where is_featured = true;
create index if not exists products_search_idx      on public.products using gin(to_tsvector('english', name || ' ' || coalesce(description, '')));
create index if not exists cart_user_idx            on public.cart_items(user_id);
create index if not exists orders_user_idx          on public.orders(user_id);
create index if not exists order_items_order_idx    on public.order_items(order_id);
create index if not exists reviews_product_idx      on public.reviews(product_id);
create index if not exists wishlist_user_idx        on public.wishlist(user_id);

-- ============================================================
-- FULL TEXT SEARCH function
-- ============================================================
create or replace function public.search_products(query text)
returns setof public.products as $$
  select * from public.products
  where
    is_active = true
    and to_tsvector('english', name || ' ' || coalesce(description, '') || ' ' || brand)
        @@ plainto_tsquery('english', query)
  order by
    ts_rank(
      to_tsvector('english', name || ' ' || coalesce(description, '') || ' ' || brand),
      plainto_tsquery('english', query)
    ) desc;
$$ language sql stable;

-- ============================================================
-- DONE! Schema is ready.
-- ============================================================
