import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { db } from '@/db';
import { staffUsers } from '@/db/schema';
import { requireStaffSession } from '@/lib/api-auth';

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

export async function POST(req: NextRequest) {
  const auth = await requireStaffSession(req, 'ADMIN');
  if ('errorResponse' in auth) return auth.errorResponse;

  try {
    const { name, phone, zone } = await req.json();
    if (!name || !phone || !zone) {
      return NextResponse.json(
        { error: 'Name, phone, and zone are required' },
        { status: 400 }
      );
    }

    const formattedPhone = normalizeKenyanPhone(phone);

    const existingStaff = await db.select({ id: staffUsers.id }).from(staffUsers);
    const riderCount = existingStaff.filter((s) => s.id.startsWith('R-')).length;
    const newId = `R-${String(riderCount + 1).padStart(2, '0')}`;
    const passwordHash = await bcrypt.hash('rider123', 10);

    const [created] = await db
      .insert(staffUsers)
      .values({
        id: newId,
        name: name.trim(),
        phone: formattedPhone,
        passwordHash,
        role: 'OPERATOR',
        zone: zone.trim(),
        status: 'Available',
      })
      .returning();

    return NextResponse.json({
      rider: {
        id: created.id,
        name: created.name,
        phone: created.phone,
        zone: created.zone,
        activeJobs: 0,
        status: created.status,
      },
    });
  } catch (error) {
    console.error('POST /api/riders error:', error);
    return NextResponse.json(
      { error: 'Failed to add rider (phone may already exist)' },
      { status: 500 }
    );
  }
}
