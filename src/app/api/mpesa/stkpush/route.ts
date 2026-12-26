import { NextResponse } from 'next/server';
import { eq } from 'drizzle-orm';
import { db } from '@/db';
import { orders } from '@/db/schema';

function formatMpesaPhone(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  if (digits.startsWith('254')) return digits;
  if (digits.startsWith('0')) return `254${digits.slice(1)}`;
  return `254${digits}`;
}

function getDarajaTimestamp(): string {
  const now = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  return (
    `${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}` +
    `${pad(now.getHours())}${pad(now.getMinutes())}${pad(now.getSeconds())}`
  );
}

export async function POST(req: Request) {
  try {
    const { orderId, phone } = await req.json();
    const cleanId = String(orderId).toUpperCase();

    const consumerKey = process.env.DARAJA_CONSUMER_KEY;
    const consumerSecret = process.env.DARAJA_CONSUMER_SECRET;
    const shortcode = process.env.DARAJA_SHORTCODE;
    const passkey = process.env.DARAJA_PASSKEY;
    const callbackUrl = process.env.DARAJA_CALLBACK_URL;

    if (!consumerKey || !consumerSecret || !shortcode || !passkey || !callbackUrl) {
      return NextResponse.json(
        { error: 'Daraja M-Pesa credentials are not configured on the server' },
        { status: 500 }
      );
    }

    const [order] = await db
      .select()
      .from(orders)
      .where(eq(orders.id, cleanId))
      .limit(1);

    if (!order) {
      return NextResponse.json({ error: 'Order not found' }, { status: 404 });
    }

    const amount = order.totalAmount;
    if (!amount || amount <= 0) {
      return NextResponse.json(
        { error: 'Order has not been weighed yet' },
        { status: 400 }
      );
    }

        const darajaHost =
      process.env.DARAJA_ENV === 'production'
        ? 'api.safaricom.co.ke'
        : 'sandbox.safaricom.co.ke';
      const darajaBaseUrl = `https://${darajaHost}`;

    // 1. Get OAuth Token
    const auth = Buffer.from(`${consumerKey}:${consumerSecret}`).toString('base64');
    const tokenRes = await fetch(
      `${darajaBaseUrl}/oauth/v1/generate?grant_type=client_credentials`,
      { headers: { Authorization: `Basic ${auth}` } }
    );
    const tokenData = await tokenRes.json();

    if (!tokenData.access_token) {
      return NextResponse.json(
        { error: 'Failed to authenticate with Safaricom Daraja' },
        { status: 502 }
      );
    }

    // 2. Initiate STK Push
    const timestamp = getDarajaTimestamp();
    const password = Buffer.from(`${shortcode}${passkey}${timestamp}`).toString('base64');
    const mpesaPhone = formatMpesaPhone(phone || order.clientPhone);

    const stkRes = await fetch(
      `${darajaBaseUrl}/mpesa/stkpush/v1/processrequest`,
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${tokenData.access_token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          BusinessShortCode: shortcode,
          Password: password,
          Timestamp: timestamp,
          TransactionType: 'CustomerPayBillOnline',
          Amount: amount,
          PartyA: mpesaPhone,
          PartyB: shortcode,
          PhoneNumber: mpesaPhone,
          CallBackURL: callbackUrl,
          AccountReference: cleanId,
          TransactionDesc: `KlinRug Order ${cleanId}`,
        }),
      }
    );

    const stkData = await stkRes.json();
    if (!stkData.CheckoutRequestID) {
      return NextResponse.json(
        { error: stkData.errorMessage || 'STK Push rejected by Safaricom' },
        { status: 400 }
      );
    }

    await db
      .update(orders)
      .set({
        clientPhone: phone || order.clientPhone,
        checkoutRequestId: stkData.CheckoutRequestID,
      })
      .where(eq(orders.id, cleanId));

    return NextResponse.json({
      checkoutRequestId: stkData.CheckoutRequestID,
      message: stkData.CustomerMessage || 'M-Pesa prompt sent. Enter your PIN on your phone.',
    });
  } catch (error) {
    console.error('POST /api/mpesa/stkpush error:', error);
    return NextResponse.json(
      { error: 'M-Pesa STK Push request failed' },
      { status: 500 }
    );
  }
}
