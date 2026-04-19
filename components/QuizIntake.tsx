'use client';

interface IntakeData {
  name: string;
  stage: string;
}

interface Props {
  onComplete: (data: IntakeData) => void;
}

const STAGES = [
  { id: 'student', label: 'Student' },
  { id: 'early-career', label: 'Early career (0–5 years)' },
  { id: 'mid-career', label: 'Mid-career (5–15 years)' },
  { id: 'transition', label: 'In transition / reinventing' },
  { id: 'other', label: 'Other' },
];

export default function QuizIntake({ onComplete }: Props) {
  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const name = (fd.get('name') as string).trim();
    const stage = fd.get('stage') as string;
    if (!stage) return;
    onComplete({ name, stage });
  };

  return (
    <div className="max-w-xl mx-auto w-full px-6 py-16">
      <p className="text-sm tracking-widest uppercase mb-2" style={{ color: 'var(--muted)' }}>Before we begin</p>
      <h2
        className="text-3xl font-light mb-2 leading-tight"
        style={{ fontFamily: 'var(--font-fraunces), Georgia, serif', color: 'var(--ink)' }}
      >
        A few brief things.
      </h2>
      <p className="text-sm mb-10" style={{ color: 'var(--muted)' }}>
        These help the synthesis speak to where you actually are.
      </p>

      <form onSubmit={handleSubmit} className="flex flex-col gap-8">
        <div>
          <label htmlFor="name" className="block text-sm font-medium mb-2" style={{ color: 'var(--ink)' }}>
            What should we call you? <span style={{ color: 'var(--muted)' }}>(optional)</span>
          </label>
          <input
            id="name"
            name="name"
            type="text"
            autoComplete="given-name"
            placeholder="First name or whatever you prefer"
            className="w-full px-4 py-3 text-sm border outline-none transition-colors"
            style={{
              backgroundColor: 'var(--card-bg)',
              borderColor: 'var(--border)',
              color: 'var(--ink)',
              borderRadius: '2px',
            }}
            onFocus={e => (e.currentTarget.style.borderColor = 'var(--accent)')}
            onBlur={e => (e.currentTarget.style.borderColor = 'var(--border)')}
          />
        </div>

        <div>
          <p className="text-sm font-medium mb-3" style={{ color: 'var(--ink)' }}>
            Where are you right now?
          </p>
          <div className="flex flex-col gap-2">
            {STAGES.map(s => (
              <label
                key={s.id}
                htmlFor={`stage-${s.id}`}
                className="flex items-center gap-3 cursor-pointer px-4 py-3 border transition-all hover:border-[var(--accent)]"
                style={{ backgroundColor: 'var(--card-bg)', borderColor: 'var(--border)', borderRadius: '2px' }}
              >
                <input
                  id={`stage-${s.id}`}
                  type="radio"
                  name="stage"
                  value={s.id}
                  required
                  className="w-4 h-4 cursor-pointer"
                  style={{ accentColor: 'var(--accent)' }}
                />
                <span className="text-sm" style={{ color: 'var(--ink)' }}>{s.label}</span>
              </label>
            ))}
          </div>
        </div>

        <button
          type="submit"
          className="self-start px-8 py-3 text-sm font-medium tracking-wide transition-all hover:opacity-90 active:scale-95"
          style={{ backgroundColor: 'var(--accent)', color: '#fff', borderRadius: '2px' }}
        >
          Begin &rarr;
        </button>
      </form>
    </div>
  );
}
