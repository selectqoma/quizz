'use client';

import { SECTIONS } from '@/lib/questions';

interface Props {
  currentSection: string;
  completedSections: string[];
  totalProgress: number; // 0-1
}

export default function QuizProgress({ currentSection, completedSections, totalProgress }: Props) {
  const currentIdx = SECTIONS.findIndex(s => s.id === currentSection);

  return (
    <div className="w-full">
      {/* Progress bar */}
      <div className="h-0.5 w-full" style={{ backgroundColor: 'var(--border)' }}>
        <div
          className="h-full transition-all duration-500"
          style={{ width: `${totalProgress * 100}%`, backgroundColor: 'var(--accent)' }}
        />
      </div>

      {/* Section indicators */}
      <div className="flex items-center justify-between px-6 py-3">
        <div className="flex items-center gap-1.5">
          {SECTIONS.map((section, idx) => {
            const isCompleted = completedSections.includes(section.id);
            const isCurrent = section.id === currentSection;
            return (
              <div
                key={section.id}
                className="transition-all duration-200"
                style={{
                  width: isCurrent ? '20px' : '6px',
                  height: '6px',
                  borderRadius: '3px',
                  backgroundColor: isCompleted
                    ? 'var(--accent)'
                    : isCurrent
                    ? 'var(--ink)'
                    : 'var(--border)',
                }}
                title={section.title}
              />
            );
          })}
        </div>
        <p className="text-xs" style={{ color: 'var(--muted)' }}>
          {currentIdx + 1} / {SECTIONS.length}
        </p>
      </div>
    </div>
  );
}
