import { NextRequest, NextResponse } from 'next/server';
import { verifyStaffToken } from '@/lib/auth';

export async function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;

  const isAdminRoute = pathname.startsWith('/admin');
  const isOperatorRoute = pathname.startsWith('/operator');

  if (!isAdminRoute && !isOperatorRoute) {
    return NextResponse.next();
  }

  const token = req.cookies.get('klinrug_session')?.value;
  const session = token ? await verifyStaffToken(token) : null;

  if (!session) {
    const loginUrl = new URL('/login', req.url);
    loginUrl.searchParams.set('next', pathname);
    return NextResponse.redirect(loginUrl);
  }

  // Prevent Operators from accessing Owner/Admin dashboard
  if (isAdminRoute && session.role !== 'ADMIN') {
    return NextResponse.redirect(new URL('/operator', req.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/admin/:path*', '/operator/:path*'],
};
