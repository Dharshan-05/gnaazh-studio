-- Gnaazh Studio Production Database PostgreSQL Schema Creation Script
-- Copy and paste this script into your Supabase SQL Editor console to initialize all tables.

-- ============================================================================
-- 1. Enable Required Extensions
-- ============================================================================
create extension if not exists "pgcrypto";
create extension if not exists "uuid-ossp";

-- ============================================================================
-- 2. Drop Existing Tables (Safe Initialization)
-- ============================================================================
drop table if exists inquiries cascade;
drop table if exists reviews cascade;
drop table if exists videos cascade;
drop table if exists gallery_items cascade;
drop table if exists packages cascade;
drop table if exists studio_settings cascade;

-- ============================================================================
-- 3. Create Tables
-- ============================================================================

-- A. Packages Table
create table packages (
  id uuid default gen_random_uuid() primary key,
  name text not null unique,
  price text not null,
  description text,
  features text[] not null default '{}',
  featured boolean default false,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- B. Gallery Items Table
create table gallery_items (
  id uuid default gen_random_uuid() primary key,
  title text not null,
  category text not null,
  type text not null default 'photo',
  image_url text not null,
  cloudinary_public_id text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- C. Videos Table
create table videos (
  id uuid default gen_random_uuid() primary key,
  title text not null,
  category text not null,
  video_url text not null,
  source_type text not null default 'url',
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- E. Reviews Table
create table reviews (
  id uuid default gen_random_uuid() primary key,
  customer_name text not null,
  rating integer not null check (rating >= 1 and rating <= 5),
  review text not null,
  event_type text not null,
  status text not null default 'Pending', -- 'Approved' | 'Pending' | 'Rejected'
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- F. Inquiries Table
create table inquiries (
  id uuid default gen_random_uuid() primary key,
  name text not null,
  phone text not null,
  email text not null,
  event_type text not null,
  package_name text,
  message text not null,
  status text not null default 'New', -- 'New' | 'Contacted' | 'Converted' | 'Closed'
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- G. Studio Settings Table
create table studio_settings (
  id uuid default gen_random_uuid() primary key,
  studio_name text not null,
  owner_name text not null,
  phone text not null,
  whatsapp text not null,
  email text not null,
  address text not null,
  google_maps_link text,
  business_hours text,
  about text,
  logo_url text,
  logo_public_id text,
  profile_photo_url text,
  profile_photo_public_id text,
  hero_image_url text,
  hero_image_public_id text,
  hero_image_size integer default 72,
  instagram_url text,
  facebook_url text,
  youtube_url text,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- H. Admin Audit Logs Table
create table admin_audit_logs (
  id uuid default gen_random_uuid() primary key,
  admin_id text,
  action text not null,
  entity_type text,
  entity_id text,
  details jsonb,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- ============================================================================
-- 4. Seed Initial Default Data
-- ============================================================================

-- Seed Default Studio Profile Details
insert into studio_settings (
  studio_name, owner_name, phone, whatsapp, email, address,
  google_maps_link, business_hours, about, logo_url, logo_public_id,
  profile_photo_url, profile_photo_public_id, instagram_url, facebook_url, youtube_url
) values (
  'Gnaazh Studio', 
  'Dharshan Gnaazh', 
  '+91 98765 43210', 
  '+91 98765 43210', 
  'hello@gnaazhstudio.com', 
  '123 Studio Street, Creative District, Mumbai, Maharashtra 400001',
  'https://maps.google.com/?q=Gnaazh+Studio+Mumbai', 
  'Mon - Sat: 9:00 AM - 8:00 PM, Sunday: By Appointment',
  'Premium photography & videography capturing life''s most precious and cinematic moments.',
  '/gnaazh-logo.png', 
  '', 
  'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=400&h=400&fit=crop', 
  '',
  'https://instagram.com/gnaazhstudio', 
  'https://facebook.com/gnaazhstudio', 
  'https://youtube.com/@gnaazhstudio'
);

-- Seed Default Packages
insert into packages (name, price, description, features, featured) values
('Basic Photography', '5,000', 'Perfect for basic portrait sessions and small event photography coverages.', '{"4 Hours Coverage","1 Photographer","50+ Edited Photos","Online Gallery Access"}', false),
('Wedding Photography', '25,000', 'Complete full day wedding photography package with high-end candid captures.', '{"Full Day Coverage","2 Photographers","200+ Candid Photos","Professionally Edited Album","Same-Day Highlights"}', true),
('Wedding + Cinematic Video', '50,000', 'Our flagship ultra-premium cinematic wedding photography and videography bundle.', '{"Complete Wedding Coverage","Premium Candid Photography","Cinematic Wedding Film","4K Video Quality","Highlight Reel"}', false);

-- Seed Default Gallery Items
insert into gallery_items (image_url, category, title, type, created_at) values
('https://images.unsplash.com/photo-1519741497674-611481863552?q=80&w=600', 'Wedding Photography', 'Sharma Wedding', 'photo', now() - interval '10 days'),
('https://images.unsplash.com/photo-1606216794074-735e91aa2c92?q=80&w=600', 'Wedding Photography', 'Golden Hour Capture', 'photo', now() - interval '9 days'),
('https://images.unsplash.com/photo-1537633552985-df8429e8048b?q=80&w=600', 'Pre-Wedding Shoots', 'Beach Romance Shoot', 'photo', now() - interval '8 days'),
('https://images.unsplash.com/photo-1522673607200-164d1b6ce486?q=80&w=600', 'Birthday Events', 'Sweet Sixteen Party', 'photo', now() - interval '7 days'),
('https://images.unsplash.com/photo-1511285560929-80b456fea0bc?q=80&w=600', 'Wedding Photography', 'First Dance Waltz', 'photo', now() - interval '6 days'),
('https://images.unsplash.com/photo-1540575467063-178a50c2df87?q=80&w=600', 'Corporate Events', 'Tech Leadership Summit', 'photo', now() - interval '5 days'),
('https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?q=80&w=600', 'Birthday Events', 'Traditional Cradle Ceremony', 'photo', now() - interval '4 days'),
('https://images.unsplash.com/photo-1583939003579-730e3918a45a?q=80&w=600', 'Wedding Photography', 'The Ring Exchange', 'photo', now() - interval '3 days'),
('https://images.unsplash.com/photo-1464366400600-7168b8af9bc3?q=80&w=600', 'Cinematic Videos', 'Cinematic Reel Highlights', 'photo', now() - interval '2 days');

-- Seed Default Videos
insert into videos (title, category, video_url, source_type, created_at) values
('Sharma Wedding Highlights', 'Wedding', 'https://www.youtube.com/embed/ysz5S6PUM-U', 'url', now()),
('Pre-Wedding - Beach Romance', 'Pre-Wedding', 'https://www.youtube.com/embed/ysz5S6PUM-U', 'url', now()),
('Kapoor Wedding Cinematic', 'Wedding', 'https://www.youtube.com/embed/ysz5S6PUM-U', 'url', now());

-- Seed Default Reviews
insert into reviews (customer_name, event_type, rating, review, status, created_at, updated_at) values
('Priya & Rahul', 'Wedding Photography', 5, 'Amazing wedding coverage. The photos and videos were beautiful and delivered on time. Gnaazh Studio truly captured the essence of our special day. We couldn''t have asked for better!', 'Approved', now() - interval '1 day', now() - interval '1 day'),
('Anita Sharma', 'Pre-Wedding Shoot', 5, 'Professional team and very creative output. They made us feel so comfortable during the shoot. Highly recommended for anyone looking for quality work.', 'Approved', now() - interval '3 days', now() - interval '3 days'),
('Vikram & Meera', 'Wedding + Videography', 5, 'They captured our wedding day perfectly. Excellent editing and album quality. The cinematic video still gives us goosebumps every time we watch it.', 'Approved', now() - interval '5 days', now() - interval '5 days'),
('Ananya & Rohan', 'Wedding Videography', 5, 'The cinematic video of our wedding is something we watch over and over. Truly a work of art.', 'Pending', now() - interval '2 hours', now() - interval '2 hours'),
('Kavitha & Raj', 'Wedding Photography', 4, 'Great work by the team. Very professional and the photos came out beautiful.', 'Pending', now() - interval '4 hours', now() - interval '4 hours');

-- Seed Default Inquiries
insert into inquiries (name, phone, email, event_type, message, status, created_at) values
('Priya Sharma', '+91 98765 43210', 'priya@example.com', 'Wedding Photography', 'Hi, we are looking for a photographer for our wedding in March. Please share your availability and packages.', 'New', now() - interval '2 hours'),
('Vikram & Sneha', '+91 87654 32109', 'vikram@example.com', 'Pre-Wedding Shoot', 'We would like to book a pre-wedding shoot at a beach location. Do you travel to Goa?', 'Contacted', now() - interval '5 hours'),
('Rohan Mehta', '+91 76543 21098', 'rohan@example.com', 'Product Photography', 'Need product photography for our e-commerce store. Approximately 50 products.', 'New', now() - interval '1 day'),
('Ananya & Karthik', '+91 65432 10987', 'ananya@example.com', 'Full Wedding Coverage', 'Looking for complete wedding coverage including photography and cinematography.', 'New', now() - interval '2 days');

-- ============================================================================
-- 5. Row-Level Security (RLS) Configuration Templates
-- ============================================================================

-- Enable RLS across all tables for production security
alter table studio_settings enable row level security;
alter table packages enable row level security;
alter table gallery_items enable row level security;
alter table videos enable row level security;
alter table reviews enable row level security;
alter table inquiries enable row level security;
alter table admin_audit_logs enable row level security;

-- Policies for studio_settings (Select is Public, Update is restricted to Authenticated)
create policy "Allow public read access to studio settings" on studio_settings for select using (true);
create policy "Allow authenticated update access to studio settings" on studio_settings for update to authenticated using (true);

-- Policies for packages (Select is Public, all CRUD is Authenticated)
create policy "Allow public read access to packages" on packages for select using (true);
create policy "Allow authenticated CRUD on packages" on packages for all to authenticated using (true);

-- Policies for gallery_items (Select is Public, all CRUD is Authenticated)
create policy "Allow public read access to gallery items" on gallery_items for select using (true);
create policy "Allow authenticated CRUD on gallery items" on gallery_items for all to authenticated using (true);

-- Policies for videos (Select is Public, all CRUD is Authenticated)
create policy "Allow public read access to videos" on videos for select using (true);
create policy "Allow authenticated CRUD on videos" on videos for all to authenticated using (true);

-- Policies for reviews (Public select restricted only to Approved reviews, all CRUD is Authenticated)
create policy "Allow public read access to approved reviews" on reviews for select using (status = 'Approved');
create policy "Allow authenticated CRUD on reviews" on reviews for all to authenticated using (true);

-- Policies for inquiries (Public can insert only, Authenticated has full CRUD to review/manage)
create policy "Allow public to submit inquiries" on inquiries for insert with check (true);
create policy "Allow authenticated CRUD on inquiries" on inquiries for all to authenticated using (true);

-- Policies for admin_audit_logs (All CRUD is Authenticated)
create policy "Allow authenticated CRUD on admin audit logs" on admin_audit_logs for all to authenticated using (true);

-- ============================================================================
-- 6. Performance Optimization Indexes
-- ============================================================================
create index if not exists idx_reviews_status on reviews (status);
create index if not exists idx_inquiries_status on inquiries (status);
create index if not exists idx_inquiries_created_at on inquiries (created_at desc);
create index if not exists idx_packages_featured on packages (featured);
create index if not exists idx_gallery_items_category on gallery_items (category);
create index if not exists idx_videos_category on videos (category);
create index if not exists idx_admin_audit_logs_created_at on admin_audit_logs (created_at desc);


