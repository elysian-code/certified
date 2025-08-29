import { createMiddlewareClient } from '@supabase/auth-helpers-nextjs';
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export async function middleware(req: NextRequest) {
  const res = NextResponse.next();
  const supabase = createMiddlewareClient({ req, res });

  const {
    data: { session },
  } = await supabase.auth.getSession();

  // Check if the user is authenticated
  const isAuthenticated = !!session;
  const path = req.nextUrl.pathname;

  // Public routes that don't require authentication
  const publicRoutes = [
    '/',
    '/auth/login',
    '/auth/register',
    '/auth/reset-password',
    '/auth/update-password',
    '/privacy',
    '/terms',
    '/verify',
    '/verify/[id]',
  ];

  // Check if the current path starts with any of the public routes
  const isPublicRoute = publicRoutes.some(route => 
    path === route || path.startsWith(`${route}/`)
  );

  // If the user is not authenticated and trying to access a protected route
  if (!isAuthenticated && !isPublicRoute) {
    return NextResponse.redirect(new URL('/auth/login', req.url));
  }

  // If the user is authenticated and trying to access auth routes
  if (isAuthenticated && path.startsWith('/auth')) {
    // Check user role and redirect accordingly
    let isOrganization = false;
    let isEmployee = false;

    // Get user role from Supabase
    const { data: orgData } = await supabase
      .from('organizations')
      .select('id')
      .eq('user_id', session.user.id)
      .single();

    if (orgData) {
      isOrganization = true;
    } else {
      const { data: empData } = await supabase
        .from('employees')
        .select('id')
        .eq('user_id', session.user.id)
        .single();

      if (empData) {
        isEmployee = true;
      }
    }

    // Redirect based on user role
    if (isOrganization) {
      return NextResponse.redirect(new URL('/dashboard/organization', req.url));
    } else if (isEmployee) {
      return NextResponse.redirect(new URL('/dashboard/employee', req.url));
    }
  }

  // If the user is authenticated and accessing dashboard routes, check role permissions
  if (isAuthenticated && path.startsWith('/dashboard')) {
    let isOrganization = false;
    let isEmployee = false;

    // Get user role from Supabase
    const { data: orgData } = await supabase
      .from('organizations')
      .select('id')
      .eq('user_id', session.user.id)
      .single();

    if (orgData) {
      isOrganization = true;
    } else {
      const { data: empData } = await supabase
        .from('employees')
        .select('id')
        .eq('user_id', session.user.id)
        .single();

      if (empData) {
        isEmployee = true;
      }
    }

    // Check if organization is trying to access employee routes
    if (isOrganization && path.startsWith('/dashboard/employee')) {
      return NextResponse.redirect(new URL('/dashboard/organization', req.url));
    }

    // Check if employee is trying to access organization routes
    if (isEmployee && path.startsWith('/dashboard/organization')) {
      return NextResponse.redirect(new URL('/dashboard/employee', req.url));
    }
  }

  return res;
}

// Only run middleware on matching routes
export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - public (public files)
     */
    '/((?!_next/static|_next/image|favicon.ico|public).*)',
  ],
};