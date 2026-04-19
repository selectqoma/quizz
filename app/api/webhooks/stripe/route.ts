import { NextRequest, NextResponse } from 'next/server';
import Stripe from 'stripe';
import { getRedis } from '@/lib/redis';

export async function POST(req: NextRequest) {
  const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);
  const body = await req.text();
  const sig = req.headers.get('stripe-signature');

  if (!sig || !process.env.STRIPE_WEBHOOK_SECRET) {
    return NextResponse.json({ error: 'Missing signature' }, { status: 400 });
  }

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(body, sig, process.env.STRIPE_WEBHOOK_SECRET);
  } catch (err) {
    console.error('Webhook signature verification failed:', err);
    return NextResponse.json({ error: 'Invalid signature' }, { status: 400 });
  }

  if (event.type === 'checkout.session.completed') {
    const session = event.data.object as Stripe.Checkout.Session;
    const reportId = session.metadata?.reportId;

    if (reportId && session.payment_status === 'paid') {
      try {
        const reportRaw = await getRedis().get(`report:${reportId}`);
        if (reportRaw) {
          const report = typeof reportRaw === 'string' ? JSON.parse(reportRaw) : reportRaw as Record<string, unknown>;
          await getRedis().set(`report:${reportId}`, JSON.stringify({
            ...report,
            status: 'paid',
            stripeSessionId: session.id,
            paidAt: Date.now(),
          }), { ex: 60 * 60 * 24 * 30 });
        }
      } catch (err) {
        console.error('Failed to update report status:', err);
      }
    }
  }

  return NextResponse.json({ received: true });
}
