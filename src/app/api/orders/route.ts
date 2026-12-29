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
      .map((r) => {
        const activeJobs = allOrders.filter(
          (o) =>
            o.assignedRiderId === r.id &&
            o.status !== 'delivered' &&
            o.status !== 'cancelled' &&
            o.status !== 'paid_ready'
        ).length;
        return {
          id: r.id,
          name: r.name,
          phone: r.phone,
          zone: r.zone,
          activeJobs,
          status: activeJobs > 0 ? ('On Route' as const) : ('Available' as const),
        };
      });

    const currentRate = rateRow[0] ? parseInt(rateRow[0].value, 10) : 250;

    const formattedOrders = allOrders.map((o) => ({
      ...o,
      createdAt: new Date(o.createdAt).toLocaleTimeString('en-KE', {
        timeZone: 'Africa/Nairobi',
        hour: '2-digit',
        minute: '2-digit',
      }),
    }));

    const formattedLogs = allLogs.map((l) => ({
      ...l,
      timestamp: new Date(l.createdAt).toLocaleTimeString('en-KE', {
        timeZone: 'Africa/Nairobi',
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

    // Generate unique random 4-digit Order ID (e.g., KR-4829)
    const existingIds = new Set(
      (await db.select({ id: orders.id }).from(orders)).map((r) => r.id)
    );
    let newId = '';
    do {
      const rand = Math.floor(1000 + Math.random() * 9000);
      newId = `KR-${rand}`;
    } while (existingIds.has(newId));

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

    const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://vercel.app';

    await sendKlinRugSms({
      orderId: created.id,
      phone: created.clientPhone,
      message: `KlinRug: Pickup #${created.id} booked (${created.carpetCount} rug(s)) @ KES ${created.ratePerKg}/kg. Track: ${appUrl}/track/${created.id}`,
    });

    if (created.assignedRiderId) {
      const [rider] = await db
        .select()
        .from(staffUsers)
        .where(eq(staffUsers.id, created.assignedRiderId))
        .limit(1);

      if (rider) {
        await sendKlinRugSms({
          orderId: created.id,
          phone: rider.phone,
          message: `KlinRug Pickup #${created.id}: ${created.carpetCount} rug(s), ${created.clientName} (${created.clientPhone}) at ${created.location.slice(0, 45)}.`,
        });
      }
    }

    return NextResponse.json({
      order: {
        ...created,
        createdAt: new Date(created.createdAt).toLocaleTimeString('en-KE', {
          hour: '2-digit',
          minute: '2-digit',
          timeZone: 'Africa/Nairobi'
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
