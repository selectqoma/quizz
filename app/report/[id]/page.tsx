import { getRedis } from '@/lib/redis';
import { notFound } from 'next/navigation';
import SynthesizingReport from '@/components/SynthesizingReport';
import FullReport from '@/components/FullReport';

interface PageProps {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ session_id?: string }>;
}

export const metadata = {
  title: 'Your Report — Orientation',
};

export default async function ReportPage({ params, searchParams }: PageProps) {
  const { id } = await params;
  const { session_id } = await searchParams;

  // Load report from Redis
  const reportRaw = await getRedis().get(`report:${id}`);
  if (!reportRaw) {
    notFound();
  }

  const report = typeof reportRaw === 'string' ? JSON.parse(reportRaw) : reportRaw as Record<string, unknown>;

  // If synthesis is done, load and render it
  if (report.status === 'done') {
    const synthesisRaw = await getRedis().get(`report:${id}:synthesis`);
    if (synthesisRaw) {
      const synthesis = typeof synthesisRaw === 'string' ? JSON.parse(synthesisRaw) : synthesisRaw as Record<string, unknown>;
      return <FullReport synthesis={synthesis} />;
    }
  }

  // Need session_id to synthesize
  if (!session_id) {
    return (
      <div
        className="min-h-screen flex flex-col items-center justify-center px-6 text-center"
        style={{ backgroundColor: 'var(--paper)' }}
      >
        <h2
          className="text-3xl font-light mb-3"
          style={{ fontFamily: 'var(--font-fraunces), Georgia, serif', color: 'var(--ink)' }}
        >
          Payment required
        </h2>
        <p className="text-sm mb-6" style={{ color: 'var(--muted)' }}>
          This report requires a completed payment to access.
        </p>
        <a
          href="/preview"
          className="text-sm underline"
          style={{ color: 'var(--accent)' }}
        >
          Return to preview
        </a>
      </div>
    );
  }

  // Render client component that handles synthesis
  return <SynthesizingReport reportId={id} sessionId={session_id} />;
}
