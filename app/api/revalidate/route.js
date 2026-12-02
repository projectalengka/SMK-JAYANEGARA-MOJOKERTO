import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';

// POST /api/revalidate — minta Next.js menyegarkan halaman setelah admin
// mengubah data di Supabase. Dipanggil dari panel admin (opsional:
// halaman publik juga sudah revalidate tiap 60 detik).
export async function POST() {
  revalidatePath('/');
  revalidatePath('/ppdb');
  revalidatePath('/galeri/dkv');
  revalidatePath('/galeri/tkr');
  return NextResponse.json({ revalidated: true });
}
