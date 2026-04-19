'use client';

import { DRIVE_LABELS, TALENT_LABELS, VALUE_LABELS, PROBLEM_LABELS, topN } from '@/lib/scoring';
import { ScoredArchetype } from '@/lib/archetypes';

interface ProseSection {
  narrative: string;
  one_line: string;
  tensions: Array<{ title: string; body: string }>;
  shadow: Array<{ title: string; body: string }>;
}

interface PlanSection {
  fields: Array<{ title: string; body: string }>;
  experiments: Array<{ title: string; body: string; horizon: string }>;
  say_no: string[];
  reading: string[];
}

interface Props {
  synthesis: {
    prose?: ProseSection;
    plan?: PlanSection;
    scores?: {
      drives: Record<string, number>;
      talents: Record<string, number>;
      values: Record<string, number>;
      problems: Record<string, number>;
    };
    archetypes?: ScoredArchetype[];
    payload?: { name?: string; primary_archetype?: string; secondary_archetype?: string };
  };
}

export default function FullReport({ synthesis }: Props) {
  const { prose, plan, scores, archetypes, payload } = synthesis;
  const primary = archetypes?.[0];

  const topDrives = scores ? topN(scores.drives, 5) : [];
  const topTalents = scores ? topN(scores.talents, 5) : [];
  const topValues = scores ? topN(scores.values, 5).filter(([, v]) => v > 0) : [];
  const topProblems = scores ? topN(scores.problems, 4).filter(([, v]) => v > 0) : [];

  const handlePrint = () => window.print();

  return (
    <div className="min-h-screen" style={{ backgroundColor: 'var(--paper)' }}>
      {/* Header */}
      <header className="border-b px-6 py-4 no-print" style={{ borderColor: 'var(--border)' }}>
        <div className="max-w-3xl mx-auto flex items-center justify-between">
          <span
            className="text-xl font-light"
            style={{ fontFamily: 'var(--font-fraunces), Georgia, serif', color: 'var(--ink)' }}
          >
            Orientation
          </span>
          <button
            onClick={handlePrint}
            className="text-xs px-3 py-1.5 border transition-colors hover:opacity-70"
            style={{ borderColor: 'var(--border)', color: 'var(--muted)', borderRadius: '2px' }}
          >
            Print / Save PDF
          </button>
        </div>
      </header>

      <div className="max-w-3xl mx-auto px-6 py-12 space-y-16">

        {/* Title block */}
        <section className="print-avoid-break">
          {payload?.name && (
            <p className="text-sm mb-3" style={{ color: 'var(--muted)' }}>Prepared for {payload.name}</p>
          )}
          <h1
            className="text-5xl md:text-6xl font-light mb-3 leading-none"
            style={{ fontFamily: 'var(--font-fraunces), Georgia, serif', color: 'var(--ink)' }}
          >
            {primary?.name || 'Your Synthesis'}
          </h1>
          {primary && (
            <p className="text-xl" style={{ color: 'var(--accent)', fontFamily: 'var(--font-fraunces), Georgia, serif' }}>
              {primary.tag}
            </p>
          )}
          {prose?.one_line && (
            <blockquote
              className="mt-6 pl-4 border-l-2 text-lg font-light leading-relaxed"
              style={{ borderColor: 'var(--accent)', color: 'var(--ink)', fontFamily: 'var(--font-fraunces), Georgia, serif' }}
            >
              &ldquo;{prose.one_line}&rdquo;
            </blockquote>
          )}
        </section>

        <Divider />

        {/* Portrait narrative */}
        {prose?.narrative && (
          <section className="print-avoid-break">
            <SectionLabel>Portrait</SectionLabel>
            <div className="space-y-4">
              {prose.narrative.split('\n\n').map((para, i) => (
                <p
                  key={i}
                  className="text-base leading-[1.9] md:text-lg"
                  style={{ color: 'var(--ink)', fontFamily: 'var(--font-fraunces), Georgia, serif' }}
                >
                  {para}
                </p>
              ))}
            </div>
          </section>
        )}

        <Divider />

        {/* Archetype + compass row */}
        <section className="print-avoid-break">
          <SectionLabel>Your Profile</SectionLabel>
          <div className="grid md:grid-cols-2 gap-6">
            {/* Archetype card */}
            <div className="p-6 border space-y-3" style={{ backgroundColor: 'var(--card-bg)', borderColor: 'var(--border)', borderRadius: '2px' }}>
              <p className="text-xs uppercase tracking-wide" style={{ color: 'var(--muted)' }}>Primary archetype</p>
              <h3
                className="text-2xl font-light"
                style={{ fontFamily: 'var(--font-fraunces), Georgia, serif', color: 'var(--ink)' }}
              >
                {primary?.name}
              </h3>
              <p className="text-sm leading-relaxed" style={{ color: 'var(--muted)' }}>
                {primary?.blurb}
              </p>
              {payload?.secondary_archetype && (
                <p className="text-xs pt-2 border-t" style={{ borderColor: 'var(--border)', color: 'var(--muted)' }}>
                  Secondary: <span style={{ color: 'var(--ink)' }}>{payload.secondary_archetype}</span>
                </p>
              )}
            </div>

            {/* Score summary */}
            <div className="p-6 border space-y-4" style={{ backgroundColor: 'var(--card-bg)', borderColor: 'var(--border)', borderRadius: '2px' }}>
              <p className="text-xs uppercase tracking-wide" style={{ color: 'var(--muted)' }}>Top drives</p>
              <div className="space-y-2">
                {topDrives.map(([key, val]) => (
                  <MiniBar key={key} label={DRIVE_LABELS[key] || key} value={val} maxVal={8} />
                ))}
              </div>
            </div>
          </div>

          {/* Talents */}
          {topTalents.length > 0 && (
            <div className="mt-6 p-6 border" style={{ backgroundColor: 'var(--card-bg)', borderColor: 'var(--border)', borderRadius: '2px' }}>
              <p className="text-xs uppercase tracking-wide mb-4" style={{ color: 'var(--muted)' }}>Natural talents</p>
              <div className="grid md:grid-cols-2 gap-3">
                {topTalents.map(([key, val]) => (
                  <MiniBar key={key} label={TALENT_LABELS[key] || key} value={val} maxVal={6} />
                ))}
              </div>
            </div>
          )}

          {/* Values + Problems */}
          {(topValues.length > 0 || topProblems.length > 0) && (
            <div className="mt-4 grid md:grid-cols-2 gap-4">
              {topValues.length > 0 && (
                <div className="p-4 border" style={{ backgroundColor: 'var(--card-bg)', borderColor: 'var(--border)', borderRadius: '2px' }}>
                  <p className="text-xs uppercase tracking-wide mb-3" style={{ color: 'var(--muted)' }}>Core values</p>
                  <div className="flex flex-wrap gap-1.5">
                    {topValues.map(([key]) => (
                      <span key={key} className="px-2 py-1 text-xs border" style={{ borderColor: 'var(--border)', color: 'var(--ink)', borderRadius: '2px' }}>
                        {VALUE_LABELS[key] || key}
                      </span>
                    ))}
                  </div>
                </div>
              )}
              {topProblems.length > 0 && (
                <div className="p-4 border" style={{ backgroundColor: 'var(--card-bg)', borderColor: 'var(--border)', borderRadius: '2px' }}>
                  <p className="text-xs uppercase tracking-wide mb-3" style={{ color: 'var(--muted)' }}>Problem domains</p>
                  <div className="flex flex-wrap gap-1.5">
                    {topProblems.map(([key]) => (
                      <span key={key} className="px-2 py-1 text-xs border" style={{ borderColor: 'var(--border)', color: 'var(--ink)', borderRadius: '2px' }}>
                        {PROBLEM_LABELS[key] || key}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </section>

        <Divider />

        {/* Tensions */}
        {prose?.tensions && prose.tensions.length > 0 && (
          <section className="print-avoid-break">
            <SectionLabel>Honest Tensions</SectionLabel>
            <p className="text-sm mb-6" style={{ color: 'var(--muted)' }}>
              The real contradictions in your profile. These are not flaws — they are the specific texture of your situation.
            </p>
            <div className="grid md:grid-cols-2 gap-4">
              {prose.tensions.map((t, i) => (
                <div key={i} className="p-5 border" style={{ backgroundColor: 'var(--card-bg)', borderColor: 'var(--border)', borderRadius: '2px' }}>
                  <h4 className="text-sm font-medium mb-2" style={{ color: 'var(--accent)' }}>{t.title}</h4>
                  <p className="text-sm leading-relaxed" style={{ color: 'var(--ink)' }}>{t.body}</p>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Shadow */}
        {prose?.shadow && prose.shadow.length > 0 && (
          <section className="print-avoid-break">
            <SectionLabel>The Shadow</SectionLabel>
            <p className="text-sm mb-6" style={{ color: 'var(--muted)' }}>
              Specific failure modes for your combination. Not to make you afraid — to make you watchful.
            </p>
            <div className="grid md:grid-cols-2 gap-4">
              {prose.shadow.map((s, i) => (
                <div key={i} className="p-5 border" style={{ backgroundColor: 'var(--card-bg)', borderColor: 'var(--accent)', borderLeft: '3px solid var(--accent)', borderRadius: '2px' }}>
                  <h4 className="text-sm font-medium mb-2" style={{ color: 'var(--ink)' }}>{s.title}</h4>
                  <p className="text-sm leading-relaxed" style={{ color: 'var(--muted)' }}>{s.body}</p>
                </div>
              ))}
            </div>
          </section>
        )}

        <Divider />

        {/* Concrete plan */}
        {plan && (
          <>
            {/* Fields */}
            {plan.fields && plan.fields.length > 0 && (
              <section className="print-avoid-break">
                <SectionLabel>Fields That Fit</SectionLabel>
                <p className="text-sm mb-6" style={{ color: 'var(--muted)' }}>
                  Directions where your specific combination has natural advantage.
                </p>
                <div className="grid md:grid-cols-2 gap-4">
                  {plan.fields.map((f, i) => (
                    <div key={i} className="p-5 border" style={{ backgroundColor: 'var(--card-bg)', borderColor: 'var(--border)', borderRadius: '2px' }}>
                      <h4
                        className="text-base font-medium mb-2"
                        style={{ color: 'var(--ink)', fontFamily: 'var(--font-fraunces), Georgia, serif' }}
                      >
                        {f.title}
                      </h4>
                      <p className="text-sm leading-relaxed" style={{ color: 'var(--muted)' }}>{f.body}</p>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Experiments */}
            {plan.experiments && plan.experiments.length > 0 && (
              <section className="print-avoid-break">
                <SectionLabel>Experiments</SectionLabel>
                <p className="text-sm mb-6" style={{ color: 'var(--muted)' }}>
                  Concrete actions, calibrated to your situation. Not aspirations — tests.
                </p>
                <div className="flex flex-col gap-3">
                  {plan.experiments.map((e, i) => (
                    <div key={i} className="flex gap-4 p-5 border" style={{ backgroundColor: 'var(--card-bg)', borderColor: 'var(--border)', borderRadius: '2px' }}>
                      <span
                        className="text-xs px-2 py-0.5 h-fit mt-0.5 shrink-0 border"
                        style={{ borderColor: 'var(--border)', color: 'var(--muted)', borderRadius: '2px', whiteSpace: 'nowrap' }}
                      >
                        {e.horizon}
                      </span>
                      <div>
                        <h4 className="text-sm font-medium mb-1" style={{ color: 'var(--ink)' }}>{e.title}</h4>
                        <p className="text-sm leading-relaxed" style={{ color: 'var(--muted)' }}>{e.body}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Say no */}
            {plan.say_no && plan.say_no.length > 0 && (
              <section className="print-avoid-break">
                <SectionLabel>What to Say No To</SectionLabel>
                <ul className="space-y-2">
                  {plan.say_no.map((item, i) => (
                    <li key={i} className="flex items-start gap-3 text-sm" style={{ color: 'var(--ink)' }}>
                      <span style={{ color: 'var(--accent)', marginTop: '2px' }}>&times;</span>
                      {item}
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {/* Reading */}
            {plan.reading && plan.reading.length > 0 && (
              <section className="print-avoid-break">
                <SectionLabel>Three Books</SectionLabel>
                <ul className="space-y-2">
                  {plan.reading.map((book, i) => (
                    <li key={i} className="text-sm" style={{ color: 'var(--ink)' }}>
                      <span style={{ color: 'var(--muted)' }}>{i + 1}. </span>
                      {book}
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </>
        )}

        <Divider />

        {/* Footer roles */}
        {primary?.roles && (
          <section className="print-avoid-break">
            <SectionLabel>Roles Worth Knowing About</SectionLabel>
            <ul className="space-y-2">
              {primary.roles.map((role, i) => (
                <li key={i} className="flex items-start gap-3 text-sm" style={{ color: 'var(--ink)' }}>
                  <span style={{ color: 'var(--border)' }}>&rarr;</span>
                  {role}
                </li>
              ))}
            </ul>
          </section>
        )}

        <div className="pb-16 text-center">
          <p className="text-xs" style={{ color: 'var(--muted)' }}>
            Orientation &mdash; {new Date().getFullYear()}
          </p>
        </div>
      </div>
    </div>
  );
}

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <p className="text-xs tracking-widest uppercase mb-5" style={{ color: 'var(--muted)' }}>
      {children}
    </p>
  );
}

function Divider() {
  return <hr style={{ borderColor: 'var(--border)', borderTopWidth: '1px' }} />;
}

function MiniBar({ label, value, maxVal }: { label: string; value: number; maxVal: number }) {
  const pct = Math.max(0, Math.min(100, ((value + maxVal) / (maxVal * 2)) * 100));
  return (
    <div className="flex items-center gap-2">
      <span className="text-xs shrink-0" style={{ color: 'var(--ink)', width: '120px' }}>{label}</span>
      <div className="flex-1 h-1.5 rounded-full overflow-hidden" style={{ backgroundColor: 'var(--border)' }}>
        <div
          className="bar-fill h-full rounded-full"
          style={{ width: `${pct}%`, backgroundColor: 'var(--accent)' }}
        />
      </div>
    </div>
  );
}
