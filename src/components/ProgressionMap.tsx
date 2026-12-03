import React from 'react';
import { Check, Lock } from 'lucide-react';
import { BADGE_DEFINITIONS, GAME_MODES, STAGES } from '../data/csQuestionBank';
import { StudentProfile } from '../types/arena';

interface ProgressionMapProps {
  profile: StudentProfile;
}

export const ProgressionMap: React.FC<ProgressionMapProps> = ({ profile }) => {
  const unlockedSet = new Set(profile.unlockedBadgeIds);

  return (
    <div className="mx-auto max-w-[1200px] px-6 py-10 space-y-12">
      {/* Header */}
      <div className="border-b border-[#2E2A24] pb-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs text-[#A69E92]">50-Level Mastery Architecture</p>
          <h1 className="font-display mt-1 text-3xl font-semibold text-[#F3EFE6]">
            Five Stages of Retrieval Mastery
          </h1>
        </div>
        <div className="text-xs text-[#A69E92] font-mono tabular-nums">
          Level {profile.level} of 50 · {profile.totalMasteryPoints} total mastery pts
        </div>
      </div>

      {/* 5 Stages Ladder */}
      <section className="space-y-6">
        {STAGES.map((stage) => {
          const [start, end] = stage.levelRange;
          const isReached = profile.level >= start;
          const isCurrentStage = profile.level >= start && profile.level <= end;
          const stageModes = GAME_MODES.filter((m) => m.unlockStage === stage.id);

          return (
            <article
              key={stage.id}
              className={`rounded-xl border p-6 space-y-5 ${
                isCurrentStage
                  ? 'border-[#D99B26]/60 bg-[#1A1815]'
                  : isReached
                    ? 'border-[#2E2A24] bg-[#1A1815]'
                    : 'border-[#2E2A24]/60 bg-[#1A1815]/50'
              }`}
            >
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2 text-xs text-[#A69E92]">
                    <span>
                      Levels {start}–{end}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{stage.timePressureNote}</span>
                    {isCurrentStage && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="font-semibold text-[#D99B26]">Current Stage</span>
                      </>
                    )}
                  </div>
                  <h2 className="font-display text-2xl font-semibold text-[#F3EFE6]">
                    Stage {stage.id}: {stage.name}
                  </h2>
                  <p className="text-sm text-[#A69E92] max-w-3xl">{stage.summary}</p>
                </div>

                {stageModes.length > 0 && (
                  <div className="flex flex-wrap gap-2 shrink-0">
                    {stageModes.map((m) => {
                      const modeOpen = profile.level >= m.unlockLevel;
                      return (
                        <div
                          key={m.id}
                          className={`rounded-lg border px-3 py-2 text-xs ${
                            modeOpen
                              ? 'border-[#38A169]/40 bg-[#11100E] text-[#F3EFE6]'
                              : 'border-[#2E2A24] bg-[#11100E] text-[#A69E92]'
                          }`}
                        >
                          <span className="font-semibold">{m.title}</span>
                          <span className="ml-2 font-mono text-[#A69E92] tabular-nums">
                            L{m.unlockLevel}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* 10-Level Row */}
              <div className="grid grid-cols-5 sm:grid-cols-10 gap-2 pt-2">
                {Array.from({ length: 10 }, (_, idx) => {
                  const lvl = start + idx;
                  const completed = profile.level > lvl;
                  const current = profile.level === lvl;
                  const unlockHere = GAME_MODES.find((m) => m.unlockLevel === lvl);

                  return (
                    <div
                      key={lvl}
                      title={
                        unlockHere
                          ? `Level ${lvl} — Unlocks ${unlockHere.title}`
                          : `Level ${lvl}`
                      }
                      className={`rounded-lg border px-2 py-2.5 text-center font-mono text-xs tabular-nums ${
                        current
                          ? 'border-[#D99B26] bg-[#D99B26]/15 text-[#D99B26] font-semibold'
                          : completed
                            ? 'border-[#38A169]/40 bg-[#11100E] text-[#38A169]'
                            : 'border-[#2E2A24] bg-[#11100E] text-[#A69E92]/70'
                      }`}
                    >
                      <div className="flex items-center justify-center gap-1">
                        {completed ? (
                          <Check className="h-3 w-3" aria-hidden="true" />
                        ) : !current ? (
                          <Lock className="h-2.5 w-2.5 opacity-60" aria-hidden="true" />
                        ) : null}
                        <span>{lvl}</span>
                      </div>
                      {unlockHere && (
                        <p className="mt-1 text-[10px] font-sans text-[#D99B26] truncate">
                          {unlockHere.code}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>

              <div className="flex flex-wrap gap-x-6 gap-y-1 text-xs text-[#A69E92] border-t border-[#2E2A24] pt-3">
                {stage.expectations.map((exp) => (
                  <span key={exp}>· {exp}</span>
                ))}
              </div>
            </article>
          );
        })}
      </section>

      {/* Achievement Badges */}
      <section className="space-y-5 border-t border-[#2E2A24] pt-8">
        <div>
          <h2 className="font-display text-2xl font-semibold text-[#F3EFE6]">
            Academic Seals & Badges
          </h2>
          <p className="mt-1 text-sm text-[#A69E92]">
            Earned strictly through verified recall accuracy, structural mastery, and spaced retention.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {BADGE_DEFINITIONS.map((badge) => {
            const earned = unlockedSet.has(badge.id);
            return (
              <div
                key={badge.id}
                className={`rounded-xl border p-5 space-y-3 ${
                  earned
                    ? 'border-[#D99B26]/50 bg-[#1A1815]'
                    : 'border-[#2E2A24] bg-[#1A1815]/50 opacity-75'
                }`}
              >
                <div className="flex items-center justify-between">
                  <svg
                    viewBox="0 0 32 32"
                    className={`h-8 w-8 ${earned ? 'text-[#D99B26]' : 'text-[#A69E92]/50'}`}
                    aria-hidden="true"
                  >
                    <circle
                      cx="16"
                      cy="16"
                      r="13"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.5"
                    />
                    <polygon
                      points="16,7 18.8,12.8 25,13.6 20.4,18 21.6,24.2 16,21.2 10.4,24.2 11.6,18 7,13.6 13.2,12.8"
                      fill={earned ? 'currentColor' : 'none'}
                      fillOpacity={earned ? '0.25' : '0'}
                      stroke="currentColor"
                      strokeWidth="1.2"
                    />
                  </svg>
                  <span
                    className={`text-xs font-medium ${
                      earned ? 'text-[#38A169]' : 'text-[#A69E92]'
                    }`}
                  >
                    {earned ? 'Earned' : 'Locked'}
                  </span>
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-[#F3EFE6]">{badge.title}</h3>
                  <p className="mt-1 text-xs leading-relaxed text-[#A69E92]">{badge.criteria}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
