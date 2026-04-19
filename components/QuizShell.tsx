'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { Q, SECTIONS, Question } from '@/lib/questions';
import QuestionCard from './QuestionCard';
import QuizProgress from './QuizProgress';
import QuizIntake from './QuizIntake';

const STORAGE_KEY = 'orientation-answers-v1';

function isAnswered(q: Question, value: unknown): boolean {
  if (q.type === 'text') return true; // optional
  if (value === undefined || value === null) return false;
  if (q.type === 'likert' || q.type === 'paired') return typeof value === 'number';
  if (q.type === 'single') return typeof value === 'string' && value.length > 0;
  if (q.type === 'multi') return Array.isArray(value); // any selection is fine (including empty)
  if (q.type === 'rank') return Array.isArray(value) && (value as string[]).length > 0;
  return false;
}

type UIState = 'intake' | 'section-intro' | 'question' | 'complete';

export default function QuizShell() {
  const router = useRouter();
  const [answers, setAnswers] = useState<Record<string, unknown>>({});
  const [uiState, setUiState] = useState<UIState>('intake');
  const [currentSectionIdx, setCurrentSectionIdx] = useState(0);
  const [currentQIdx, setCurrentQIdx] = useState(0); // index within section
  const [completedSections, setCompletedSections] = useState<string[]>([]);
  const [hydrated, setHydrated] = useState(false);

  // Load from localStorage on mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        setAnswers(parsed);
        // Restore position if they have answers
        if (parsed._stage) {
          setUiState('section-intro');
        }
      }
    } catch {
      // ignore
    }
    setHydrated(true);
  }, []);

  // Save to localStorage whenever answers change
  useEffect(() => {
    if (!hydrated) return;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(answers));
  }, [answers, hydrated]);

  const currentSection = SECTIONS[currentSectionIdx];
  const sectionQuestions = Q.filter(q => q.section === currentSection?.id);
  const currentQuestion = sectionQuestions[currentQIdx];

  const totalQuestions = Q.length;
  const answeredCount = Q.filter(q => isAnswered(q, answers[q.id])).length;
  const totalProgress = answeredCount / totalQuestions;

  const handleIntakeComplete = (data: { name: string; stage: string }) => {
    setAnswers(prev => ({ ...prev, _name: data.name, _stage: data.stage }));
    setUiState('section-intro');
  };

  const handleAnswer = useCallback((qid: string, value: unknown) => {
    setAnswers(prev => ({ ...prev, [qid]: value }));
  }, []);

  const canProceed = currentQuestion ? isAnswered(currentQuestion, answers[currentQuestion.id]) : false;

  const handleNext = () => {
    if (!canProceed && currentQuestion?.type !== 'text') return;

    if (currentQIdx < sectionQuestions.length - 1) {
      setCurrentQIdx(prev => prev + 1);
    } else {
      // Section complete
      setCompletedSections(prev => [...prev, currentSection.id]);
      if (currentSectionIdx < SECTIONS.length - 1) {
        setCurrentSectionIdx(prev => prev + 1);
        setCurrentQIdx(0);
        setUiState('section-intro');
      } else {
        // All done
        setUiState('complete');
        router.push('/preview');
      }
    }
  };

  const handleBack = () => {
    if (currentQIdx > 0) {
      setCurrentQIdx(prev => prev - 1);
    } else if (currentSectionIdx > 0) {
      const prevSection = SECTIONS[currentSectionIdx - 1];
      const prevSectionQs = Q.filter(q => q.section === prevSection.id);
      setCurrentSectionIdx(prev => prev - 1);
      setCurrentQIdx(prevSectionQs.length - 1);
      setUiState('question');
    } else {
      setUiState('intake');
    }
  };

  const handleSectionStart = () => {
    setCurrentQIdx(0);
    setUiState('question');
  };

  if (!hydrated) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: 'var(--paper)' }}>
        <div className="w-6 h-6 border-2 rounded-full animate-spin" style={{ borderColor: 'var(--border)', borderTopColor: 'var(--accent)' }} />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col" style={{ backgroundColor: 'var(--paper)' }}>
      {/* Header */}
      <header className="border-b" style={{ borderColor: 'var(--border)' }}>
        <div className="max-w-3xl mx-auto px-6 py-4 flex items-center justify-between">
          <span
            className="text-xl font-light tracking-tight"
            style={{ fontFamily: 'var(--font-fraunces), Georgia, serif', color: 'var(--ink)' }}
          >
            Orientation
          </span>
          {uiState !== 'intake' && (
            <QuizProgress
              currentSection={currentSection?.id || ''}
              completedSections={completedSections}
              totalProgress={totalProgress}
            />
          )}
        </div>
      </header>

      {/* Body */}
      <main className="flex-1 flex flex-col">
        {uiState === 'intake' && (
          <QuizIntake onComplete={handleIntakeComplete} />
        )}

        {uiState === 'section-intro' && currentSection && (
          <SectionIntro
            section={currentSection}
            sectionIdx={currentSectionIdx}
            totalSections={SECTIONS.length}
            onStart={handleSectionStart}
          />
        )}

        {uiState === 'question' && currentQuestion && (
          <div className="max-w-2xl mx-auto w-full px-6 py-12 flex flex-col gap-8">
            {/* Question number */}
            <div className="flex items-center gap-3">
              <span className="text-xs uppercase tracking-widest" style={{ color: 'var(--muted)' }}>
                {currentSection.title}
              </span>
              <span className="text-xs" style={{ color: 'var(--border)' }}>&bull;</span>
              <span className="text-xs" style={{ color: 'var(--muted)' }}>
                {currentQIdx + 1} / {sectionQuestions.length}
              </span>
            </div>

            {/* Question */}
            <QuestionCard
              question={currentQuestion}
              value={answers[currentQuestion.id]}
              onChange={(val) => handleAnswer(currentQuestion.id, val)}
            />

            {/* Navigation */}
            <div className="flex items-center justify-between pt-4">
              <button
                onClick={handleBack}
                className="text-sm px-4 py-2 transition-opacity hover:opacity-70"
                style={{ color: 'var(--muted)' }}
              >
                &larr; Back
              </button>

              <button
                onClick={handleNext}
                disabled={!canProceed && currentQuestion.type !== 'text'}
                className="px-8 py-3 text-sm font-medium transition-all"
                style={{
                  backgroundColor: (canProceed || currentQuestion.type === 'text') ? 'var(--accent)' : 'var(--border)',
                  color: (canProceed || currentQuestion.type === 'text') ? '#fff' : 'var(--muted)',
                  borderRadius: '2px',
                  cursor: (canProceed || currentQuestion.type === 'text') ? 'pointer' : 'not-allowed',
                }}
              >
                {currentQIdx === sectionQuestions.length - 1 && currentSectionIdx === SECTIONS.length - 1
                  ? 'See my results'
                  : currentQIdx === sectionQuestions.length - 1
                  ? 'Next section'
                  : 'Next'}
              </button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

function SectionIntro({
  section,
  sectionIdx,
  totalSections,
  onStart,
}: {
  section: typeof SECTIONS[number];
  sectionIdx: number;
  totalSections: number;
  onStart: () => void;
}) {
  return (
    <div className="flex flex-col items-center justify-center flex-1 px-6 py-24 text-center max-w-2xl mx-auto w-full">
      <p className="text-sm tracking-widest uppercase mb-4" style={{ color: 'var(--muted)' }}>
        {sectionIdx + 1} of {totalSections}
      </p>
      <h2
        className="text-4xl md:text-5xl font-light mb-4 leading-tight"
        style={{ fontFamily: 'var(--font-fraunces), Georgia, serif', color: 'var(--ink)' }}
      >
        {section.title}
      </h2>
      <p className="text-lg mb-12 leading-relaxed" style={{ color: 'var(--muted)', fontFamily: 'var(--font-fraunces), Georgia, serif' }}>
        {section.subtitle}
      </p>
      <button
        onClick={onStart}
        className="px-10 py-4 text-sm font-medium tracking-wide transition-all hover:opacity-90 active:scale-95"
        style={{ backgroundColor: 'var(--accent)', color: '#fff', borderRadius: '2px' }}
      >
        {sectionIdx === 0 ? 'Begin' : 'Continue'} &rarr;
      </button>
    </div>
  );
}
