import { NextResponse } from 'next/server';
import { desc, eq } from 'drizzle-orm';
import { db } from '@/db';
import { orders, staffUsers, activityLogs, appSettings } from '@/db/schema';
import { sendKlinRugSms } from '@/lib/sms';

export async function GET() {
  try {
    const [allOrders, allStaff, allLogs, rateRow] = await Promise.all([
      db.select().from(orders).orderBy(desc(orders.createdAt)),
      db.select().from(staffUsers),
      db.select().from(activityLogs).orderBy(desc(activityLogs.createdAt)),
      db
        .select()
        .from(appSettings)
        .where(eq(appSettings.key, 'current_rate_per_kg'))
        .limit(1),
    ]);

    const riders = allStaff
      .filter((u) => u.role === 'OPERATOR')
      .map((r) => ({
        id: r.id,
        name: r.name,
        phone: r.phone,
        zone: r.zone,
        activeJobs: allOrders.filter(
          (o) =>
            o.assignedRiderId === r.id &&
            o.status !== 'delivered' &&
            o.status !== 'cancelled'
        ).length,
        status: r.status as 'Available' | 'On Route',
      }));

    const currentRate = rateRow[0] ? parseInt(rateRow[0].value, 10) : 250;

    const formattedOrders = allOrders.map((o) => ({
      ...o,
      createdAt: new Date(o.createdAt).toLocaleTimeString('en-KE', {
        hour: '2-digit',
        minute: '2-digit',
      }),
    }));

    const formattedLogs = allLogs.map((l) => ({
      ...l,
      timestamp: new Date(l.createdAt).toLocaleTimeString('en-KE', {
        hour: '2-digit',
        minute: '2-digit',
      }),
    }));

    return NextResponse.json({
      orders: formattedOrders,
      riders,
      logs: formattedLogs,
      currentRate,
    });
  } catch (error) {
    console.error('GET /api/orders error:', error);
    return NextResponse.json(
      { error: String(error) },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const {
      clientName,
      clientPhone,
      location,
      landmark,
      carpetCount,
      pickupWindow,
      assignedRiderId,
      latitude,
      longitude,
    } = body;

    if (!clientName || !clientPhone || !location) {
      return NextResponse.json(
        { error: 'Client name, phone, and location are required' },
        { status: 400 }
      );
    }

    const [rateRow] = await db
      .select()
      .from(appSettings)
      .where(eq(appSettings.key, 'current_rate_per_kg'))
      .limit(1);
    const ratePerKg = rateRow ? parseInt(rateRow.value, 10) : 250;

    const existingOrders = await db.select({ id: orders.id }).from(orders);
    const maxNum = existingOrders.reduce((max, row) => {
      const num = parseInt(row.id.replace(/\D/g, ''), 10);
      return !isNaN(num) && num > max ? num : max;
    }, 1041);
    const newId = `KR-${maxNum + 1}`;

    const [created] = await db
      .insert(orders)
      .values({
        id: newId,
        clientName,
        clientPhone,
        location,
        latitude: latitude ?? null,
        longitude: longitude ?? null,
        landmark: landmark || 'Doorstep pickup',
        carpetCount: Number(carpetCount) || 1,
        pickupWindow: pickupWindow || 'Today, Within 2 Hours',
        status: 'awaiting_weigh_in',
        ratePerKg,
        assignedRiderId: assignedRiderId || null,
      })
      .returning();

    const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';

    await sendKlinRugSms({
      orderId: created.id,
      phone: created.clientPhone,
      message: `KlinRug: Pickup #${created.id} booked (${created.carpetCount} carpet(s)) @ KES ${created.ratePerKg}/kg. Rider on the way!`,
    });

    return NextResponse.json({
      order: {
        ...created,
        createdAt: new Date(created.createdAt).toLocaleTimeString('en-KE', {
          hour: '2-digit',
          minute: '2-digit',
        }),
      },
    });
  } catch (error) {
    console.error('POST /api/orders error:', error);
    return NextResponse.json(
      { error: String(error) },
      { status: 500 }
    );
  }
}
