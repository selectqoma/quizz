'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { score, computeCompass, topN, DRIVE_LABELS, TALENT_LABELS, VALUE_LABELS, PROBLEM_LABELS } from '@/lib/scoring';
import { matchArchetypes } from '@/lib/archetypes';

const STORAGE_KEY = 'orientation-answers-v1';

export default function PreviewShell() {
  const router = useRouter();
  const [answers, setAnswers] = useState<Record<string, unknown> | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        setAnswers(JSON.parse(stored));
      } else {
        router.push('/quiz');
      }
    } catch {
      router.push('/quiz');
    }
  }, [router]);

  if (!answers) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: 'var(--paper)' }}>
        <div className="w-6 h-6 border-2 rounded-full animate-spin" style={{ borderColor: 'var(--border)', borderTopColor: 'var(--accent)' }} />
      </div>
    );
  }

  const scores = score(answers as Record<string, unknown>);
  const archetypes = matchArchetypes(scores);
  const compass = computeCompass(scores, answers as Record<string, unknown>);
  const primary = archetypes[0];
  const secondary = archetypes[1];

  const topDrives = topN(scores.drives, 5);
  const topTalents = topN(scores.talents, 4);
  const topValues = topN(scores.values, 4).filter(([, v]) => v > 0);
  const topProblems = topN(scores.problems, 3).filter(([, v]) => v > 0);

  const handleUnlock = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ answers }),
      });
      if (!res.ok) throw new Error('Checkout failed');
      const { url } = await res.json();
      window.location.href = url;
    } catch {
      setError('Something went wrong. Please try again.');
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen" style={{ backgroundColor: 'var(--paper)' }}>
      {/* Header */}
      <header className="border-b px-6 py-4" style={{ borderColor: 'var(--border)' }}>
        <div className="max-w-3xl mx-auto flex items-center justify-between">
          <span
            className="text-xl font-light"
            style={{ fontFamily: 'var(--font-fraunces), Georgia, serif', color: 'var(--ink)' }}
          >
            Orientation
          </span>
          <span className="text-xs px-3 py-1 border" style={{ borderColor: 'var(--border)', color: 'var(--muted)', borderRadius: '2px' }}>
            Free preview
          </span>
        </div>
      </header>

      <div className="max-w-3xl mx-auto px-6 py-12 space-y-12">
        {/* Name greeting */}
        {typeof answers._name === 'string' && answers._name && (
          <p className="text-sm" style={{ color: 'var(--muted)' }}>
            For {answers._name}
          </p>
        )}

        {/* Primary Archetype */}
        <section>
          <p className="text-xs tracking-widest uppercase mb-3" style={{ color: 'var(--muted)' }}>Your primary archetype</p>
          <div className="p-8 border" style={{ backgroundColor: 'var(--card-bg)', borderColor: 'var(--border)', borderRadius: '2px' }}>
            <h1
              className="text-4xl md:text-5xl font-light mb-2"
              style={{ fontFamily: 'var(--font-fraunces), Georgia, serif', color: 'var(--ink)' }}
            >
              {primary.name}
            </h1>
            <p className="text-lg mb-4" style={{ color: 'var(--accent)', fontFamily: 'var(--font-fraunces), Georgia, serif' }}>
              {primary.tag}
            </p>
            <p className="text-sm leading-relaxed" style={{ color: 'var(--muted)' }}>
              {primary.blurb}
            </p>
          </div>

          {secondary && (
            <div className="mt-3 px-6 py-4 border" style={{ backgroundColor: 'var(--paper)', borderColor: 'var(--border)', borderRadius: '2px' }}>
              <p className="text-xs uppercase tracking-wide mb-1" style={{ color: 'var(--muted)' }}>Secondary archetype</p>
              <p className="text-base font-medium" style={{ color: 'var(--ink)', fontFamily: 'var(--font-fraunces), Georgia, serif' }}>
                {secondary.name} — <span style={{ color: 'var(--muted)', fontWeight: 400 }}>{secondary.tag}</span>
              </p>
            </div>
          )}
        </section>

        {/* Compass */}
        <section>
          <p className="text-xs tracking-widest uppercase mb-3" style={{ color: 'var(--muted)' }}>Your compass</p>
          <div className="p-6 border" style={{ backgroundColor: 'var(--card-bg)', borderColor: 'var(--border)', borderRadius: '2px' }}>
            <CompassWidget x={compass.x} y={compass.y} />
          </div>
        </section>

        {/* Score bars */}
        <section>
          <p className="text-xs tracking-widest uppercase mb-4" style={{ color: 'var(--muted)' }}>Top drives</p>
          <div className="flex flex-col gap-3">
            {topDrives.map(([key, val]) => (
              <ScoreBar key={key} label={DRIVE_LABELS[key] || key} value={val} maxVal={8} />
            ))}
          </div>
        </section>

        <section>
          <p className="text-xs tracking-widest uppercase mb-4" style={{ color: 'var(--muted)' }}>Natural talents</p>
          <div className="flex flex-col gap-3">
            {topTalents.map(([key, val]) => (
              <ScoreBar key={key} label={TALENT_LABELS[key] || key} value={val} maxVal={6} />
            ))}
          </div>
        </section>

        {topValues.length > 0 && (
          <section>
            <p className="text-xs tracking-widest uppercase mb-4" style={{ color: 'var(--muted)' }}>Core values</p>
            <div className="flex flex-wrap gap-2">
              {topValues.map(([key]) => (
                <span
                  key={key}
                  className="px-3 py-1.5 text-sm border"
                  style={{ backgroundColor: 'var(--card-bg)', borderColor: 'var(--border)', color: 'var(--ink)', borderRadius: '2px' }}
                >
                  {VALUE_LABELS[key] || key}
                </span>
              ))}
            </div>
          </section>
        )}

        {topProblems.length > 0 && (
          <section>
            <p className="text-xs tracking-widest uppercase mb-4" style={{ color: 'var(--muted)' }}>Problem domains</p>
            <div className="flex flex-wrap gap-2">
              {topProblems.map(([key]) => (
                <span
                  key={key}
                  className="px-3 py-1.5 text-sm border"
                  style={{ backgroundColor: 'var(--card-bg)', borderColor: 'var(--border)', color: 'var(--ink)', borderRadius: '2px' }}
                >
                  {PROBLEM_LABELS[key] || key}
                </span>
              ))}
            </div>
          </section>
        )}

        {/* Locked teaser section */}
        <section className="relative">
          <div className="locked-content space-y-4 pointer-events-none select-none">
            <div className="p-6 border" style={{ backgroundColor: 'var(--card-bg)', borderColor: 'var(--border)', borderRadius: '2px' }}>
              <p className="text-xs uppercase tracking-wide mb-3" style={{ color: 'var(--muted)' }}>Portrait narrative</p>
              <p className="text-sm leading-relaxed" style={{ color: 'var(--ink)', fontFamily: 'var(--font-fraunces), Georgia, serif' }}>
                There is something specific about how you move through the world — not just the archetype, but the particular combination of your drives, your effortless gifts, and the way you&rsquo;ve described what you circle around without yet daring. The synthesis begins here: with what you said when no one was grading you.
              </p>
              <p className="mt-3 text-sm leading-relaxed" style={{ color: 'var(--ink)', fontFamily: 'var(--font-fraunces), Georgia, serif' }}>
                The second thing worth naming is the tension at the center of your profile. You hold two forces that most people separate — and the question the synthesis poses is whether you&rsquo;ve found the work that lets them coexist, or whether you&rsquo;re still trading one for the other.
              </p>
            </div>
            <div className="p-6 border" style={{ backgroundColor: 'var(--card-bg)', borderColor: 'var(--border)', borderRadius: '2px' }}>
              <p className="text-xs uppercase tracking-wide mb-3" style={{ color: 'var(--muted)' }}>Concrete plan</p>
              <div className="space-y-2">
                {['Field that fits your profile', 'Field that fits your profile', 'Experiment — 30 days', 'Experiment — 60 days'].map((item, i) => (
                  <div key={i} className="h-8 rounded" style={{ backgroundColor: 'var(--border)' }} />
                ))}
              </div>
            </div>
          </div>

          {/* Paywall overlay */}
          <div className="absolute inset-0 flex flex-col items-center justify-center" style={{ background: 'linear-gradient(to bottom, transparent 0%, var(--paper) 40%)' }}>
            <div
              className="mt-32 text-center px-8 py-10 border max-w-sm w-full"
              style={{ backgroundColor: 'var(--card-bg)', borderColor: 'var(--border)', borderRadius: '2px' }}
            >
              <p
                className="text-xl font-light mb-2"
                style={{ fontFamily: 'var(--font-fraunces), Georgia, serif', color: 'var(--ink)' }}
              >
                The full synthesis awaits.
              </p>
              <p className="text-sm mb-6 leading-relaxed" style={{ color: 'var(--muted)' }}>
                Portrait narrative, honest tensions, shadow modes, four fields, four experiments, what to say no to, and three books — all specific to you.
              </p>

              {error && (
                <p className="text-sm mb-4 text-red-600">{error}</p>
              )}

              <button
                onClick={handleUnlock}
                disabled={loading}
                className="w-full py-4 text-sm font-medium tracking-wide transition-all hover:opacity-90 active:scale-95 disabled:opacity-60"
                style={{ backgroundColor: 'var(--accent)', color: '#fff', borderRadius: '2px' }}
              >
                {loading ? 'Redirecting to payment...' : 'Unlock Full Synthesis — $29'}
              </button>

              <p className="mt-3 text-xs" style={{ color: 'var(--muted)' }}>
                Secure payment via Stripe &mdash; one-time
              </p>
            </div>
          </div>
        </section>

        <div className="h-24" /> {/* Bottom spacer */}
      </div>
    </div>
  );
}

