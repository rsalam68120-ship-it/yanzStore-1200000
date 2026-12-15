# Yanz Store PRO — GitHub + Vercel

Website top-up game berbasis Next.js App Router, JavaScript, Node.js, Supabase, dan Midtrans Snap. Tidak memakai `index.html` dan tidak memerlukan Termux.

## Fitur proyek
- Website toko responsive dengan tema biru-putih dan hero banner.
- Katalog dan API produk.
- Login Supabase.
- Admin panel: ringkasan, tambah produk, ubah status produk, riwayat transaksi, upload banner.
- Database PostgreSQL melalui Supabase + Row Level Security.
- API pembuatan transaksi Midtrans Snap (harga diverifikasi ulang dari database).
- Webhook Midtrans dengan verifikasi signature.
- Halaman status pesanan.

## Deploy tanpa Termux
Semua langkah dapat dilakukan dari browser HP/komputer.

### A. GitHub
1. Download ZIP dan ekstrak.
2. Buka GitHub lalu buat repository baru bernama `yanz-store`.
3. Pilih **Add file → Upload files**.
4. Upload seluruh isi folder project (bukan file ZIP-nya).
5. Klik **Commit changes**.

### B. Supabase
1. Buat project baru di https://supabase.com.
2. Buka **SQL Editor**, buka file `supabase/schema.sql` dari project ini, salin seluruh isinya, lalu Run.
3. Buka **Project Settings → API**. Catat Project URL, anon/public key, dan service_role key.
4. Buka **Authentication → Providers** dan aktifkan Email.
5. Buka **Authentication → Users** dan buat akun admin.
6. Di SQL Editor jalankan perintah berikut dengan email admin milikmu:
   `update public.profiles set role = 'admin' where email = 'EMAIL_ADMIN_KAMU';`
7. Buka **Storage**, buat bucket bernama `store-assets`, atur Public ON. Terapkan policy upload admin sesuai komentar di schema.sql.

### C. Midtrans
1. Buat akun merchant di https://midtrans.com.
2. Mulai dari mode Sandbox untuk pengujian.
3. Ambil Server Key dan Client Key dari dashboard Midtrans.
4. Atur URL notifikasi/webhook ke:
   `https://DOMAIN-VERCEL-KAMU/api/webhook/midtrans`
5. Uji transaksi sandbox dahulu. Aktifkan Production hanya setelah akun merchant disetujui dan pengujian selesai.

### D. Vercel
1. Login ke https://vercel.com menggunakan GitHub.
2. Klik **Add New → Project**, import repository `yanz-store`.
3. Framework preset: Next.js.
4. Di **Environment Variables**, tambahkan:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY`
   - `MIDTRANS_SERVER_KEY`
   - `MIDTRANS_CLIENT_KEY`
   - `MIDTRANS_IS_PRODUCTION` = `false`
   - `NEXT_PUBLIC_SITE_URL` = URL deployment Vercel
5. Klik Deploy. Setelah domain muncul, masukkan domain tersebut ke `NEXT_PUBLIC_SITE_URL` dan redeploy.
6. Atur URL webhook Midtrans memakai domain Vercel tersebut.

## Penting sebelum transaksi sungguhan
- Jangan pernah memasukkan `SUPABASE_SERVICE_ROLE_KEY` atau `MIDTRANS_SERVER_KEY` ke kode frontend atau repository.
- Batasi akses akun admin; aktifkan MFA bila tersedia.
- Tinjau kebijakan RLS, webhook, refund, rekonsiliasi, dan proses pemenuhan top-up.
- Buat katalog produk di admin panel; API pembayaran hanya menerima `product_id` dari database dan menghitung harga dari database.
- Kode ini adalah fondasi integrasi. Hubungkan UI katalog/checkout utama ke API produk dan endpoint pembayaran, serta uji webhook dan pemenuhan top-up sebelum membuka transaksi pelanggan. Tidak ada transaksi live yang aktif hanya dengan deploy.

## Struktur
- `app/` halaman dan API routes.
- `lib/` Supabase clients dan otorisasi.
- `supabase/schema.sql` struktur database dan RLS.
- `package.json` dependencies.
- `vercel.json` konfigurasi Vercel.
