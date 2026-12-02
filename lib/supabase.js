// Klien Supabase — browser & server.
// Semua kredensial HANYA dari environment variable. Tidak ada password,
// hash, atau key apa pun yang disimpan di kode.
// Kalau env var belum diisi, fungsi-fungsi ini mengembalikan null dan
// website memakai data fallback di lib/data.js (tetap tampil penuh).
import { createClient } from '@supabase/supabase-js';
import { createBrowserClient } from '@supabase/ssr';

export function isSupabaseConfigured() {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  );
}

export function getSupabaseUrl() {
  return process.env.NEXT_PUBLIC_SUPABASE_URL || '';
}

export function getSupabaseAnonKey() {
  return process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';
}

// Untuk Server Component / Route Handler (baca publik, insert PPDB).
export function createServerSupabase() {
  if (!isSupabaseConfigured()) return null;
  return createClient(getSupabaseUrl(), getSupabaseAnonKey());
}

// Untuk Client Component (login admin via Supabase Auth — diperiksa server Supabase).
export function createBrowserSupabase() {
  if (!isSupabaseConfigured()) return null;
  return createBrowserClient(getSupabaseUrl(), getSupabaseAnonKey());
}