function ScoreBar({ label, value, maxVal }: { label: string; value: number; maxVal: number }) {
  const pct = Math.max(0, Math.min(100, ((value + maxVal) / (maxVal * 2)) * 100));
  return (
    <div className="flex items-center gap-3">
      <span className="text-sm w-40 shrink-0" style={{ color: 'var(--ink)' }}>{label}</span>
      <div className="flex-1 h-2 rounded-full overflow-hidden" style={{ backgroundColor: 'var(--border)' }}>
        <div
          className="bar-fill h-full rounded-full"
          style={{ width: `${pct}%`, backgroundColor: 'var(--accent)' }}
        />
      </div>
      <span className="text-xs w-8 text-right" style={{ color: 'var(--muted)' }}>
        {value > 0 ? `+${value.toFixed(1)}` : value.toFixed(1)}
      </span>
    </div>
  );
}

function CompassWidget({ x, y }: { x: number; y: number }) {
  // x: -1 = analytical/solo, +1 = relational/people
  // y: -1 = preserving/tending, +1 = pioneering/creating
  const cx = 50 + x * 42; // percentage
  const cy = 50 - y * 42; // percentage, inverted (higher y = higher on screen)

  return (
    <div className="relative w-full" style={{ paddingBottom: 'min(100%, 320px)', maxWidth: '320px', margin: '0 auto' }}>
      <div className="absolute inset-0">
        {/* Grid */}
        <svg width="100%" height="100%" viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
          {/* Background */}
          <rect width="100" height="100" fill="var(--paper)" />

          {/* Quadrant backgrounds */}
          <rect x="0" y="0" width="50" height="50" fill="var(--card-bg)" opacity="0.5" />
          <rect x="50" y="50" width="50" height="50" fill="var(--card-bg)" opacity="0.5" />

          {/* Grid lines */}
          <line x1="50" y1="0" x2="50" y2="100" stroke="var(--border)" strokeWidth="0.5" />
          <line x1="0" y1="50" x2="100" y2="50" stroke="var(--border)" strokeWidth="0.5" />

          {/* Axis labels */}
          <text x="2" y="49" fontSize="4" fill="var(--muted)" dominantBaseline="middle">Analytical</text>
          <text x="98" y="49" fontSize="4" fill="var(--muted)" dominantBaseline="middle" textAnchor="end">Relational</text>
          <text x="50" y="4" fontSize="4" fill="var(--muted)" textAnchor="middle">Pioneering</text>
          <text x="50" y="98" fontSize="4" fill="var(--muted)" textAnchor="middle">Preserving</text>

          {/* Dot */}
          <circle
            cx={cx}
            cy={cy}
            r="4"
            fill="var(--accent)"
            className="compass-dot"
          />
          <circle
            cx={cx}
            cy={cy}
            r="7"
            fill="none"
            stroke="var(--accent)"
            strokeWidth="0.8"
            opacity="0.4"
          />
        </svg>
      </div>
    </div>
  );
}
