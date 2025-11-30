import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { createClient } from '@supabase/supabase-js';

// Supabase client for middleware
// Note: Use environment variables for Supabase URL and anon key
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL || '';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || process.env.SUPABASE_ANON_KEY || '';

export async function middleware(request: NextRequest) {
  // Public routes that don't require authentication
  const publicRoutes = ['/', '/signin', '/signup', '/dashboard'];
  const isPublicRoute = publicRoutes.some(route => request.nextUrl.pathname === route);
  
  // If it's a public route, allow access
  if (isPublicRoute) {
    // If user is already authenticated and tries to access auth pages, redirect to dashboard
    const token = request.cookies.get('sb-access-token')?.value || 
                  request.headers.get('authorization')?.replace('Bearer ', '');
    
    if (token && (request.nextUrl.pathname === '/signin' || request.nextUrl.pathname === '/signup')) {
      // Verify token with Supabase
      if (supabaseUrl && supabaseAnonKey) {
        const supabase = createClient(supabaseUrl, supabaseAnonKey);
        const { data: { user } } = await supabase.auth.getUser(token);
        
        if (user) {
          return NextResponse.redirect(new URL('/dashboard', request.url));
        }
      }
    }
    
    return NextResponse.next();
  }
  
  // For protected routes, check authentication
  const token = request.cookies.get('sb-access-token')?.value || 
                request.headers.get('authorization')?.replace('Bearer ', '');
  
  if (!token) {
    const signInUrl = new URL('/signin', request.url);
    signInUrl.searchParams.set('redirect', request.nextUrl.pathname);
    return NextResponse.redirect(signInUrl);
  }
  
  // Verify token with Supabase
  if (supabaseUrl && supabaseAnonKey) {
    const supabase = createClient(supabaseUrl, supabaseAnonKey);
    const { data: { user }, error } = await supabase.auth.getUser(token);
    
    if (error || !user) {
      const signInUrl = new URL('/signin', request.url);
      signInUrl.searchParams.set('redirect', request.nextUrl.pathname);
      return NextResponse.redirect(signInUrl);
    }
  }
  
  return NextResponse.next();
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     */
    '/((?!api|_next/static|_next/image|favicon.ico).*)',
  ],
};
