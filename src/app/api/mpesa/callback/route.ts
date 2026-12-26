import { NextResponse } from 'next/server';
import { eq } from 'drizzle-orm';
import { db } from '@/db';
import { orders, activityLogs } from '@/db/schema';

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
    }

    return NextResponse.json({ ResultCode: 0, ResultDesc: 'Success' });
  } catch (error) {
    console.error('Daraja callback error:', error);
    return NextResponse.json({ ResultCode: 0, ResultDesc: 'Accepted' });
  }
}
