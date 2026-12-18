-- Jalankan seluruh file ini di Supabase Dashboard > SQL Editor.
create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  role text not null default 'customer' check (role in ('customer','admin')),
  created_at timestamptz not null default now()
);

create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  game text not null,
  sku text not null unique,
  price integer not null check (price > 0),
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  order_code text not null unique,
  user_id uuid not null references auth.users(id),
  customer_email text,
  player_id text not null,
  zone_id text,
  items jsonb not null,
  total integer not null check (total > 0),
  status text not null default 'pending',
  payment_type text,
  transaction_id text,
  midtrans_token text,
  payment_url text,
  payment_status_raw jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.banners (
  id uuid primary key default gen_random_uuid(),
  title text,
  image_url text not null,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;
alter table public.products enable row level security;
alter table public.orders enable row level security;
alter table public.banners enable row level security;

create policy "read own profile" on public.profiles for select to authenticated using (auth.uid() = id);
create policy "public read active products" on public.products for select to anon, authenticated using (active = true);
create policy "admin manage products" on public.products for all to authenticated
  using (exists(select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'))
  with check (exists(select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'));
create policy "customer read own orders" on public.orders for select to authenticated using (auth.uid() = user_id);
create policy "admin read all orders" on public.orders for select to authenticated
  using (exists(select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'));
create policy "admin update orders" on public.orders for update to authenticated
  using (exists(select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'));
create policy "public read active banners" on public.banners for select to anon, authenticated using (active = true);
create policy "admin manage banners" on public.banners for all to authenticated
  using (exists(select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'))
  with check (exists(select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'));

-- Buat akun melalui Authentication > Users terlebih dahulu.
-- Ganti EMAIL_ADMIN dengan email akun admin yang kamu buat:
-- update public.profiles set role = 'admin' where email = 'EMAIL_ADMIN';

-- Otomatis buat profile untuk setiap user baru.
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public
as $$
begin
  insert into public.profiles (id, email, role)
  values (new.id, new.email, 'customer')
  on conflict (id) do update set email = excluded.email;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
for each row execute procedure public.handle_new_user();

-- Buat bucket bernama store-assets melalui Storage Dashboard dan aktifkan Public ON.
-- Policy upload hanya untuk admin:
drop policy if exists "admin upload store assets" on storage.objects;
create policy "admin upload store assets" on storage.objects for insert to authenticated
with check (bucket_id = 'store-assets' and exists
(select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'));
drop policy if exists "public read store assets" on storage.objects;
create policy "public read store assets" on storage.objects for select to anon, authenticated
using (bucket_id = 'store-assets');
