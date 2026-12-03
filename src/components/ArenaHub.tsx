import React from 'react';
import {
  ArrowRight,
  BookOpenCheck,
  Clock,
  Layers,
  Lock,
  RotateCcw,
  Target,
  Zap,
} from 'lucide-react';
import { GAME_MODES } from '../data/csQuestionBank';
import { DueRetentionItem } from '../services/spacedScheduler';
import { getStageForLevel, isModeUnlocked } from '../services/progression';
import { GameModeId, QuestionItem, StudentProfile } from '../types/arena';

interface ArenaHubProps {
  profile: StudentProfile;
  subjects: string[];
  selectedSubject: string;
  onSelectSubject: (subject: string) => void;
  onStartMode: (mode: GameModeId, options?: { remediationOnly?: boolean }) => void;
  dueItems: DueRetentionItem[];
  remediationQuestions: QuestionItem[];
  onStartDailyChallenge: () => void;
  dailyCompleted: boolean;
}

const MODE_ICONS: Record<GameModeId, React.ReactNode> = {
  blind: <BookOpenCheck className="h-4 w-4 text-[#D99B26]" aria-hidden="true" />,
  keyword: <Target className="h-4 w-4 text-[#D99B26]" aria-hidden="true" />,
  reconstruction: <Layers className="h-4 w-4 text-[#D99B26]" aria-hidden="true" />,
  delayed: <RotateCcw className="h-4 w-4 text-[#D99B26]" aria-hidden="true" />,
  rapid: <Zap className="h-4 w-4 text-[#D99B26]" aria-hidden="true" />,
  exam: <Clock className="h-4 w-4 text-[#D99B26]" aria-hidden="true" />,
};

