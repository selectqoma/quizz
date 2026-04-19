'use client';

import { useState, useEffect, useRef } from 'react';
import FullReport from './FullReport';

interface Props {
  reportId: string;
  sessionId: string;
}

const LOADING_PHRASES = [
  'Reading everything you said...',
  'Tracing the patterns...',
  'Drafting the portrait...',
  'Writing the honest parts...',
  'Finding what makes you specific...',
  'Almost there...',
];

export default function SynthesizingReport({ reportId, sessionId }: Props) {
  const [synthesis, setSynthesis] = useState<Record<string, unknown> | null>(null);
  const [error, setError] = useState('');
  const [phraseIdx, setPhraseIdx] = useState(0);
  const calledRef = useRef(false);

  useEffect(() => {
    if (calledRef.current) return;
    calledRef.current = true;

    const interval = setInterval(() => {
      setPhraseIdx(i => (i + 1) % LOADING_PHRASES.length);
    }, 3200);

    fetch(`/api/synthesize/${reportId}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ session_id: sessionId }),
    })
      .then(res => res.json())
      .then(data => {
        clearInterval(interval);
        if (data.error) {
          setError(data.error);
        } else if (data.synthesis) {
          setSynthesis(typeof data.synthesis === 'string' ? JSON.parse(data.synthesis) : data.synthesis);
        }
      })
      .catch(() => {
        clearInterval(interval);
        setError('Something went wrong generating your report. Please contact support.');
      });

    return () => clearInterval(interval);
  }, [reportId, sessionId]);

  if (error) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center px-6 text-center" style={{ backgroundColor: 'var(--paper)' }}>
        <h2 className="text-2xl font-light mb-3" style={{ fontFamily: 'var(--font-fraunces), Georgia, serif', color: 'var(--ink)' }}>
          Something went wrong.
        </h2>
        <p className="text-sm mb-6 max-w-sm" style={{ color: 'var(--muted)' }}>{error}</p>
        <a href="mailto:support@orientation.app" className="text-sm underline" style={{ color: 'var(--accent)' }}>
          Contact support
        </a>
      </div>
    );
  }

  if (synthesis) {
    return <FullReport synthesis={synthesis} />;
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-6 text-center" style={{ backgroundColor: 'var(--paper)' }}>
      <div className="mb-10">
        <div className="w-10 h-10 border-2 rounded-full animate-spin mx-auto mb-8" style={{ borderColor: 'var(--border)', borderTopColor: 'var(--accent)' }} />
        <p
          className="text-xl font-light transition-opacity duration-700"
          style={{ fontFamily: 'var(--font-fraunces), Georgia, serif', color: 'var(--ink)' }}
          key={phraseIdx}
        >
          {LOADING_PHRASES[phraseIdx]}
        </p>
        <p className="text-sm mt-3" style={{ color: 'var(--muted)' }}>
          This takes about 30 seconds. Please don&rsquo;t close this tab.
        </p>
      </div>
    </div>
  );
}
