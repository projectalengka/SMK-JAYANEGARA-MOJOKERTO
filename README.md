# Website SMK Jayanegara — Next.js + Supabase

Migrasi website SMK Jayanegara dari HTML statis ke **Next.js 14 (App Router, JavaScript) + Supabase**.
Tampilan dan isi sama persis dengan website sebelumnya: putih + gradient orange
`#FEC59A → #FE9F5D → #FD6C41 → #FC2A0D`, font Poppins, headline **HANDAL BERKARAKTER**,
jurusan DKV & TKR (masing-masing galeri 4 foto), PPDB 2026/2027.

## Yang dibawa dari website lama (tanpa kehilangan detail)

- 13 foto asli diekstrak dari export HTML lama ke `public/images/` (bukan foto stok baru):
  `sekolah.jpg, kelas.jpg, siswa.png, basket.jpg, lab.jpg, dkv.jpg, dkv-foto.jpg,
  dkv-lab.jpg, dkv-tim.jpg, tkr.jpg, tkr-ban.jpg, tkr-mesin.jpg, tkr-rem.jpg`
  (nama file ditetapkan dari konteks di HTML asal — alt text / section).
- Semua section: header kaca + menu Administrator, hero slogan, Campus Showcase
  (1 foto utama + 2 pelengkap, bisa diklik untuk menukar), statement
  "Belajar Praktik Langsung, Terampil & Siap Kerja", Jurusan, Galeri, Kehidupan
  Sekolah, statistik (864 siswa, 92% lulusan, 120+ mitra, 48 guru), PPDB +
  halaman `/ppdb` (4 langkah, syarat, Open House Sabtu 12 Des 2026, Gelombang 1
  1 Des – 31 Jan, kuota 240, form → WhatsApp), tombol WA melayang, CTA, footer.
- Responsif: breakpoint ≤380px, ≤480px, tablet 701–1024px, target sentuh min 44px,
  input 16px di HP (anti auto-zoom iOS), safe-area, tanpa horizontal overflow.

## Struktur

```
app/
  layout.js            # Poppins (next/font/google) + header + tombol WA
  page.js              # Beranda (semua section)
  globals.css          # Palet putih/oranye, responsif
  components/Header.js # Header kaca + menu overlay (termasuk "Administrator")
  components/Showcase.js # Showcase 3 foto interaktif
  ppdb/page.js + PpdbForm.js   # Halaman PPDB + form → /api/ppdb + WhatsApp
  admin/page.js        # Panel Administrator (login Supabase Auth + CRUD)
  api/ppdb/route.js    # POST pendaftaran → tabel ppdb_registrations
  api/revalidate/route.js # Segarkan halaman setelah admin mengubah data
lib/
  supabase.js          # Klien browser/server (hanya dari env var)
  data.js              # Baca Supabase, fallback = isi website sekarang
public/images/         # 13 foto hasil ekstraksi
supabase/
  schema.sql           # Tabel + RLS (sama persis dengan paket deploy lama)
  seed.sql             # Data awal = isi website sekarang
scripts/extract-images.py  # Skrip ekstraksi foto dari export HTML lama
```

## 1) Supabase — siapkan database (5 menit)

1. Buat project di https://supabase.com/dashboard.
2. **SQL Editor → New query**, tempel `supabase/schema.sql` → Run.
3. Query baru, tempel `supabase/seed.sql` → Run.
4. **Authentication → Users → Add user** — buat akun admin (email + password).
   Inilah akun untuk login di menu **Administrator** (`/admin`).
5. **Settings → API**, salin Project URL dan anon key.

RLS sudah diatur: publik hanya boleh baca konten dan hanya boleh INSERT pendaftaran
PPDB. Tulis/ubah/hapus hanya akun yang login (Supabase Auth).

## 2) Jalankan lokal

```bash
cp .env.example .env.local   # lalu isi URL + anon key Supabase
npm install
npm run dev                  # http://localhost:3000
npm run build                # build produksi
npm run start                # jalankan hasil build
```

Tanpa `.env.local`, website tetap tampil penuh memakai data fallback di `lib/data.js`;
hanya panel admin yang menampilkan pesan "Supabase belum dikonfigurasi".

## 3) Deploy ke Vercel

1. Push repo ini ke GitHub.
2. https://vercel.com/new → Import repo → Framework Preset **Next.js**.
3. Environment Variables:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
4. Deploy. `vercel.json` sudah disertakan (header keamanan).

## Yang masih perlu dari pengguna

- **Nomor WhatsApp panitia PPDB yang asli** — sekarang masih contoh `6281234567890`
  (di `lib/data.js` fallback dan di tabel `settings.whatsapp_number`). Ganti lewat
  panel admin (Info Umum & Hero) setelah Supabase aktif.
- **Foto asli sekolah** — foto sekarang masih foto representatif dari website lama.
  Upload foto asli ke Supabase Storage (bucket `photos`, public) lalu ganti lewat
  panel admin, atau kirim fotonya dan ganti file di `public/images/`.
- **Akun admin Supabase** — dibuat di dashboard Supabase (langkah 1.4 di atas).
  Tidak ada password apa pun yang disimpan di kode ini.

## Catatan

- Jangan pernah menaruh **Service Role Key** di repo / browser — hanya anon key.
- Halaman publik di-revalidate tiap 60 detik, dan panel admin memanggil
  `/api/revalidate` setelah menyimpan, jadi perubahan admin cepat tampil.
