import { NextRequest, NextResponse } from 'next/server';
import Stripe from 'stripe';
import { getRedis } from '@/lib/redis';
import { score } from '@/lib/scoring';
import { matchArchetypes } from '@/lib/archetypes';
import { buildProfilePayload, generateProse, generatePlan } from '@/lib/prompts';

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  try {
    // Load report from Redis
    const reportRaw = await getRedis().get(`report:${id}`);
    if (!reportRaw) {
      return NextResponse.json({ error: 'Report not found' }, { status: 404 });
    }

    const report = typeof reportRaw === 'string' ? JSON.parse(reportRaw) : reportRaw as Record<string, unknown>;

    // Check if already synthesized
    if (report.status === 'done') {
      const synthesis = await getRedis().get(`report:${id}:synthesis`);
      return NextResponse.json({ status: 'done', synthesis });
    }

    // Verify payment: check if already marked paid by webhook, or verify session_id from client
    if (report.status !== 'paid') {
      const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);
      const { session_id } = await req.json();
      if (!session_id) {
        return NextResponse.json({ error: 'Payment not verified' }, { status: 402 });
      }

      try {
        const session = await stripe.checkout.sessions.retrieve(session_id);
        if (session.payment_status !== 'paid') {
          return NextResponse.json({ error: 'Payment not completed' }, { status: 402 });
        }
        if (session.metadata?.reportId !== id) {
          return NextResponse.json({ error: 'Session mismatch' }, { status: 403 });
        }
      } catch {
        return NextResponse.json({ error: 'Could not verify payment' }, { status: 402 });
      }
    }

    // Mark as synthesizing to prevent duplicate runs
    await getRedis().set(`report:${id}`, JSON.stringify({
      ...report,
      status: 'synthesizing',
    }), { ex: 60 * 60 * 24 * 30 });

    // Run synthesis
    const answers = report.answers as Record<string, unknown>;
    const scores = score(answers);
    const archetypes = matchArchetypes(scores);
    const payload = buildProfilePayload(answers, scores, archetypes);

    // Sequential AI calls
    const prose = await generateProse(payload);
    const plan = await generatePlan(payload);

    const synthesis = {
      prose,
      plan,
      scores,
      archetypes: archetypes.slice(0, 3),
      payload,
      generatedAt: Date.now(),
    };

    // Store synthesis
    await getRedis().set(`report:${id}:synthesis`, JSON.stringify(synthesis), { ex: 60 * 60 * 24 * 30 });

    // Update report status
    await getRedis().set(`report:${id}`, JSON.stringify({
      ...report,
      status: 'done',
    }), { ex: 60 * 60 * 24 * 30 });

    return NextResponse.json({ status: 'done', synthesis });
  } catch (err) {
    console.error('Synthesis error:', err);
    // Reset status on failure
    try {
      const reportRaw = await getRedis().get(`report:${id}`);
      if (reportRaw) {
        const report = typeof reportRaw === 'string' ? JSON.parse(reportRaw) : reportRaw as Record<string, unknown>;
        if (report.status === 'synthesizing') {
          await getRedis().set(`report:${id}`, JSON.stringify({ ...report, status: 'paid' }), { ex: 60 * 60 * 24 * 30 });
        }
      }
    } catch {
      // ignore cleanup error
    }
    return NextResponse.json({ error: 'Synthesis failed' }, { status: 500 });
  }
}
