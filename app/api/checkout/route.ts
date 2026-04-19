import { NextRequest, NextResponse } from 'next/server';
import Stripe from 'stripe';
import { getRedis } from '@/lib/redis';
import { randomUUID } from 'crypto';

export async function POST(req: NextRequest) {
  const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);
  try {
    const { answers } = await req.json();

    if (!answers || typeof answers !== 'object') {
      return NextResponse.json({ error: 'Invalid answers' }, { status: 400 });
    }

    const reportId = randomUUID();

    // Store answers in Redis before checkout (pending status)
    await getRedis().set(`report:${reportId}`, JSON.stringify({
      id: reportId,
      answers,
      status: 'pending',
      createdAt: Date.now(),
    }), { ex: 60 * 60 * 24 * 30 }); // 30 days TTL

    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items: [
        {
          price_data: {
            currency: 'usd',
            product_data: {
              name: 'Orientation — Full Synthesis',
              description: 'Your personalized career and personality orientation report.',
            },
            unit_amount: 2900, // $29.00
          },
          quantity: 1,
        },
      ],
      mode: 'payment',
      success_url: `${process.env.NEXT_PUBLIC_BASE_URL}/report/${reportId}?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${process.env.NEXT_PUBLIC_BASE_URL}/preview`,
      metadata: {
        reportId,
      },
    });

    return NextResponse.json({ url: session.url });
  } catch (err) {
    console.error('Checkout error:', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
