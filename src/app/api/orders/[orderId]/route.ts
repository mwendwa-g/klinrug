import { NextRequest, NextResponse } from 'next/server';
import { eq } from 'drizzle-orm';
import { db } from '@/db';
import { orders, staffUsers } from '@/db/schema';
import { sendKlinRugSms } from '@/lib/sms';
import { requireStaffSession } from '@/lib/api-auth';

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ orderId: string }> }
) {
  try {
    const { orderId } = await context.params;
    const cleanId = decodeURIComponent(orderId).toUpperCase();
    const body = await req.json();

    // Enforce staff auth for all non-client actions
    const isClientCancel =
      body.action === 'cancel' && body.cancelledBy === 'Client';

    if (!isClientCancel) {
      const adminOnlyActions = ['assign_rider', 'dispatch'];
      const requiredRole = adminOnlyActions.includes(body.action)
        ? 'ADMIN'
        : undefined;
      const auth = await requireStaffSession(req, requiredRole);
      if ('errorResponse' in auth) return auth.errorResponse;
    }

    const [existing] = await db
      .select()
      .from(orders)
      .where(eq(orders.id, cleanId))
      .limit(1);

    if (!existing) {
      return NextResponse.json({ error: 'Order not found' }, { status: 404 });
    }

    // Prevent clients from cancelling once carpets are already weighed/washed
    if (isClientCancel && existing.status !== 'awaiting_weigh_in') {
      return NextResponse.json(
        { error: 'Order can no longer be cancelled online after weigh-in' },
        { status: 400 }
      );
    }

    const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://vercel.app';

    if (body.action === 'weigh') {
      const weightKg = Number(body.weightKg);
      const totalAmount = Math.round(weightKg * existing.ratePerKg);

      const [updated] = await db
        .update(orders)
        .set({
          weightKg,
          totalAmount,
          estimatedDelivery: body.estimatedDelivery,
          status: 'weighed_washing',
        })
        .where(eq(orders.id, cleanId))
        .returning();

      await sendKlinRugSms({
        orderId: cleanId,
        phone: existing.clientPhone,
        message: `KlinRug #${cleanId}: Weighed ${weightKg}kg @ KES ${existing.ratePerKg}/kg. Total: KES ${totalAmount.toLocaleString()}. Wash started.`,
      });

      return NextResponse.json({ order: updated });
    }

    if (body.action === 'mark_cleaned') {
      const [updated] = await db
        .update(orders)
        .set({ status: 'payment_due' })
        .where(eq(orders.id, cleanId))
        .returning();

      await sendKlinRugSms({
        orderId: cleanId,
        phone: existing.clientPhone,
        message: `KlinRug #${cleanId}: Carpets clean! Pay KES ${(
          existing.totalAmount || 0
        ).toLocaleString()} via M-Pesa for free drop-off: ${appUrl}/track/${cleanId}`,
      });

      return NextResponse.json({ order: updated });
    }

    // Admin assigns a Drop-Off Rider -> moves to out_for_delivery & sends SMS to BOTH Rider & Client
    if (body.action === 'dispatch') {
      const dropOffRiderId = body.riderId || existing.assignedRiderId;

      const [updated] = await db
        .update(orders)
        .set({
          status: 'out_for_delivery',
          assignedRiderId: dropOffRiderId || null,
        })
        .where(eq(orders.id, cleanId))
        .returning();

      let riderName = 'our rider';
      if (dropOffRiderId) {
        const [rider] = await db
          .select()
          .from(staffUsers)
          .where(eq(staffUsers.id, dropOffRiderId))
          .limit(1);

        if (rider) {
          riderName = rider.name;
          await sendKlinRugSms({
            orderId: cleanId,
            phone: rider.phone,
            message: `KlinRug Drop-Off #${cleanId}: Deliver to ${existing.clientName} (${existing.clientPhone}) at ${existing.location.slice(0, 45)}.`,
          });
        }
      }

      await sendKlinRugSms({
        orderId: cleanId,
        phone: existing.clientPhone,
        message: `KlinRug #${cleanId}: Your clean carpets are out for FREE delivery with ${riderName}!`,
      });

      return NextResponse.json({ order: updated });
    }

    // Rider or Admin marks delivery completed
    if (body.action === 'mark_delivered') {
      const [updated] = await db
        .update(orders)
        .set({ status: 'delivered' })
        .where(eq(orders.id, cleanId))
        .returning();

      await sendKlinRugSms({
        orderId: cleanId,
        phone: existing.clientPhone,
        message: `KlinRug #${cleanId}: Delivered! Thank you for choosing KlinRug.`,
      });

      return NextResponse.json({ order: updated });
    }

        if (body.action === 'assign_rider') {
      const [updated] = await db
        .update(orders)
        .set({ assignedRiderId: body.riderId })
        .where(eq(orders.id, cleanId))
        .returning();

      if (body.riderId) {
        const [rider] = await db
          .select()
          .from(staffUsers)
          .where(eq(staffUsers.id, body.riderId))
          .limit(1);

        if (rider) {
          await sendKlinRugSms({
            orderId: cleanId,
            phone: rider.phone,
            message: `KlinRug Pickup #${cleanId}: ${existing.carpetCount} rug(s), ${existing.clientName} (${existing.clientPhone}) at ${existing.location.slice(0, 45)}.`,
          });
        }
      }

      return NextResponse.json({ order: updated });
    }

    if (body.action === 'cancel') {
      const [updated] = await db
        .update(orders)
        .set({ status: 'cancelled' })
        .where(eq(orders.id, cleanId))
        .returning();

      await sendKlinRugSms({
        orderId: cleanId,
        phone: existing.clientPhone,
        message: `KlinRug #${cleanId}: Cancelled by ${body.cancelledBy || 'Admin'}. No charges applied.`,
      });

      return NextResponse.json({ order: updated });
    }

    return NextResponse.json({ error: 'Unknown action' }, { status: 400 });
  } catch (error) {
    console.error('PATCH /api/orders/[orderId] error:', error);
    return NextResponse.json(
      { error: 'Failed to update order' },
      { status: 500 }
    );
  }
}
