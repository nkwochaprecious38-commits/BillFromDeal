import { NextResponse, type NextRequest } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { originOf } from '@/lib/origin';

// POST only, so a stray link prefetch can never sign someone out.
export async function POST(req: NextRequest) {
  const supabase = await createClient();
  await supabase.auth.signOut();
  return NextResponse.redirect(new URL('/', originOf(req)), { status: 303 });
}
