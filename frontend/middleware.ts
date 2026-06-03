import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

export function middleware(request: NextRequest) {
  const token = request.cookies.get('sb-access-token')?.value

  // Verify presence of cookie for admin dashboard routes
  // (Actual cryptographic validation is done on NestJS APIs and via client-side Supabase getSession)
  if (!token) {
    const loginUrl = new URL('/admin', request.url)
    return NextResponse.redirect(loginUrl)
  }

  return NextResponse.next()
}

export const config = {
  matcher: [
    '/admin/dashboard',
    '/admin/packages',
    '/admin/gallery',
    '/admin/videos',
    '/admin/reviews',
    '/admin/inquiries',
    '/admin/settings',
  ],
}
