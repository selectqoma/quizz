'use client';

import { Question } from '@/lib/questions';

interface Props {
  question: Question;
  value: unknown;
  onChange: (value: unknown) => void;
}

const LIKERT_LABELS = ['Strongly disagree', 'Disagree', 'Somewhat disagree', 'Neutral', 'Somewhat agree', 'Agree', 'Strongly agree'];

export default function QuestionCard({ question, value, onChange }: Props) {
  if (question.type === 'likert') {
    return <LikertQuestion question={question} value={value as number | undefined} onChange={onChange} />;
  }
  if (question.type === 'paired') {
    return <PairedQuestion question={question} value={value as number | undefined} onChange={onChange} />;
  }
  if (question.type === 'single') {
    return <SingleQuestion question={question} value={value as string | undefined} onChange={onChange} />;
  }
  if (question.type === 'multi') {
    return <MultiQuestion question={question} value={value as string[] | undefined} onChange={onChange} />;
  }
  if (question.type === 'rank') {
    return <RankQuestion question={question} value={value as string[] | undefined} onChange={onChange} />;
  }
  if (question.type === 'text') {
    return <TextQuestion question={question} value={value as string | undefined} onChange={onChange} />;
  }
  return null;
}

function LikertQuestion({ question, value, onChange }: { question: Question; value: number | undefined; onChange: (v: unknown) => void }) {
  return (
    <div className="flex flex-col gap-6">
      <p className="text-lg leading-relaxed" style={{ color: 'var(--ink)', fontFamily: 'var(--font-fraunces), Georgia, serif' }}>
        {question.prompt}
      </p>
      <div className="flex flex-col gap-3">
        <div className="flex items-center justify-between gap-1">
          {[1, 2, 3, 4, 5, 6, 7].map(n => (
            <button
              key={n}
              onClick={() => onChange(n)}
              className={`scale-btn ${value === n ? 'selected' : ''}`}
              title={LIKERT_LABELS[n - 1]}
              aria-label={LIKERT_LABELS[n - 1]}
            >
              {n}
            </button>
          ))}
        </div>
        <div className="flex justify-between text-xs" style={{ color: 'var(--muted)' }}>
          <span>Strongly disagree</span>
          <span>Strongly agree</span>
        </div>
      </div>
    </div>
  );
}

function PairedQuestion({ question, value, onChange }: { question: Question; value: number | undefined; onChange: (v: unknown) => void }) {
  return (
    <div className="flex flex-col gap-6">
      <p className="text-base font-medium" style={{ color: 'var(--muted)' }}>{question.prompt}</p>
      <div className="flex flex-col gap-4">
        <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-4">
          <p className="text-sm text-right leading-relaxed" style={{ color: value !== undefined && value <= 3 ? 'var(--accent)' : 'var(--ink)' }}>
            {question.left}
          </p>
          <div className="flex items-center gap-1">
            {[1, 2, 3, 4, 5, 6, 7].map(n => (
              <button
                key={n}
                onClick={() => onChange(n)}
                className={`scale-btn ${value === n ? 'selected' : ''}`}
                style={{ width: '36px', height: '36px', fontSize: '0.75rem' }}
                aria-label={`${n} of 7`}
              >
                {n}
              </button>
            ))}
          </div>
          <p className="text-sm leading-relaxed" style={{ color: value !== undefined && value >= 5 ? 'var(--accent)' : 'var(--ink)' }}>
            {question.right}
          </p>
        </div>
        <div className="flex justify-between text-xs px-[calc(36px*3.5+1rem*3)]" style={{ color: 'var(--muted)' }}>
        </div>
      </div>
    </div>
  );
}

function SingleQuestion({ question, value, onChange }: { question: Question; value: string | undefined; onChange: (v: unknown) => void }) {
  return (
    <div className="flex flex-col gap-6">
      <p className="text-lg leading-relaxed" style={{ color: 'var(--ink)', fontFamily: 'var(--font-fraunces), Georgia, serif' }}>
        {question.prompt}
      </p>
      <div className="flex flex-col gap-2">
        {question.options?.map(opt => (
          <button
            key={opt.id}
            onClick={() => onChange(opt.id)}
            className="text-left px-4 py-3 border text-sm leading-relaxed transition-all"
            style={{
              backgroundColor: value === opt.id ? 'var(--accent)' : 'var(--card-bg)',
              borderColor: value === opt.id ? 'var(--accent)' : 'var(--border)',
              color: value === opt.id ? '#fff' : 'var(--ink)',
              borderRadius: '2px',
            }}
          >
            {opt.label}
          </button>
        ))}
      </div>
    </div>
  );
}

