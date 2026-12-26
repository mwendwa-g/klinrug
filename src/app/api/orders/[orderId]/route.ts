import { NextResponse } from 'next/server';
import { eq } from 'drizzle-orm';
import { db } from '@/db';
import { orders, activityLogs } from '@/db/schema';
import { sendKlinRugSms } from '@/lib/sms';

export async function PATCH(
  req: Request,
  context: { params: Promise<{ orderId: string }> }
) {
  try {
    const { orderId } = await context.params;
    const cleanId = decodeURIComponent(orderId).toUpperCase();
    const body = await req.json();

    const [existing] = await db
      .select()
      .from(orders)
      .where(eq(orders.id, cleanId))
      .limit(1);

    if (!existing) {
      return NextResponse.json({ error: 'Order not found' }, { status: 404 });
    }

    const logId = () =>
      `LOG-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`;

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
        message: `KlinRug: Order #${cleanId} weighed at ${weightKg} kg @ KES ${existing.ratePerKg}/kg. Total: KES ${totalAmount.toLocaleString()}. Deep wash started.`,
      });

      return NextResponse.json({ order: updated });
    }

    if (body.action === 'mark_cleaned') {
      const [updated] = await db
        .update(orders)
        .set({ status: 'payment_due' })
        .where(eq(orders.id, cleanId))
        .returning();

      const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
      await sendKlinRugSms({
        orderId: cleanId,
        phone: existing.clientPhone,
        message: `KlinRug: Carpets for #${cleanId} are clean & dry! Pay KES ${(existing.totalAmount || 0).toLocaleString()} via M-Pesa to unlock free drop-off: ${appUrl}/track/${cleanId}`,
      });

      return NextResponse.json({ order: updated });
    }

    if (body.action === 'dispatch') {
      const [updated] = await db
        .update(orders)
        .set({ status: 'delivered' })
        .where(eq(orders.id, cleanId))
        .returning();

      await sendKlinRugSms({
        orderId: cleanId,
        phone: existing.clientPhone,
        message: `KlinRug: Your freshly cleaned carpets (#${cleanId}) are out for FREE doorstep delivery!`,
      });

      return NextResponse.json({ order: updated });
    }

    if (body.action === 'assign_rider') {
      const [updated] = await db
        .update(orders)
        .set({ assignedRiderId: body.riderId })
        .where(eq(orders.id, cleanId))
        .returning();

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
        message: `KlinRug: Order #${cleanId} has been cancelled (${body.cancelledBy || 'Admin'}). No charges applied.`,
      });

    if (body.action === 'resend_pay_sms') {
      const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
      await sendKlinRugSms({
        orderId: cleanId,
        phone: existing.clientPhone,
        message: `KlinRug Reminder: Order #${cleanId} (KES ${(
          existing.totalAmount || 0
        ).toLocaleString()}) is ready for delivery. Pay via M-Pesa: ${appUrl}/track/${cleanId}`,
      });
      return NextResponse.json({ order: existing });
    }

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
