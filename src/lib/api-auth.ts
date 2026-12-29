import { NextRequest, NextResponse } from 'next/server';
import { verifyStaffToken, StaffSession } from '@/lib/auth';

export async function requireStaffSession(
  req: NextRequest,
  requiredRole?: 'ADMIN'
): Promise<{ session: StaffSession } | { errorResponse: NextResponse }> {
  const token = req.cookies.get('klinrug_session')?.value;
  const session = token ? await verifyStaffToken(token) : null;

  if (!session) {
    return {
      errorResponse: NextResponse.json(
        { error: 'Unauthorized: Staff login required' },
        { status: 401 }
      ),
    };
  }

  if (requiredRole && session.role !== requiredRole) {
    return {
      errorResponse: NextResponse.json(
        { error: 'Forbidden: Admin access required' },
        { status: 403 }
      ),
    };
  }

  return { session };
}
