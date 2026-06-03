-- Safe SQL Migration: Add Hero Center Image settings to studio_settings table
alter table studio_settings
add column if not exists hero_image_url text,
add column if not exists hero_image_public_id text,
add column if not exists hero_image_size integer default 72;

-- Safe SQL Migration: Add indexes for frequently queried fields
create index if not exists idx_reviews_status on reviews (status);
create index if not exists idx_inquiries_status on inquiries (status);
create index if not exists idx_inquiries_created_at on inquiries (created_at desc);
create index if not exists idx_packages_featured on packages (featured);
create index if not exists idx_gallery_items_category on gallery_items (category);
create index if not exists idx_videos_category on videos (category);

-- Safe SQL Migration: Add Admin Audit Logs
create table if not exists admin_audit_logs (
  id uuid default gen_random_uuid() primary key,
  admin_id text,
  action text not null,
  entity_type text,
  entity_id text,
  details jsonb,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table admin_audit_logs enable row level security;

do $$
begin
  if not exists (
    select 1 from pg_policies where tablename = 'admin_audit_logs' and policyname = 'Allow authenticated CRUD on admin audit logs'
  ) then
    create policy "Allow authenticated CRUD on admin audit logs" on admin_audit_logs for all to authenticated using (true);
  end if;
end
$$;

create index if not exists idx_admin_audit_logs_created_at on admin_audit_logs (created_at desc);

