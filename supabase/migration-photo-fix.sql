-- ==========================================================================
-- PERBAIKAN FOTO (audit 2026-12-03) — jalankan di Supabase SQL Editor.
-- Masalah: kartu "PRAKTIKUM" di Kehidupan Sekolah memakai foto lab kimia
-- (/images/dkv-foto.jpg: siswa berjas lab + pembakar Bunsen) yang tidak
-- cocok untuk SMK DKV/TKR. Diganti ke /images/siswa.png (siswa Indonesia
-- berseragam putih-biru praktik dengan laptop — foto asli sekolah).
-- File ini HANYA memperbaiki baris yang sudah ada; tidak menambah/menghapus
-- foto. Jalankan sekali, lalu cek hasilnya di halaman utama (Kehidupan).
-- ==========================================================================
update public.photos
set image_url = '/images/siswa.png'
where category = 'kegiatan'
  and title = 'Praktik, bukan cuma teori'
  and image_url = '/images/dkv-foto.jpg';
