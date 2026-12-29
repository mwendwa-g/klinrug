import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/db';
import { appSettings } from '@/db/schema';
import { requireStaffSession } from '@/lib/api-auth';

export async function POST(req: NextRequest) {
  const auth = await requireStaffSession(req, 'ADMIN');
  if ('errorResponse' in auth) return auth.errorResponse;

  try {
    const { rate } = await req.json();
    const numericRate = Number(rate);
    if (!numericRate || numericRate <= 0) {
      return NextResponse.json({ error: 'Invalid rate' }, { status: 400 });
    }

    await db
      .insert(appSettings)
      .values({ key: 'current_rate_per_kg', value: String(numericRate) })
      .onConflictDoUpdate({
        target: appSettings.key,
        set: { value: String(numericRate) },
      });

    return NextResponse.json({ currentRate: numericRate });
  } catch (error) {
    console.error('POST /api/settings/rate error:', error);
    return NextResponse.json(
      { error: 'Failed to update rate' },
      { status: 500 }
    );
  }
}
