import { NextResponse } from 'next/server';
import { createServerSupabase, isSupabaseConfigured } from '../../../lib/supabase';

// POST /api/ppdb — simpan pendaftaran ke tabel ppdb_registrations.
// RLS di Supabase mengizinkan INSERT publik; kalau Supabase belum
// dikonfigurasi, kembalikan saved:false supaya form tetap lanjut ke WhatsApp.
export async function POST(req) {
  try {
    const body = await req.json();
    const name = String(body.name || '').trim();
    const origin_school = String(body.origin_school || '').trim();
    const major_code = String(body.major_code || 'DKV').toUpperCase();
    const message = String(body.message || '').trim();
    if (!name || !origin_school) {
      return NextResponse.json({ error: 'Nama dan asal SMP/MTs wajib diisi.' }, { status: 400 });
    }
    if (!['DKV', 'TKR'].includes(major_code)) {
      return NextResponse.json({ error: 'Jurusan tidak valid.' }, { status: 400 });
    }
    if (!isSupabaseConfigured()) {
      return NextResponse.json({ saved: false, reason: 'supabase_not_configured' });
    }
    const sb = createServerSupabase();
    const { data, error } = await sb
      .from('ppdb_registrations')
      .insert([{ name, origin_school, major_code, message }])
      .select('id')
      .single();
    if (error) {
      console.error('[api/ppdb] insert failed:', error.message);
      return NextResponse.json({ saved: false, error: error.message }, { status: 500 });
    }
    return NextResponse.json({ saved: true, id: data.id });
  } catch (e) {
    return NextResponse.json({ saved: false, error: e?.message || 'unknown' }, { status: 500 });
  }
}