export const ArenaHub: React.FC<ArenaHubProps> = ({
  profile,
  subjects,
  selectedSubject,
  onSelectSubject,
  onStartMode,
  dueItems,
  remediationQuestions,
  onStartDailyChallenge,
  dailyCompleted,
}) => {
  const stage = getStageForLevel(profile.level);
  const progressPct = Math.min(
    100,
    Math.round((profile.masteryPointsInLevel / Math.max(1, profile.masteryPointsRequired)) * 100)
  );
  const dueNowCount = dueItems.filter((d) => d.isDueNow).length;
  const nextLockedMode = GAME_MODES.find((m) => m.unlockLevel > profile.level);

  return (
    <div className="mx-auto max-w-[1200px] px-6 py-10 space-y-10">
      {/* Hero Focus Strip: Two-column asymmetric Midnight Academic anchor */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch border-b border-[#2E2A24] pb-10">
        <div className="lg:col-span-7 flex flex-col justify-between space-y-6">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2 text-xs text-[#A69E92]">
              <span>Stage {stage.id} of 5</span>
              <span aria-hidden="true">·</span>
              <span>{stage.name}</span>
              <span aria-hidden="true">·</span>
              <span>Closed-Book Retrieval</span>
            </div>
            <h1 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#F3EFE6]">
              Retrieve answers from memory, not recognition.
            </h1>
            <p className="max-w-2xl text-base leading-relaxed text-[#A69E92]">
              {stage.summary}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={() => onStartMode('blind')}
              className="inline-flex items-center gap-2 rounded-lg bg-[#D99B26] px-5 py-2.5 text-sm font-semibold text-[#11100E] hover:bg-[#E5AC3B] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D99B26]"
            >
              <span>Start Blind Recall</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={onStartDailyChallenge}
              className="inline-flex items-center gap-2 rounded-lg border border-[#2E2A24] bg-[#1A1815] px-5 py-2.5 text-sm font-medium text-[#F3EFE6] hover:border-[#3F3931] hover:bg-[#221F1B] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>{dailyCompleted ? 'Review Daily Challenge' : 'Take Daily Challenge'}</span>
            </button>
          </div>
        </div>

        {/* Right Readiness Ledger */}
        <div className="lg:col-span-5 rounded-xl border border-[#2E2A24] bg-[#1A1815] p-6 flex flex-col justify-between space-y-5">
          <div className="flex items-baseline justify-between gap-4">
            <div>
              <p className="text-xs text-[#A69E92]">Mastery Standing</p>
              <p className="font-display mt-1 text-2xl font-semibold text-[#F3EFE6] tabular-nums">
                Level {profile.level} <span className="text-base font-normal text-[#A69E92]">/ 50</span>
              </p>
            </div>
            <div className="text-right">
              <p className="text-xs text-[#A69E92]">Daily Streak</p>
              <p className="font-mono mt-1 text-xl font-semibold text-[#D99B26] tabular-nums">
                {profile.streakDays}d
              </p>
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between text-xs text-[#A69E92] mb-2">
              <span>Progress to Level {Math.min(50, profile.level + 1)}</span>
              <span className="font-mono tabular-nums text-[#F3EFE6]">
                {profile.masteryPointsInLevel} / {profile.masteryPointsRequired} pts
              </span>
            </div>
            <div
              className="h-2 w-full overflow-hidden rounded-full bg-[#221F1B]"
              role="progressbar"
              aria-valuenow={progressPct}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label="Level mastery progress"
            >
              <div
                className="h-full bg-[#D99B26] transition-[width] duration-300"
                style={{ width: `${progressPct}%` }}
              />
            </div>
            <p className="mt-2 text-xs text-[#A69E92]">
              {nextLockedMode
                ? `Next unlock: ${nextLockedMode.title} at Level ${nextLockedMode.unlockLevel}`
                : 'All six recall modes unlocked across Stages 1–5'}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-4 border-t border-[#2E2A24] pt-4 text-xs">
            <div>
              <span className="text-[#A69E92]">Targeted Remediation</span>
              <p className="mt-1 font-mono text-base font-medium text-[#F3EFE6] tabular-nums">
                {remediationQuestions.length} topics
              </p>
            </div>
            <div>
              <span className="text-[#A69E92]">Spaced Due Queue</span>
              <p className="mt-1 font-mono text-base font-medium text-[#F3EFE6] tabular-nums">
                {dueNowCount} due now
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Targeted Remediation Strip if incomplete/missed topics exist */}
      {remediationQuestions.length > 0 && (
        <section className="rounded-xl border border-[#E05A47]/40 bg-[#1A1815] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <p className="text-xs font-medium text-[#E05A47]">
              Targeted Remediation Active · {remediationQuestions.length} Concept
              {remediationQuestions.length > 1 ? 's' : ''} Need Retrieval Practice
            </p>
            <p className="text-sm text-[#F3EFE6]">
              Incomplete or missed prompts are prioritized automatically so weak memories consolidate before advancing.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onStartMode('blind', { remediationOnly: true })}
            className="inline-flex items-center gap-2 rounded-lg border border-[#E05A47]/50 bg-[#221F1B] px-4 py-2 text-xs font-semibold text-[#F3EFE6] hover:border-[#E05A47] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>Drill Weak Concepts</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </section>
      )}

      {/* Subject Filter Toolbar */}
      <section className="space-y-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl font-semibold text-[#F3EFE6]">
              Training Modes
            </h2>
            <p className="mt-1 text-sm text-[#A69E92]">
              Select a CS/SE curriculum focus and enter a closed-book retrieval session.
            </p>
          </div>

          <div
            className="flex flex-wrap items-center gap-1.5 rounded-lg border border-[#2E2A24] bg-[#1A1815] p-1"
            role="group"
            aria-label="Filter questions by Computer Science subject"
          >
            <button
              type="button"
              onClick={() => onSelectSubject('all')}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                selectedSubject === 'all'
                  ? 'bg-[#D99B26] text-[#11100E]'
                  : 'text-[#A69E92] hover:text-[#F3EFE6]'
              }`}
            >
              All CS & SE
            </button>
            {subjects.map((subj) => (
              <button
                key={subj}
                type="button"
                onClick={() => onSelectSubject(subj)}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  selectedSubject === subj
                    ? 'bg-[#D99B26] text-[#11100E]'
                    : 'text-[#A69E92] hover:text-[#F3EFE6]'
                }`}
              >
                {subj}
              </button>
            ))}
          </div>
        </div>

        {/* 6 Mode Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {GAME_MODES.map((mode) => {
            const unlocked = isModeUnlocked(mode.id, profile.level);
            return (
              <article
                key={mode.id}
                className={`rounded-xl border p-6 flex flex-col justify-between transition-colors ${
                  unlocked
                    ? 'border-[#2E2A24] bg-[#1A1815] hover:border-[#3F3931]'
                    : 'border-[#2E2A24]/70 bg-[#1A1815]/60'
                }`}
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2 text-xs text-[#A69E92]">
                    <span className="flex items-center gap-2">
                      {unlocked ? (
                        MODE_ICONS[mode.id]
                      ) : (
                        <Lock className="h-3.5 w-3.5 text-[#A69E92]" aria-hidden="true" />
                      )}
                      <span>{mode.code}</span>
                      <span aria-hidden="true">·</span>
                      <span>{mode.cognitiveFocus}</span>
                    </span>
                  </div>

                  <h3 className="text-lg font-semibold text-[#F3EFE6]">{mode.title}</h3>
                  <p className="text-sm leading-relaxed text-[#A69E92]">{mode.description}</p>
                </div>

                <div className="mt-6 pt-4 border-t border-[#2E2A24] flex items-center justify-between gap-4">
                  {unlocked ? (
                    <>
                      <span className="text-xs text-[#A69E92]">
                        {mode.id === 'delayed'
                          ? `${dueNowCount} due · ${dueItems.length} tracked`
                          : mode.subtitle}
                      </span>
                      <button
                        type="button"
                        onClick={() => onStartMode(mode.id)}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-[#221F1B] border border-[#3F3931] px-3.5 py-2 text-xs font-semibold text-[#F3EFE6] hover:border-[#D99B26] hover:text-[#D99B26] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <span>Enter</span>
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </>
                  ) : (
                    <div className="w-full flex items-center justify-between text-xs text-[#A69E92]">
                      <span>Unlocks at Level {mode.unlockLevel}</span>
                      <span className="font-mono tabular-nums">Stage {mode.unlockStage}</span>
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
};
