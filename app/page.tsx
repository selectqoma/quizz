import Link from 'next/link';

export default function LandingPage() {
  return (
    <main className="flex flex-col min-h-screen" style={{ backgroundColor: 'var(--paper)' }}>
      {/* Hero */}
      <section className="flex-1 flex flex-col items-center justify-center px-6 py-24 text-center max-w-3xl mx-auto w-full">
        <p className="text-sm tracking-widest uppercase mb-8" style={{ color: 'var(--muted)' }}>
          A portrait in ten chapters
        </p>

        <h1
          className="text-6xl md:text-7xl lg:text-8xl font-light leading-none mb-6 tracking-tight"
          style={{ fontFamily: 'var(--font-fraunces), Georgia, serif', color: 'var(--ink)' }}
        >
          Orientation
        </h1>

        <p
          className="text-xl md:text-2xl font-light mb-6 leading-relaxed max-w-xl"
          style={{ fontFamily: 'var(--font-fraunces), Georgia, serif', color: 'var(--ink)' }}
        >
          A deep assessment of who you are and what you&rsquo;re here to do.
        </p>

        <p className="text-base md:text-lg mb-12 leading-relaxed max-w-xl" style={{ color: 'var(--muted)' }}>
          Ninety questions across ten domains — values, drives, talents, energy, legacy.
          Not a personality type. A synthesis. Written for you, about you, by a careful reader
          of everything you&rsquo;ve said.
        </p>

        <Link
          href="/quiz"
          className="inline-block px-10 py-4 text-base font-medium tracking-wide transition-all duration-200 hover:opacity-90 active:scale-95"
          style={{ backgroundColor: 'var(--accent)', color: '#fff', borderRadius: '2px' }}
        >
          Begin the assessment
        </Link>

        <p className="mt-4 text-sm" style={{ color: 'var(--muted)' }}>
          Free preview &mdash; full synthesis $29
        </p>
      </section>

      {/* What you get */}
      <section className="border-t px-6 py-20 max-w-3xl mx-auto w-full" style={{ borderColor: 'var(--border)' }}>
        <h2
          className="text-2xl font-light mb-12 text-center"
          style={{ fontFamily: 'var(--font-fraunces), Georgia, serif', color: 'var(--ink)' }}
        >
          What you receive
        </h2>
        <div className="grid md:grid-cols-2 gap-8">
          {[
            {
              label: 'Your Archetype',
              body: 'Which of eight fundamental orientations fits your drives, talents, and values — and what makes your combination unusual.',
            },
            {
              label: 'The Compass',
              body: 'A coordinate mapping you on two axes: relational to analytical, and preserving to pioneering.',
            },
            {
              label: 'Portrait Narrative',
              body: 'Three paragraphs written in your specific voice, referencing your own words. Not a template. A letter.',
            },
            {
              label: 'Concrete Plan',
              body: 'Four fields that fit your profile, four experiments calibrated to your horizon, what to say no to, and three books.',
            },
            {
              label: 'Honest Tensions',
              body: 'The real contradictions in your profile — the productive ones, and the ones to watch.',
            },
            {
              label: 'The Shadow',
              body: 'Specific failure modes for your combination. What to protect against in yourself.',
            },
          ].map(item => (
            <div key={item.label} className="flex flex-col gap-2">
              <h3 className="text-base font-medium" style={{ color: 'var(--accent)' }}>
                {item.label}
              </h3>
              <p className="text-sm leading-relaxed" style={{ color: 'var(--muted)' }}>
                {item.body}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section className="border-t px-6 py-20 max-w-3xl mx-auto w-full" style={{ borderColor: 'var(--border)' }}>
        <h2
          className="text-2xl font-light mb-12 text-center"
          style={{ fontFamily: 'var(--font-fraunces), Georgia, serif', color: 'var(--ink)' }}
        >
          How it works
        </h2>
        <ol className="space-y-8">
          {[
            { n: '01', title: 'Take the assessment', body: '90 questions, 25–40 minutes. Ten sections, from core values to open reflection. Your answers stay in your browser.' },
            { n: '02', title: 'Preview your archetype', body: 'Instantly see your primary archetype, compass placement, and score dimensions — free.' },
            { n: '03', title: 'Unlock the full synthesis', body: 'Pay $29. Claude synthesizes your complete profile into a literary, specific, personalized report.' },
          ].map(step => (
            <li key={step.n} className="flex gap-6">
              <span
                className="text-3xl font-light leading-none mt-1 shrink-0 w-10"
                style={{ fontFamily: 'var(--font-fraunces), Georgia, serif', color: 'var(--border)' }}
              >
                {step.n}
              </span>
              <div>
                <h3 className="text-base font-medium mb-1" style={{ color: 'var(--ink)' }}>{step.title}</h3>
                <p className="text-sm leading-relaxed" style={{ color: 'var(--muted)' }}>{step.body}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      {/* CTA bottom */}
      <section className="border-t px-6 py-16 text-center" style={{ borderColor: 'var(--border)' }}>
        <Link
          href="/quiz"
          className="inline-block px-10 py-4 text-base font-medium tracking-wide transition-all duration-200 hover:opacity-90 active:scale-95"
          style={{ backgroundColor: 'var(--accent)', color: '#fff', borderRadius: '2px' }}
        >
          Begin the assessment
        </Link>
        <p className="mt-4 text-sm" style={{ color: 'var(--muted)' }}>
          No account required &mdash; your answers never leave your device until payment
        </p>
      </section>

      <footer className="border-t px-6 py-8 text-center text-xs" style={{ borderColor: 'var(--border)', color: 'var(--muted)' }}>
        &copy; {new Date().getFullYear()} Orientation
      </footer>
    </main>
  );
}