function MultiQuestion({ question, value, onChange }: { question: Question; value: string[] | undefined; onChange: (v: unknown) => void }) {
  const selected = value || [];
  const max = question.max;

  const toggle = (id: string) => {
    if (selected.includes(id)) {
      onChange(selected.filter(s => s !== id));
    } else {
      if (max && selected.length >= max) return;
      onChange([...selected, id]);
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <div>
        <p className="text-lg leading-relaxed mb-1" style={{ color: 'var(--ink)', fontFamily: 'var(--font-fraunces), Georgia, serif' }}>
          {question.prompt}
        </p>
        {max && (
          <p className="text-xs" style={{ color: 'var(--muted)' }}>
            Select up to {max} &mdash; {selected.length}/{max}
          </p>
        )}
      </div>
      <div className="flex flex-wrap gap-2">
        {question.options?.map(opt => {
          const isSelected = selected.includes(opt.id);
          const isDisabled = !isSelected && max !== undefined && selected.length >= max;
          return (
            <button
              key={opt.id}
              onClick={() => toggle(opt.id)}
              disabled={isDisabled}
              className="px-4 py-2 text-sm border transition-all"
              style={{
                backgroundColor: isSelected ? 'var(--accent)' : 'var(--card-bg)',
                borderColor: isSelected ? 'var(--accent)' : 'var(--border)',
                color: isSelected ? '#fff' : isDisabled ? 'var(--border)' : 'var(--ink)',
                borderRadius: '2px',
                opacity: isDisabled ? 0.5 : 1,
                cursor: isDisabled ? 'not-allowed' : 'pointer',
              }}
            >
              {opt.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function RankQuestion({ question, value, onChange }: { question: Question; value: string[] | undefined; onChange: (v: unknown) => void }) {
  const ranked = value || [];
  const max = question.max || 5;

  const handleClick = (id: string) => {
    if (ranked.includes(id)) {
      onChange(ranked.filter(r => r !== id));
    } else {
      if (ranked.length >= max) return;
      onChange([...ranked, id]);
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <div>
        <p className="text-lg leading-relaxed mb-1" style={{ color: 'var(--ink)', fontFamily: 'var(--font-fraunces), Georgia, serif' }}>
          {question.prompt}
        </p>
        {question.instruction && (
          <p className="text-xs" style={{ color: 'var(--muted)' }}>{question.instruction}</p>
        )}
        <p className="text-xs mt-1" style={{ color: 'var(--muted)' }}>
          {ranked.length}/{max} selected
        </p>
      </div>

      {/* Ranked order display */}
      {ranked.length > 0 && (
        <div className="flex flex-col gap-1">
          <p className="text-xs font-medium uppercase tracking-wide mb-1" style={{ color: 'var(--muted)' }}>Your ranking</p>
          {ranked.map((id, idx) => {
            const item = question.items?.find(i => i.id === id);
            return (
              <div
                key={id}
                className="flex items-center gap-3 px-3 py-2 border text-sm"
                style={{ backgroundColor: 'var(--card-bg)', borderColor: 'var(--border)', borderRadius: '2px' }}
              >
                <span className="text-xs font-medium w-5 text-center shrink-0" style={{ color: 'var(--accent)' }}>
                  {idx + 1}
                </span>
                <span style={{ color: 'var(--ink)' }}>{item?.label}</span>
                <button
                  onClick={() => handleClick(id)}
                  className="ml-auto text-xs hover:opacity-70"
                  style={{ color: 'var(--muted)' }}
                  aria-label="Remove"
                >
                  &times;
                </button>
              </div>
            );
          })}
        </div>
      )}

      <div className="flex flex-col gap-1">
        {question.items?.map(item => {
          const rankIdx = ranked.indexOf(item.id);
          const isRanked = rankIdx >= 0;
          const isDisabled = !isRanked && ranked.length >= max;
          return (
            <button
              key={item.id}
              onClick={() => handleClick(item.id)}
              disabled={isDisabled}
              className="flex items-center gap-3 text-left px-4 py-3 border text-sm transition-all"
              style={{
                backgroundColor: isRanked ? 'var(--accent)' : 'var(--card-bg)',
                borderColor: isRanked ? 'var(--accent)' : 'var(--border)',
                color: isRanked ? '#fff' : isDisabled ? 'var(--muted)' : 'var(--ink)',
                borderRadius: '2px',
                opacity: isDisabled ? 0.4 : 1,
                cursor: isDisabled ? 'not-allowed' : 'pointer',
              }}
            >
              {isRanked && (
                <span className="text-xs font-bold w-5 text-center shrink-0 bg-white rounded-full" style={{ color: 'var(--accent)', lineHeight: '20px', height: '20px' }}>
                  {rankIdx + 1}
                </span>
              )}
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

function TextQuestion({ question, value, onChange }: { question: Question; value: string | undefined; onChange: (v: unknown) => void }) {
  return (
    <div className="flex flex-col gap-4">
      <p className="text-lg leading-relaxed" style={{ color: 'var(--ink)', fontFamily: 'var(--font-fraunces), Georgia, serif' }}>
        {question.prompt}
      </p>
      <textarea
        value={value || ''}
        onChange={e => onChange(e.target.value)}
        placeholder={question.placeholder || ''}
        rows={4}
        className="w-full px-4 py-3 text-sm border outline-none resize-y transition-colors leading-relaxed"
        style={{
          backgroundColor: 'var(--card-bg)',
          borderColor: 'var(--border)',
          color: 'var(--ink)',
          borderRadius: '2px',
          minHeight: '120px',
        }}
        onFocus={e => (e.currentTarget.style.borderColor = 'var(--accent)')}
        onBlur={e => (e.currentTarget.style.borderColor = 'var(--border)')}
      />
      <p className="text-xs" style={{ color: 'var(--muted)' }}>Optional &mdash; you can skip this question</p>
    </div>
  );
}
