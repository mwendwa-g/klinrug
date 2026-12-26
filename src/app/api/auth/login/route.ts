import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { eq } from 'drizzle-orm';
import { db } from '@/db';
import { staffUsers } from '@/db/schema';
import { signStaffToken } from '@/lib/auth';

function normalizeKenyanPhone(input: string): string {
  const digits = input.replace(/\D/g, '');
  let local = digits;
  if (local.startsWith('254')) local = local.slice(3);
  if (local.startsWith('0')) local = local.slice(1);
  if (local.length === 9) {
    return `+254 ${local.slice(0, 3)} ${local.slice(3, 6)} ${local.slice(6)}`;
  }
  return input.trim();
}

export async function POST(req: Request) {
  try {
    const { phone, password } = await req.json();
    if (!phone || !password) {
      return NextResponse.json(
        { error: 'Phone number and password are required' },
        { status: 400 }
      );
    }

    const formattedPhone = normalizeKenyanPhone(phone);
    const [user] = await db
      .select()
      .from(staffUsers)
      .where(eq(staffUsers.phone, formattedPhone))
      .limit(1);

    if (!user) {
      return NextResponse.json(
        { error: 'Invalid phone number or password' },
        { status: 401 }
      );
    }

    const passwordValid = await bcrypt.compare(password, user.passwordHash);
    if (!passwordValid) {
      return NextResponse.json(
        { error: 'Invalid phone number or password' },
        { status: 401 }
      );
    }

    const token = await signStaffToken({
      id: user.id,
      name: user.name,
      phone: user.phone,
      role: user.role as 'ADMIN' | 'OPERATOR',
    });

    const response = NextResponse.json({
      user: {
        id: user.id,
        name: user.name,
        phone: user.phone,
        role: user.role,
      },
      redirectTo: user.role === 'ADMIN' ? '/admin' : '/operator',
    });

    response.cookies.set('klinrug_session', token, {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      path: '/',
      maxAge: 60 * 60 * 24 * 7, // 7 days
    });

    return response;
  } catch (error) {
    console.error('Login error:', error);
    return NextResponse.json(
      { error: 'Authentication failed' },
      { status: 500 }
    );
  }
}
