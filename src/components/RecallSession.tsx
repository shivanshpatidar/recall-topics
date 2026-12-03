import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Clock,
  EyeOff,
  Plus,
  X,
  XCircle,
} from 'lucide-react';
import {
  STRUCTURE_SECTION_META,
  offlineDeterministicEvaluator,
  recalculateWithSelfCheck,
} from '../services/evaluator';
import {
  getDisplayPrompt,
  getKeywordTargetForLevel,
  getReconstructionHintMode,
  getStageForLevel,
  getTimeLimitSeconds,
} from '../services/progression';
import { DueRetentionItem } from '../services/spacedScheduler';
import {
  EvaluationBreakdown,
  GameModeId,
  QuestionItem,
  StructureSectionKey,
} from '../types/arena';

interface RecallSessionProps {
  mode: GameModeId;
  questions: QuestionItem[];
  level: number;
  isDailyChallenge?: boolean;
  dueQueue?: DueRetentionItem[];
  simulatedDayOffset?: number;
  onAdvanceSimulatedDay?: (days: number) => void;
  onRecordAttempt: (
    question: QuestionItem,
    breakdown: EvaluationBreakdown,
    isDailyChallenge: boolean
  ) => void;
  onExit: () => void;
}

type RoundPhase = 'prompting' | 'review' | 'summary';

