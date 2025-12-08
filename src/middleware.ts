import { type NextRequest, NextResponse } from 'next/server'
// import { updateSession } from '@/lib/supabase/middleware'

export async function middleware(request: NextRequest) {
  // Temporarily disabled to fix 431 error (Request Header Fields Too Large)
  // The app works without middleware since:
  // - Client-side auth is handled by AuthContext
  // - API routes handle their own auth checks
  // - No redirects are needed (app works without auth)
  
  // TODO: Re-enable with better cookie management if needed for session refresh
  // return await updateSession(request)
  
  return NextResponse.next()
}

export const config = {
  matcher: [
    /*
     * Match all routes except static files
     * Currently disabled - middleware is not processing requests
     */
    '/((?!_next|api|favicon\\.ico|.*\\..*).*)',
  ],
}

