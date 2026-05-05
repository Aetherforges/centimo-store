alter table public.products enable row level security;
alter table public.categories enable row level security;
alter table public.orders enable row level security;
alter table public.gcash_qr enable row level security;

alter table public.orders add column if not exists customer_name text;
alter table public.orders add column if not exists phone text;
alter table public.orders add column if not exists address text;
alter table public.orders add column if not exists delivery_option text;
alter table public.orders add column if not exists cart jsonb;
alter table public.orders add column if not exists total_price numeric default 0;
alter table public.orders add column if not exists receipt_url text;
alter table public.orders add column if not exists status text default 'pending';

drop policy if exists "products public read" on public.products;
drop policy if exists "products authenticated write" on public.products;
drop policy if exists "categories public read" on public.categories;
drop policy if exists "categories authenticated write" on public.categories;
drop policy if exists "orders public insert" on public.orders;
drop policy if exists "orders authenticated read" on public.orders;
drop policy if exists "orders authenticated update" on public.orders;
drop policy if exists "gcash qr public read active" on public.gcash_qr;
drop policy if exists "gcash qr authenticated write" on public.gcash_qr;

create policy "products public read"
on public.products
for select
to anon, authenticated
using (true);

create policy "products authenticated write"
on public.products
for all
to authenticated
using (true)
with check (true);

create policy "categories public read"
on public.categories
for select
to anon, authenticated
using (true);

create policy "categories authenticated write"
on public.categories
for all
to authenticated
using (true)
with check (true);

create policy "orders public insert"
on public.orders
for insert
to anon, authenticated
with check (true);

create policy "orders authenticated read"
on public.orders
for select
to authenticated
using (true);

create policy "orders authenticated update"
on public.orders
for update
to authenticated
using (true)
with check (true);

create policy "gcash qr public read active"
on public.gcash_qr
for select
to anon, authenticated
using (active = true or auth.role() = 'authenticated');

create policy "gcash qr authenticated write"
on public.gcash_qr
for all
to authenticated
using (true)
with check (true);

insert into storage.buckets (id, name, public)
values
  ('products', 'products', true),
  ('receipts', 'receipts', true),
  ('qr-images', 'qr-images', true)
on conflict (id) do update
set public = excluded.public;

drop policy if exists "products bucket public read" on storage.objects;
drop policy if exists "products bucket authenticated write" on storage.objects;
drop policy if exists "receipts bucket public upload" on storage.objects;
drop policy if exists "receipts bucket public read" on storage.objects;
drop policy if exists "qr bucket public read" on storage.objects;
drop policy if exists "qr bucket authenticated write" on storage.objects;

create policy "products bucket public read"
on storage.objects
for select
to anon, authenticated
using (bucket_id = 'products');

create policy "products bucket authenticated write"
on storage.objects
for all
to authenticated
using (bucket_id = 'products')
with check (bucket_id = 'products');

create policy "receipts bucket public upload"
on storage.objects
for insert
to anon, authenticated
with check (bucket_id = 'receipts');

create policy "receipts bucket public read"
on storage.objects
for select
to anon, authenticated
using (bucket_id = 'receipts');

create policy "qr bucket public read"
on storage.objects
for select
to anon, authenticated
using (bucket_id = 'qr-images');

create policy "qr bucket authenticated write"
on storage.objects
for all
to authenticated
using (bucket_id = 'qr-images')
with check (bucket_id = 'qr-images');