export const RecallSession: React.FC<RecallSessionProps> = ({
  mode,
  questions,
  level,
  isDailyChallenge = false,
  dueQueue = [],
  simulatedDayOffset = 0,
  onAdvanceSimulatedDay,
  onRecordAttempt,
  onExit,
}) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [phase, setPhase] = useState<RoundPhase>('prompting');
  const [freeAnswer, setFreeAnswer] = useState('');
  const [keywordInput, setKeywordInput] = useState('');
  const [enteredKeywords, setEnteredKeywords] = useState<string[]>([]);
  const [sectionAnswers, setSectionAnswers] = useState<
    Partial<Record<StructureSectionKey, string>>
  >({});

  const [breakdown, setBreakdown] = useState<EvaluationBreakdown | null>(null);
  const [confirmedKeywords, setConfirmedKeywords] = useState<Set<string>>(new Set());
  const [confirmedSections, setConfirmedSections] = useState<Set<StructureSectionKey>>(
    new Set()
  );
  const [sessionBreakdowns, setSessionBreakdowns] = useState<EvaluationBreakdown[]>([]);

  const currentQuestion = questions[currentIndex];
  const stage = getStageForLevel(level);
  const hintMode = getReconstructionHintMode(level);

  const timeLimitSeconds = useMemo(() => {
    if (!currentQuestion) return undefined;
    return getTimeLimitSeconds(mode, level, currentQuestion.marks);
  }, [currentQuestion, mode, level]);

  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    if (phase !== 'prompting' || !currentQuestion) return;
    setElapsedSeconds(0);
    timerRef.current = window.setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => {
      if (timerRef.current !== null) window.clearInterval(timerRef.current);
    };
  }, [phase, currentIndex, currentQuestion]);

  // Auto-submit when strict countdown expires in Rapid Recall or timed upper stages
  useEffect(() => {
    if (
      phase === 'prompting' &&
      timeLimitSeconds !== undefined &&
      elapsedSeconds >= timeLimitSeconds
    ) {
      handleSubmit(true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [elapsedSeconds, timeLimitSeconds, phase]);

  if (!currentQuestion) {
    return (
      <div className="mx-auto max-w-[900px] px-6 py-12">
        <div className="rounded-xl border border-[#2E2A24] bg-[#1A1815] p-8 text-center space-y-4">
          <h2 className="font-display text-2xl font-semibold text-[#F3EFE6]">
            {mode === 'delayed'
              ? 'No Spaced Recall Cards Due Right Now'
              : 'No Matching Questions Found'}
          </h2>
          <p className="mx-auto max-w-lg text-sm leading-relaxed text-[#A69E92]">
            {mode === 'delayed'
              ? 'Complete Blind, Keyword, or Reconstruction sessions first to schedule cards onto the 1d, 3d, 7d, and 14d retention ladder—or advance the review clock below to test scheduled items.'
              : 'Add questions in Note Studio or choose All CS & SE in the Arena.'}
          </p>
          {mode === 'delayed' && dueQueue.length > 0 && onAdvanceSimulatedDay && (
            <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => onAdvanceSimulatedDay(1)}
                className="rounded-lg bg-[#D99B26] px-4 py-2 text-xs font-semibold text-[#11100E] hover:bg-[#E5AC3B] cursor-pointer"
              >
                Advance Review Clock +1 Day
              </button>
              <button
                type="button"
                onClick={() => onAdvanceSimulatedDay(3)}
                className="rounded-lg border border-[#3F3931] bg-[#221F1B] px-4 py-2 text-xs font-medium text-[#F3EFE6] hover:border-[#D99B26] cursor-pointer"
              >
                +3 Days
              </button>
            </div>
          )}
          <div className="pt-2">
            <button
              type="button"
              onClick={onExit}
              className="inline-flex items-center gap-2 rounded-lg border border-[#2E2A24] px-4 py-2 text-xs font-medium text-[#F3EFE6] hover:bg-[#221F1B] cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Return to Arena</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  const promptText = getDisplayPrompt(currentQuestion, level);
  const keywordTarget = getKeywordTargetForLevel(level, currentQuestion.keywords.length);
  const remainingSeconds =
    timeLimitSeconds !== undefined ? Math.max(0, timeLimitSeconds - elapsedSeconds) : null;
  const isUrgent = remainingSeconds !== null && remainingSeconds <= 15;

  const addKeywordToken = (raw: string) => {
    const parts = raw
      .split(/[,\n]/)
      .map((s) => s.trim())
      .filter((s) => s.length > 0);
    if (parts.length === 0) return;
    setEnteredKeywords((prev) => {
      const existingLower = new Set(prev.map((p) => p.toLowerCase()));
      const next = [...prev];
      for (const p of parts) {
        if (!existingLower.has(p.toLowerCase())) {
          existingLower.add(p.toLowerCase());
          next.push(p);
        }
      }
      return next;
    });
    setKeywordInput('');
  };

  const handleSubmit = (timedOut = false) => {
    if (timerRef.current !== null) window.clearInterval(timerRef.current);

    let result: EvaluationBreakdown;
    if (mode === 'reconstruction') {
      result = offlineDeterministicEvaluator.evaluateStructuredRecall(
        currentQuestion,
        sectionAnswers,
        elapsedSeconds,
        timeLimitSeconds,
        timedOut
      );
    } else if (mode === 'keyword') {
      const pending = keywordInput.trim()
        ? [...enteredKeywords, keywordInput.trim()]
        : enteredKeywords;
      result = offlineDeterministicEvaluator.evaluateFreeRecall(
        currentQuestion,
        pending.join(', '),
        mode,
        elapsedSeconds,
        timeLimitSeconds,
        timedOut
      );
    } else {
      result = offlineDeterministicEvaluator.evaluateFreeRecall(
        currentQuestion,
        freeAnswer,
        mode,
        elapsedSeconds,
        timeLimitSeconds,
        timedOut
      );
    }

    setConfirmedKeywords(new Set());
    setConfirmedSections(new Set());
    setBreakdown(result);
    setPhase('review');
  };

  const toggleSelfConfirmKeyword = (term: string) => {
    if (!breakdown) return;
    const next = new Set(confirmedKeywords);
    if (next.has(term)) next.delete(term);
    else next.add(term);
    setConfirmedKeywords(next);
    setBreakdown(
      recalculateWithSelfCheck(currentQuestion, breakdown, next, confirmedSections, true)
    );
  };

  const toggleSelfConfirmSection = (key: StructureSectionKey) => {
    if (!breakdown) return;
    const next = new Set(confirmedSections);
    if (next.has(key)) next.delete(key);
    else next.add(key);
    setConfirmedSections(next);
    setBreakdown(
      recalculateWithSelfCheck(currentQuestion, breakdown, confirmedKeywords, next, true)
    );
  };

  const handleFinalizeQuestion = () => {
    if (!breakdown) return;
    const finalized: EvaluationBreakdown = {
      ...breakdown,
      selfCheckCompleted: true,
    };
    onRecordAttempt(currentQuestion, finalized, isDailyChallenge);
    const updatedList = [...sessionBreakdowns, finalized];
    setSessionBreakdowns(updatedList);

    if (currentIndex + 1 < questions.length) {
      setCurrentIndex(currentIndex + 1);
      setFreeAnswer('');
      setKeywordInput('');
      setEnteredKeywords([]);
      setSectionAnswers({});
      setBreakdown(null);
      setConfirmedKeywords(new Set());
      setConfirmedSections(new Set());
      setPhase('prompting');
    } else {
      setPhase('summary');
    }
  };

  const formatSeconds = (sec: number) => {
    const mins = Math.floor(sec / 60);
    const rem = sec % 60;
    return `${mins}:${String(rem).padStart(2, '0')}`;
  };

  const modeTitle =
    mode === 'blind'
      ? 'Mode A · Blind Recall'
      : mode === 'keyword'
        ? 'Mode B · Keyword Recall'
        : mode === 'reconstruction'
          ? 'Mode C · Answer Reconstruction'
          : mode === 'rapid'
            ? 'Mode D · Rapid Recall'
            : 'Mode F · Delayed Recall';

  // Summary View
  if (phase === 'summary') {
    const avgAccuracy = Math.round(
      sessionBreakdowns.reduce((s, b) => s + b.recallAccuracy, 0) /
        Math.max(1, sessionBreakdowns.length)
    );
    const avgCompleteness = Math.round(
      sessionBreakdowns.reduce((s, b) => s + b.completeness, 0) /
        Math.max(1, sessionBreakdowns.length)
    );
    const totalMastery = sessionBreakdowns.reduce((s, b) => s + b.masteryDelta, 0);
    const avgTime = Math.round(
      sessionBreakdowns.reduce((s, b) => s + b.retrievalTimeSeconds, 0) /
        Math.max(1, sessionBreakdowns.length)
    );

    return (
      <div className="mx-auto max-w-[960px] px-6 py-10 space-y-8">
        <div className="rounded-xl border border-[#2E2A24] bg-[#1A1815] p-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#2E2A24] pb-6">
            <div>
              <p className="text-xs text-[#A69E92]">
                {isDailyChallenge ? 'Daily Challenge Report' : `${modeTitle} · Session Report`}
              </p>
              <h1 className="font-display mt-1 text-3xl font-semibold text-[#F3EFE6]">
                Retrieval Complete
              </h1>
            </div>
            <div className="text-left sm:text-right">
              <p className="text-xs text-[#A69E92]">Mastery Earned</p>
              <p className="font-mono mt-1 text-2xl font-semibold text-[#D99B26] tabular-nums">
                +{totalMastery} pts
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-6">
            <div>
              <p className="text-xs text-[#A69E92]">Recall Accuracy</p>
              <p className="font-mono mt-1 text-2xl font-semibold text-[#F3EFE6] tabular-nums">
                {avgAccuracy}%
              </p>
            </div>
            <div>
              <p className="text-xs text-[#A69E92]">Answer Completeness</p>
              <p className="font-mono mt-1 text-2xl font-semibold text-[#F3EFE6] tabular-nums">
                {avgCompleteness}%
              </p>
            </div>
            <div>
              <p className="text-xs text-[#A69E92]">Avg Retrieval Time</p>
              <p className="font-mono mt-1 text-2xl font-semibold text-[#F3EFE6] tabular-nums">
                {avgTime}s
              </p>
            </div>
            <div>
              <p className="text-xs text-[#A69E92]">Prompts Completed</p>
              <p className="font-mono mt-1 text-2xl font-semibold text-[#F3EFE6] tabular-nums">
                {sessionBreakdowns.length}
              </p>
            </div>
          </div>

          <div className="border-t border-[#2E2A24] pt-6 space-y-3">
            <h2 className="text-sm font-semibold text-[#F3EFE6]">Question Breakdown</h2>
            <div className="divide-y divide-[#2E2A24]">
              {sessionBreakdowns.map((item, idx) => {
                const q = questions[idx];
                return (
                  <div
                    key={`${item.questionId}-${idx}`}
                    className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-sm"
                  >
                    <div>
                      <p className="font-medium text-[#F3EFE6]">{q?.prompt}</p>
                      <p className="text-xs text-[#A69E92]">
                        {q?.subject} · {q?.chapter}
                      </p>
                    </div>
                    <div className="flex items-center gap-4 shrink-0 font-mono text-xs tabular-nums">
                      <span className="text-[#A69E92]">{item.retrievalTimeSeconds}s</span>
                      <span
                        className={
                          item.outcome === 'recalled'
                            ? 'text-[#38A169]'
                            : item.outcome === 'partial'
                              ? 'text-[#D99B26]'
                              : 'text-[#E05A47]'
                        }
                      >
                        {item.outcome === 'recalled'
                          ? `Recalled (${item.compositeScore}%)`
                          : item.outcome === 'partial'
                            ? `Partial (${item.compositeScore}%)`
                            : `Remediation (${item.compositeScore}%)`}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <button
              type="button"
              onClick={onExit}
              className="rounded-lg bg-[#D99B26] px-5 py-2.5 text-sm font-semibold text-[#11100E] hover:bg-[#E5AC3B] transition-colors cursor-pointer"
            >
              Return to Arena
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1200px] px-6 py-8 space-y-6">
      {/* Session Header Strip */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#2E2A24] pb-4">
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={onExit}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#A69E92] hover:text-[#F3EFE6] cursor-pointer"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Exit Session</span>
          </button>
          <span className="text-[#2E2A24]" aria-hidden="true">
            |
          </span>
          <div className="text-xs text-[#A69E92]">
            <span>{isDailyChallenge ? 'Daily Challenge' : modeTitle}</span>
            <span aria-hidden="true"> · </span>
            <span className="font-mono tabular-nums text-[#F3EFE6]">
              Question {currentIndex + 1} of {questions.length}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-5">
          {mode === 'delayed' && onAdvanceSimulatedDay && (
            <div className="flex items-center gap-2 text-xs text-[#A69E92]">
              <span className="font-mono tabular-nums">Clock: +{simulatedDayOffset}d</span>
              <button
                type="button"
                onClick={() => onAdvanceSimulatedDay(1)}
                className="rounded border border-[#2E2A24] px-2 py-1 text-xs text-[#F3EFE6] hover:border-[#D99B26] cursor-pointer"
              >
                +1d
              </button>
            </div>
          )}

          <div
            className={`flex items-center gap-2 font-mono text-sm tabular-nums ${
              isUrgent ? 'text-[#E05A47]' : 'text-[#F3EFE6]'
            }`}
          >
            <Clock className="h-4 w-4" aria-hidden="true" />
            <span>
              {remainingSeconds !== null
                ? `${formatSeconds(remainingSeconds)} left`
                : `${formatSeconds(elapsedSeconds)} elapsed`}
            </span>
          </div>
        </div>
      </div>

      {/* Main Two-Zone Workspace */}
      {phase === 'prompting' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left 70% Writing Desk */}
          <div className="lg:col-span-8 space-y-6">
            <div className="rounded-xl border border-[#2E2A24] bg-[#1A1815] p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#A69E92]">
                <span>
                  {currentQuestion.subject} · {currentQuestion.chapter} · {currentQuestion.marks}{' '}
                  Marks
                </span>
                <span className="inline-flex items-center gap-1.5 text-[#D99B26]">
                  <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Notes Hidden</span>
                </span>
              </div>

              <h1 className="font-display text-2xl sm:text-3xl font-semibold leading-snug text-[#F3EFE6]">
                {promptText}
              </h1>

              {level >= 31 && currentQuestion.examAltPrompt && (
                <p className="text-xs text-[#A69E92]">
                  Stage {stage.id} Exam Phrasing: Decode the prompt without standard textbook cues.
                </p>
              )}
            </div>

            {/* Mode-Specific Input Canvas */}
            {mode === 'keyword' ? (
              <div className="rounded-xl border border-[#2E2A24] bg-[#1A1815] p-6 space-y-5">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-sm font-semibold text-[#F3EFE6]">
                      Retrieve Essential Keywords
                    </h2>
                    <p className="text-xs text-[#A69E92]">
                      Target for Level {level}: recall at least {keywordTarget} technical terms or invariants.
                    </p>
                  </div>
                  <span className="font-mono text-sm font-medium text-[#D99B26] tabular-nums">
                    {enteredKeywords.length} / {keywordTarget}
                  </span>
                </div>

                <div className="flex gap-2">
                  <input
                    type="text"
                    value={keywordInput}
                    onChange={(e) => setKeywordInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        addKeywordToken(keywordInput);
                      }
                    }}
                    placeholder="Type a keyword or phrase and press Enter (comma-separated supported)..."
                    className="flex-1 rounded-lg border border-[#2E2A24] bg-[#11100E] px-4 py-2.5 text-sm text-[#F3EFE6] placeholder:text-[#A69E92]/60 focus:border-[#D99B26] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => addKeywordToken(keywordInput)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#3F3931] bg-[#221F1B] px-4 py-2.5 text-xs font-semibold text-[#F3EFE6] hover:border-[#D99B26] cursor-pointer"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>Add</span>
                  </button>
                </div>

                {enteredKeywords.length > 0 ? (
                  <div className="flex flex-wrap gap-2">
                    {enteredKeywords.map((kw) => (
                      <span
                        key={kw}
                        className="inline-flex items-center gap-2 rounded-md border border-[#3F3931] bg-[#221F1B] px-3 py-1.5 text-xs text-[#F3EFE6]"
                      >
                        <span>{kw}</span>
                        <button
                          type="button"
                          onClick={() =>
                            setEnteredKeywords((prev) => prev.filter((item) => item !== kw))
                          }
                          aria-label={`Remove ${kw}`}
                          className="text-[#A69E92] hover:text-[#E05A47] cursor-pointer"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </span>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-[#A69E92]">
                    No keywords entered yet. Retrieve core concepts before revealing the answer.
                  </p>
                )}
              </div>
            ) : mode === 'reconstruction' ? (
              <div className="space-y-4">
                <div className="flex items-center justify-between text-xs text-[#A69E92]">
                  <span>7-Part Structured Reconstruction</span>
                  <span>
                    Hint Scaffold:{' '}
                    {hintMode === 'guided'
                      ? 'Guided Prompts'
                      : hintMode === 'minimal'
                        ? 'Minimal Cues'
                        : 'Independent (No Hints)'}
                  </span>
                </div>

                {STRUCTURE_SECTION_META.map((sec) => {
                  const expectedVal = currentQuestion.structure[sec.key];
                  if (!expectedVal || (Array.isArray(expectedVal) && expectedVal.length === 0)) {
                    return null;
                  }
                  const expectedText = Array.isArray(expectedVal)
                    ? expectedVal.join(' ')
                    : expectedVal;
                  const cueHint =
                    hintMode === 'guided'
                      ? `Aim for ~${Array.isArray(expectedVal) ? expectedVal.length : 1} concrete point(s) mentioning terms like "${currentQuestion.keywords[0]?.term ?? ''}".`
                      : hintMode === 'minimal'
                        ? `Target length: ~${expectedText.split(/\s+/).length} words`
                        : undefined;

                  return (
                    <div
                      key={sec.key}
                      className="rounded-xl border border-[#2E2A24] bg-[#1A1815] p-4 space-y-2"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <label
                          htmlFor={`sec-${sec.key}`}
                          className="text-sm font-semibold text-[#F3EFE6]"
                        >
                          {sec.label}
                        </label>
                        {cueHint && <span className="text-xs text-[#A69E92]">{cueHint}</span>}
                      </div>
                      <textarea
                        id={`sec-${sec.key}`}
                        rows={sec.key === 'diagramOrFormula' ? 2 : 3}
                        value={sectionAnswers[sec.key] ?? ''}
                        onChange={(e) =>
                          setSectionAnswers((prev) => ({ ...prev, [sec.key]: e.target.value }))
                        }
                        placeholder={hintMode === 'none' ? 'Write from closed-book memory...' : sec.placeholder}
                        className={`w-full rounded-lg border border-[#2E2A24] bg-[#11100E] px-3.5 py-2.5 text-sm text-[#F3EFE6] placeholder:text-[#A69E92]/50 focus:border-[#D99B26] focus:outline-none ${
                          sec.key === 'diagramOrFormula' ? 'font-mono' : ''
                        }`}
                      />
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="rounded-xl border border-[#2E2A24] bg-[#1A1815] p-6 space-y-4">
                <div className="flex items-center justify-between text-xs text-[#A69E92]">
                  <label htmlFor="free-recall-input" className="font-medium text-[#F3EFE6]">
                    Your Closed-Book Answer
                  </label>
                  <span className="font-mono tabular-nums">
                    {freeAnswer.trim() ? freeAnswer.trim().split(/\s+/).length : 0} words
                  </span>
                </div>
                <textarea
                  id="free-recall-input"
                  rows={mode === 'rapid' ? 6 : 10}
                  value={freeAnswer}
                  onChange={(e) => setFreeAnswer(e.target.value)}
                  onKeyDown={(e) => {
                    if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
                      e.preventDefault();
                      handleSubmit(false);
                    }
                  }}
                  placeholder="Write everything you can recall: formal definition, mechanism steps, invariants, trade-offs, and formulas..."
                  className="w-full rounded-lg border border-[#2E2A24] bg-[#11100E] p-4 text-sm leading-relaxed text-[#F3EFE6] placeholder:text-[#A69E92]/50 focus:border-[#D99B26] focus:outline-none"
                />
                <div className="flex items-center justify-between text-xs text-[#A69E92]">
                  <span>Tip: Press Ctrl/Cmd + Enter to submit when finished.</span>
                  <span>No notes or multiple-choice cues</span>
                </div>
              </div>
            )}

            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => handleSubmit(false)}
                className="inline-flex items-center gap-2 rounded-lg bg-[#D99B26] px-6 py-2.5 text-sm font-semibold text-[#11100E] hover:bg-[#E5AC3B] transition-colors cursor-pointer"
              >
                <span>Submit & Reveal Model Answer</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Right 30% Protocol & Stage Guidance */}
          <aside className="lg:col-span-4 rounded-xl border border-[#2E2A24] bg-[#1A1815] p-6 space-y-5">
            <div>
              <p className="text-xs text-[#A69E92]">Retrieval Protocol</p>
              <h3 className="mt-1 text-base font-semibold text-[#F3EFE6]">
                Stage {stage.id}: {stage.name}
              </h3>
            </div>

            <div className="space-y-2.5 border-t border-[#2E2A24] pt-4 text-xs text-[#A69E92]">
              <p className="font-medium text-[#F3EFE6]">Scoring Weights</p>
              <div className="flex justify-between">
                <span>Recall Accuracy</span>
                <span className="font-mono text-[#F3EFE6] tabular-nums">40%</span>
              </div>
              <div className="flex justify-between">
                <span>Keyword Coverage</span>
                <span className="font-mono text-[#F3EFE6] tabular-nums">30%</span>
              </div>
              <div className="flex justify-between">
                <span>Answer Completeness</span>
                <span className="font-mono text-[#F3EFE6] tabular-nums">20%</span>
              </div>
              <div className="flex justify-between">
                <span>Structure Organization</span>
                <span className="font-mono text-[#F3EFE6] tabular-nums">10%</span>
              </div>
            </div>

            <div className="border-t border-[#2E2A24] pt-4 text-xs leading-relaxed text-[#A69E92]">
              Speed never replaces accuracy. Take the moment needed to articulate invariants cleanly before submitting.
            </div>
          </aside>
        </div>
      ) : (
        /* Review & Self-Check Confirmation View */
        breakdown && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left Model Answer & Structure Breakdown */}
            <div className="lg:col-span-7 space-y-6">
              <div className="rounded-xl border border-[#2E2A24] bg-[#1A1815] p-6 space-y-4">
                <div className="flex items-center justify-between text-xs text-[#A69E92]">
                  <span>Model Answer Revealed</span>
                  <span>
                    {currentQuestion.subject} · {currentQuestion.marks} Marks
                  </span>
                </div>
                <h2 className="font-display text-xl font-semibold text-[#F3EFE6]">
                  {promptText}
                </h2>
                <p className="text-sm leading-relaxed text-[#F3EFE6]/90">
                  {currentQuestion.modelAnswer}
                </p>

                {currentQuestion.structure.diagramOrFormula && (
                  <div className="rounded-lg border border-[#2E2A24] bg-[#11100E] p-3.5">
                    <p className="text-xs text-[#A69E92] mb-1">Key Formula / Diagram</p>
                    <p className="font-mono text-xs text-[#D99B26] overflow-x-auto">
                      {currentQuestion.structure.diagramOrFormula}
                    </p>
                  </div>
                )}

                <div className="border-t border-[#2E2A24] pt-4">
                  <p className="text-xs font-medium text-[#D99B26]">Core Takeaway</p>
                  <p className="mt-1 text-sm text-[#A69E92]">{currentQuestion.keyTakeaway}</p>
                </div>
              </div>

              {/* Structured Reference Points */}
              <div className="rounded-xl border border-[#2E2A24] bg-[#1A1815] p-6 space-y-4">
                <h3 className="text-sm font-semibold text-[#F3EFE6]">
                  Structured Rubric Comparison & Self-Check
                </h3>
                <p className="text-xs text-[#A69E92]">
                  If you expressed a point accurately using different wording, mark it confirmed so your mastery reflects genuine understanding.
                </p>

                <div className="divide-y divide-[#2E2A24]">
                  {breakdown.sectionResults.map((sec) => {
                    const isCovered = sec.autoScore >= 55 || sec.selfConfirmed;
                    return (
                      <div key={sec.key} className="py-3.5 space-y-2">
                        <div className="flex items-center justify-between gap-3">
                          <span className="text-xs font-semibold text-[#F3EFE6]">
                            {sec.label}
                          </span>
                          <div className="flex items-center gap-3">
                            <span
                              className={`inline-flex items-center gap-1 text-xs font-medium ${
                                isCovered ? 'text-[#38A169]' : 'text-[#A69E92]'
                              }`}
                            >
                              {isCovered ? (
                                <>
                                  <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                                  <span>Covered</span>
                                </>
                              ) : (
                                <>
                                  <AlertCircle className="h-3.5 w-3.5 text-[#D99B26]" aria-hidden="true" />
                                  <span>Missing / Partial</span>
                                </>
                              )}
                            </span>
                            {sec.autoScore < 75 && (
                              <button
                                type="button"
                                onClick={() => toggleSelfConfirmSection(sec.key)}
                                className={`rounded px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer ${
                                  sec.selfConfirmed
                                    ? 'bg-[#38A169]/20 text-[#38A169] border border-[#38A169]/50'
                                    : 'border border-[#3F3931] text-[#A69E92] hover:text-[#F3EFE6]'
                                }`}
                              >
                                {sec.selfConfirmed ? 'Confirmed' : 'Mark Covered'}
                              </button>
                            )}
                          </div>
                        </div>
                        <p className="text-xs leading-relaxed text-[#A69E92]">
                          {sec.expectedSummary}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Right Scoring & Keyword Audit */}
            <div className="lg:col-span-5 space-y-6">
              <div className="rounded-xl border border-[#2E2A24] bg-[#1A1815] p-6 space-y-5">
                <div className="flex items-center justify-between border-b border-[#2E2A24] pb-4">
                  <div>
                    <p className="text-xs text-[#A69E92]">Composite Recall</p>
                    <p className="font-mono mt-1 text-3xl font-semibold text-[#F3EFE6] tabular-nums">
                      {breakdown.compositeScore}%
                    </p>
                  </div>
                  <div className="text-right">
                    <span
                      className={`inline-flex items-center gap-1.5 text-sm font-semibold ${
                        breakdown.outcome === 'recalled'
                          ? 'text-[#38A169]'
                          : breakdown.outcome === 'partial'
                            ? 'text-[#D99B26]'
                            : 'text-[#E05A47]'
                      }`}
                    >
                      {breakdown.outcome === 'recalled' ? (
                        <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                      ) : breakdown.outcome === 'partial' ? (
                        <AlertCircle className="h-4 w-4" aria-hidden="true" />
                      ) : (
                        <XCircle className="h-4 w-4" aria-hidden="true" />
                      )}
                      <span>
                        {breakdown.outcome === 'recalled'
                          ? 'Recalled'
                          : breakdown.outcome === 'partial'
                            ? 'Partial Recall'
                            : 'Needs Remediation'}
                      </span>
                    </span>
                    <p className="font-mono mt-1 text-xs text-[#D99B26] tabular-nums">
                      +{breakdown.masteryDelta} mastery pts
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 text-xs">
                  <div>
                    <span className="text-[#A69E92]">Recall Accuracy</span>
                    <p className="font-mono mt-1 text-base font-medium text-[#F3EFE6] tabular-nums">
                      {breakdown.recallAccuracy}%
                    </p>
                  </div>
                  <div>
                    <span className="text-[#A69E92]">Keyword Hit Rate</span>
                    <p className="font-mono mt-1 text-base font-medium text-[#F3EFE6] tabular-nums">
                      {breakdown.keywordCoverage}%
                    </p>
                  </div>
                  <div>
                    <span className="text-[#A69E92]">Completeness</span>
                    <p className="font-mono mt-1 text-base font-medium text-[#F3EFE6] tabular-nums">
                      {breakdown.completeness}%
                    </p>
                  </div>
                  <div>
                    <span className="text-[#A69E92]">Retrieval Time</span>
                    <p className="font-mono mt-1 text-base font-medium text-[#F3EFE6] tabular-nums">
                      {breakdown.retrievalTimeSeconds}s
                    </p>
                  </div>
                </div>

                {/* Keyword Audit */}
                <div className="border-t border-[#2E2A24] pt-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-semibold text-[#F3EFE6]">
                      Keyword Match Audit
                    </h3>
                    <span className="text-xs text-[#A69E92]">Tap missed term if paraphrased</span>
                  </div>
                  <div className="space-y-2">
                    {breakdown.keywordResults.map((kw) => {
                      const hit = kw.matched || kw.selfConfirmed;
                      return (
                        <div
                          key={kw.term}
                          className="flex items-center justify-between rounded-lg border border-[#2E2A24] bg-[#11100E] px-3 py-2 text-xs"
                        >
                          <span className="flex items-center gap-2 text-[#F3EFE6]">
                            {hit ? (
                              <CheckCircle2
                                className="h-3.5 w-3.5 text-[#38A169]"
                                aria-hidden="true"
                              />
                            ) : (
                              <XCircle
                                className="h-3.5 w-3.5 text-[#E05A47]"
                                aria-hidden="true"
                              />
                            )}
                            <span>{kw.term}</span>
                          </span>

                          {kw.matched ? (
                            <span className="text-[#38A169]">Matched</span>
                          ) : (
                            <button
                              type="button"
                              onClick={() => toggleSelfConfirmKeyword(kw.term)}
                              className={`rounded px-2 py-0.5 font-medium cursor-pointer ${
                                kw.selfConfirmed
                                  ? 'bg-[#38A169]/20 text-[#38A169]'
                                  : 'text-[#A69E92] hover:text-[#F3EFE6]'
                              }`}
                            >
                              {kw.selfConfirmed ? 'Self-Confirmed' : 'I Recalled Idea'}
                            </button>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="border-t border-[#2E2A24] pt-4 space-y-3">
                  <p className="text-xs text-[#A69E92]">
                    {breakdown.outcome === 'recalled'
                      ? 'Scheduled for spaced retention review (1d -> 3d -> 7d -> 14d ladder).'
                      : 'Queued for targeted remediation and shorter-interval re-testing.'}
                  </p>
                  <button
                    type="button"
                    onClick={handleFinalizeQuestion}
                    className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-[#D99B26] px-5 py-2.5 text-sm font-semibold text-[#11100E] hover:bg-[#E5AC3B] transition-colors cursor-pointer"
                  >
                    <span>
                      {currentIndex + 1 < questions.length
                        ? 'Save & Next Prompt'
                        : 'Save & View Session Report'}
                    </span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </div>

              {/* Student's Submitted Response */}
              <div className="rounded-xl border border-[#2E2A24] bg-[#1A1815] p-5 space-y-2">
                <p className="text-xs font-medium text-[#A69E92]">Your Submitted Response</p>
                <p className="whitespace-pre-wrap text-xs leading-relaxed text-[#F3EFE6]/80">
                  {breakdown.userResponse || 'No answer entered before submission.'}
                </p>
              </div>
            </div>
          </div>
        )
      )}
    </div>
  );
};
