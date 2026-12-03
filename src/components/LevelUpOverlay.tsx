import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Award, ArrowUpRight, LockOpen, X } from 'lucide-react';
import { BADGE_DEFINITIONS, GAME_MODES } from '../data/csQuestionBank';
import { LevelUpEvent, getStageForLevel } from '../services/progression';

interface LevelUpOverlayProps {
  levelUpEvent: LevelUpEvent | null;
  newBadges: string[];
  onDismiss: () => void;
}

export const LevelUpOverlay: React.FC<LevelUpOverlayProps> = ({
  levelUpEvent,
  newBadges,
  onDismiss,
}) => {
  const isOpen = Boolean(levelUpEvent || newBadges.length > 0);
  const stage = levelUpEvent ? getStageForLevel(levelUpEvent.newLevel) : null;
  const unlockedModes = levelUpEvent
    ? GAME_MODES.filter((m) => levelUpEvent.newlyUnlockedModes.includes(m.id))
    : [];
  const badgeObjs = BADGE_DEFINITIONS.filter((b) => newBadges.includes(b.id));

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 px-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="milestone-dialog-title"
        >
          <motion.div
            initial={{ opacity: 0, transform: 'translateY(14px) scale(0.97)' }}
            animate={{ opacity: 1, transform: 'translateY(0px) scale(1)' }}
            exit={{ opacity: 0, transform: 'translateY(8px) scale(0.98)' }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="w-full max-w-lg rounded-xl border border-[#3F3931] bg-[#1A1815] p-6 shadow-2xl"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="font-mono text-xs uppercase tracking-wider text-[#D99B26]">
                  {levelUpEvent ? 'Mastery Advancement' : 'Achievement Unlocked'}
                </p>
                <h2
                  id="milestone-dialog-title"
                  className="font-display mt-1 text-2xl font-semibold text-[#F3EFE6]"
                >
                  {levelUpEvent
                    ? `Level ${levelUpEvent.newLevel} Reached`
                    : 'New Academic Distinction'}
                </h2>
              </div>
              <button
                type="button"
                onClick={onDismiss}
                aria-label="Close milestone dialog"
                className="rounded-lg p-1.5 text-[#A69E92] hover:bg-[#221F1B] hover:text-[#F3EFE6] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {levelUpEvent && stage && (
              <div className="mt-5 border-t border-[#2E2A24] pt-4">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-[#A69E92]">Current Stage</span>
                  <span className="font-medium text-[#F3EFE6]">
                    Stage {stage.id} · {stage.name}
                  </span>
                </div>
                <p className="mt-2 text-sm leading-relaxed text-[#A69E92]">{stage.summary}</p>
              </div>
            )}

            {unlockedModes.length > 0 && (
              <div className="mt-5 border-t border-[#2E2A24] pt-4">
                <p className="text-xs font-medium text-[#D99B26] flex items-center gap-1.5">
                  <LockOpen className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>New Game Mode Unlocked</span>
                </p>
                <div className="mt-3 space-y-3">
                  {unlockedModes.map((mode) => (
                    <div
                      key={mode.id}
                      className="rounded-lg border border-[#D99B26]/40 bg-[#221F1B] p-3.5"
                    >
                      <div className="flex items-center justify-between text-xs text-[#A69E92]">
                        <span>{mode.code}</span>
                        <span>{mode.cognitiveFocus}</span>
                      </div>
                      <p className="mt-1 text-sm font-semibold text-[#F3EFE6]">{mode.title}</p>
                      <p className="mt-1 text-xs leading-relaxed text-[#A69E92]">
                        {mode.description}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {badgeObjs.length > 0 && (
              <div className="mt-5 border-t border-[#2E2A24] pt-4">
                <p className="text-xs font-medium text-[#F3EFE6] flex items-center gap-1.5">
                  <Award className="h-3.5 w-3.5 text-[#D99B26]" aria-hidden="true" />
                  <span>Earned Seals</span>
                </p>
                <div className="mt-3 space-y-2.5">
                  {badgeObjs.map((badge) => (
                    <div
                      key={badge.id}
                      className="flex items-start gap-3 rounded-lg border border-[#2E2A24] bg-[#221F1B] p-3"
                    >
                      <svg
                        viewBox="0 0 32 32"
                        className="h-8 w-8 shrink-0 text-[#D99B26]"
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
                          fill="currentColor"
                          fillOpacity="0.25"
                          stroke="currentColor"
                          strokeWidth="1.2"
                        />
                      </svg>
                      <div>
                        <p className="text-sm font-medium text-[#F3EFE6]">{badge.title}</p>
                        <p className="text-xs text-[#A69E92]">{badge.criteria}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="mt-6 flex justify-end">
              <button
                type="button"
                onClick={onDismiss}
                className="inline-flex items-center gap-2 rounded-lg bg-[#D99B26] px-5 py-2.5 text-sm font-semibold text-[#11100E] hover:bg-[#E5AC3B] transition-colors cursor-pointer"
              >
                <span>Continue Training</span>
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
