import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { db } from '@/db';
import { staffUsers } from '@/db/schema';

export async function POST(req: Request) {
  try {
    const { name, phone, zone } = await req.json();
    if (!name || !phone || !zone) {
      return NextResponse.json(
        { error: 'Name, phone, and zone are required' },
        { status: 400 }
      );
    }

    const existingStaff = await db.select({ id: staffUsers.id }).from(staffUsers);
    const riderCount = existingStaff.filter((s) => s.id.startsWith('R-')).length;
    const newId = `R-${String(riderCount + 1).padStart(2, '0')}`;
    const passwordHash = await bcrypt.hash('rider123', 10);

    const [created] = await db
      .insert(staffUsers)
      .values({
        id: newId,
        name: name.trim(),
        phone: phone.trim(),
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
