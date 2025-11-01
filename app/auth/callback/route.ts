import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { createSupabaseServerClient } from '@/lib/supabase/server'

const DEFAULT_REDIRECT = process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000'

export async function GET(request: NextRequest) {
  const requestUrl = new URL(request.url)
  const code = requestUrl.searchParams.get('code')
  const error = requestUrl.searchParams.get('error_description')
  const redirectTo = requestUrl.searchParams.get('next') ?? DEFAULT_REDIRECT

  if (error) {
    return NextResponse.redirect(`${redirectTo}?error=${encodeURIComponent(error)}`)
  }

  if (code) {
    const supabase = await createSupabaseServerClient()
    await supabase.auth.exchangeCodeForSession(code)
  }

  return NextResponse.redirect(redirectTo)
}
