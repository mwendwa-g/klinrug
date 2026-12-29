import { NextResponse } from 'next/server';
import { eq } from 'drizzle-orm';
import { db } from '@/db';
import { orders, activityLogs, staffUsers } from '@/db/schema';
import { sendKlinRugSms } from '@/lib/sms';

export async function POST(req: Request) {
  try {
    const payload = await req.json();
    const stkCallback = payload?.Body?.stkCallback;

    if (!stkCallback) {
      return NextResponse.json({ ResultCode: 0, ResultDesc: 'Accepted' });
    }

    const checkoutRequestId = stkCallback.CheckoutRequestID;
    const resultCode = stkCallback.ResultCode;

    const [order] = await db
      .select()
      .from(orders)
      .where(eq(orders.checkoutRequestId, checkoutRequestId))
      .limit(1);

    if (order && resultCode === 0) {
      const items: Array<{ Name: string; Value?: string | number }> =
        stkCallback.CallbackMetadata?.Item || [];
      const receiptItem = items.find((i) => i.Name === 'MpesaReceiptNumber');
      const mpesaReceipt = String(receiptItem?.Value || `MP${Date.now()}`);

      await db
        .update(orders)
        .set({
          status: 'paid_ready',
          mpesaReceipt,
        })
        .where(eq(orders.id, order.id));

      await db.insert(activityLogs).values({
        id: `LOG-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
        type: 'MPESA',
        orderId: order.id,
        phone: order.clientPhone,
        summary: `M-Pesa Express Confirmed (Ref: ${mpesaReceipt})`,
        amount: order.totalAmount || 0,
        status: 'Confirmed',
      });

      // Notify Client of M-Pesa confirmation
      await sendKlinRugSms({
        orderId: order.id,
        phone: order.clientPhone,
        message: `KlinRug #${order.id}: KES ${(order.totalAmount || 0).toLocaleString()} paid (Ref: ${mpesaReceipt}). Dispatching your carpets shortly!`,
      });

      // Notify Admin / Dispatch that order is paid and ready for drop-off rider assignment
      const [adminUser] = await db
        .select()
        .from(staffUsers)
        .where(eq(staffUsers.role, 'ADMIN'))
        .limit(1);

      if (adminUser) {
        await sendKlinRugSms({
          orderId: order.id,
          phone: adminUser.phone,
          message: `KlinRug Dispatch: #${order.id} (${order.clientName}) PAID KES ${(order.totalAmount || 0).toLocaleString()}. Assign drop-off rider on Admin.`,
        });
      }
    }

    return NextResponse.json({ ResultCode: 0, ResultDesc: 'Success' });
  } catch (error) {
    console.error('Daraja callback error:', error);
    return NextResponse.json({ ResultCode: 0, ResultDesc: 'Accepted' });
  }
}
