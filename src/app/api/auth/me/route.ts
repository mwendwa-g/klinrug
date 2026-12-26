import { NextRequest, NextResponse } from 'next/server';
import { verifyStaffToken } from '@/lib/auth';

export async function GET(req: NextRequest) {
  const token = req.cookies.get('klinrug_session')?.value;
  if (!token) {
    return NextResponse.json({ user: null });
  }
  const user = await verifyStaffToken(token);
  return NextResponse.json({ user });
}
