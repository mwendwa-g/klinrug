import AfricasTalking from 'africastalking';
import { db } from '@/db';
import { activityLogs } from '@/db/schema';

export async function sendKlinRugSms({
  orderId,
  phone,
  message,
}: {
  orderId: string;
  phone: string;
  message: string;
}) {
  const apiKey = process.env.AT_API_KEY?.trim();
  const username = (process.env.AT_USERNAME || 'sandbox').trim();
  const cleanPhone = phone.replace(/\s+/g, '');

  if (!apiKey) {
    console.warn('AT_API_KEY missing in .env.local');
    return null;
  }

  let isSuccess = false;
  let responsePayload: unknown = null;

  try {
    const at = AfricasTalking({ apiKey, username });
    const result = await at.SMS.send({
      to: [cleanPhone],
      message,
    });

    responsePayload = result;
    const recipient = result?.SMSMessageData?.Recipients?.[0];
    isSuccess = recipient?.status === 'Success';
    console.log('Africa’s Talking SMS response:', JSON.stringify(result));
  } catch (err) {
    console.error('Africa’s Talking SDK error:', err);
    responsePayload = { error: String(err) };
  }

  await db.insert(activityLogs).values({
    id: `LOG-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
    type: 'SMS',
    orderId,
    phone,
    summary: message,
    status: isSuccess ? 'Delivered' : 'Failed',
  });

  return responsePayload;
}
