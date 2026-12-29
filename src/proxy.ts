import { NextRequest, NextResponse } from 'next/server';
import { verifyStaffToken } from '@/lib/auth';

export async function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;

  const isAdminRoute = pathname.startsWith('/admin');
  const isOperatorRoute = pathname.startsWith('/operator');
  const isLoginRoute = pathname === '/login';

  if (!isAdminRoute && !isOperatorRoute && !isLoginRoute) {
    return NextResponse.next();
  }

  const token = req.cookies.get('klinrug_session')?.value;
  const session = token ? await verifyStaffToken(token) : null;

  // If already logged in and visiting /login, send straight to their dashboard
  if (isLoginRoute && session) {
    const target = session.role === 'ADMIN' ? '/admin' : '/operator';
    return NextResponse.redirect(new URL(target, req.url));
  }

  if (isLoginRoute) {
    return NextResponse.next();
  }

  if (!session) {
    const loginUrl = new URL('/login', req.url);
    loginUrl.searchParams.set('next', pathname);
    return NextResponse.redirect(loginUrl);
  }

  if (isAdminRoute && session.role !== 'ADMIN') {
    return NextResponse.redirect(new URL('/operator', req.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/admin/:path*', '/operator/:path*', '/login'],
};
