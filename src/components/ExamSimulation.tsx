import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Clock,
  FileCheck2,
  XCircle,
} from 'lucide-react';
import { offlineDeterministicEvaluator, recalculateWithSelfCheck } from '../services/evaluator';
import { getDisplayPrompt } from '../services/progression';
import {
  EvaluationBreakdown,
  ExamPaperSummary,
  QuestionItem,
} from '../types/arena';

interface ExamSimulationProps {
  questions: QuestionItem[];
  level: number;
  onCompleteExam: (
    summary: ExamPaperSummary,
    breakdowns: Array<{ question: QuestionItem; breakdown: EvaluationBreakdown }>
  ) => void;
  onExit: () => void;
}

type ExamPhase = 'writing' | 'selfcheck' | 'report';

export const ExamSimulation: React.FC<ExamSimulationProps> = ({
  questions,
  level,
  onCompleteExam,
  onExit,
}) => {
  const totalMarks = useMemo(
    () => questions.reduce((sum, q) => sum + q.marks, 0),
    [questions]
  );
  // Realistic university exam pacing: ~50s per mark, minimum 8 minutes
  const totalTimeLimit = Math.max(480, totalMarks * 45);

  const [phase, setPhase] = useState<ExamPhase>('writing');
  const [activeIdx, setActiveIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [breakdowns, setBreakdowns] = useState<EvaluationBreakdown[]>([]);
  const [selfConfirmedMap, setSelfConfirmedMap] = useState<Record<string, Set<string>>>({});
  const [finalSummary, setFinalSummary] = useState<ExamPaperSummary | null>(null);

  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    if (phase !== 'writing') return;
    timerRef.current = window.setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => {
      if (timerRef.current !== null) window.clearInterval(timerRef.current);
    };
  }, [phase]);

  useEffect(() => {
    if (phase === 'writing' && elapsedSeconds >= totalTimeLimit) {
      handleSubmitPaper(true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [elapsedSeconds, totalTimeLimit, phase]);

  const remaining = Math.max(0, totalTimeLimit - elapsedSeconds);
  const formatTime = (sec: number) => {
    const mins = Math.floor(sec / 60);
    const rem = sec % 60;
    return `${String(mins).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
  };

  const handleSubmitPaper = (timedOut = false) => {
    if (timerRef.current !== null) window.clearInterval(timerRef.current);
    const perQuestionTime = Math.max(1, Math.round(elapsedSeconds / Math.max(1, questions.length)));
    const evaluated = questions.map((q) =>
      offlineDeterministicEvaluator.evaluateFreeRecall(
        q,
        answers[q.id] ?? '',
        'exam',
        perQuestionTime,
        Math.round(totalTimeLimit / Math.max(1, questions.length)),
        timedOut
      )
    );
    setBreakdowns(evaluated);
    setPhase('selfcheck');
  };

  const toggleKeywordSelfConfirm = (questionIndex: number, term: string) => {
    const q = questions[questionIndex];
    const currentBreakdown = breakdowns[questionIndex];
    if (!q || !currentBreakdown) return;

    const existing = new Set(selfConfirmedMap[q.id] ?? []);
    if (existing.has(term)) existing.delete(term);
    else existing.add(term);

    setSelfConfirmedMap((prev) => ({ ...prev, [q.id]: existing }));
    const updated = recalculateWithSelfCheck(q, currentBreakdown, existing, new Set(), true);
    setBreakdowns((prev) => prev.map((b, idx) => (idx === questionIndex ? updated : b)));
  };

  const handleFinalizeExam = () => {
    const earnedMarks = Math.round(
      questions.reduce((sum, q, idx) => {
        const b = breakdowns[idx];
        return sum + (q.marks * (b?.compositeScore ?? 0)) / 100;
      }, 0) * 10
    ) / 10;

    const accuracy = Math.round(
      breakdowns.reduce((s, b) => s + b.recallAccuracy, 0) / Math.max(1, breakdowns.length)
    );
    const completeness = Math.round(
      breakdowns.reduce((s, b) => s + b.completeness, 0) / Math.max(1, breakdowns.length)
    );
    const structureScore = Math.round(
      breakdowns.reduce((s, b) => s + b.structureScore, 0) / Math.max(1, breakdowns.length)
    );

    const summary: ExamPaperSummary = {
      id: `exam-${Date.now()}`,
      title: `CS & SE Examination Paper (Level ${level})`,
      totalMarks,
      earnedMarks,
      accuracy,
      completeness,
      structureScore,
      totalTimeSeconds: elapsedSeconds,
      questionCount: questions.length,
      completedAt: Date.now(),
    };

    setFinalSummary(summary);
    setPhase('report');
    onCompleteExam(
      summary,
      questions.map((q, idx) => ({ question: q, breakdown: breakdowns[idx] }))
    );
  };

  const activeQuestion = questions[activeIdx];

  if (phase === 'report' && finalSummary) {
    return (
      <div className="mx-auto max-w-[960px] px-6 py-10 space-y-6">
        <div className="rounded-xl border border-[#2E2A24] bg-[#1A1815] p-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#2E2A24] pb-6">
            <div>
              <p className="text-xs text-[#A69E92]">Mode E · Examination Performance Report</p>
              <h1 className="font-display mt-1 text-3xl font-semibold text-[#F3EFE6]">
                {finalSummary.title}
              </h1>
            </div>
            <div className="text-left sm:text-right">
              <p className="text-xs text-[#A69E92]">Paper Score</p>
              <p className="font-mono mt-1 text-3xl font-semibold text-[#D99B26] tabular-nums">
                {finalSummary.earnedMarks} / {finalSummary.totalMarks}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-6">
            <div>
              <p className="text-xs text-[#A69E92]">Correctness</p>
              <p className="font-mono mt-1 text-2xl font-semibold text-[#F3EFE6] tabular-nums">
                {finalSummary.accuracy}%
              </p>
            </div>
            <div>
              <p className="text-xs text-[#A69E92]">Completeness</p>
              <p className="font-mono mt-1 text-2xl font-semibold text-[#F3EFE6] tabular-nums">
                {finalSummary.completeness}%
              </p>
            </div>
            <div>
              <p className="text-xs text-[#A69E92]">Answer Structure</p>
              <p className="font-mono mt-1 text-2xl font-semibold text-[#F3EFE6] tabular-nums">
                {finalSummary.structureScore}%
              </p>
            </div>
            <div>
              <p className="text-xs text-[#A69E92]">Time Used</p>
              <p className="font-mono mt-1 text-2xl font-semibold text-[#F3EFE6] tabular-nums">
                {formatTime(finalSummary.totalTimeSeconds)}
              </p>
            </div>
          </div>

          <div className="border-t border-[#2E2A24] pt-5 flex justify-end">
            <button
              type="button"
              onClick={onExit}
              className="rounded-lg bg-[#D99B26] px-6 py-2.5 text-sm font-semibold text-[#11100E] hover:bg-[#E5AC3B] cursor-pointer"
            >
              Return to Arena
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (phase === 'selfcheck') {
    return (
      <div className="mx-auto max-w-[1100px] px-6 py-8 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#2E2A24] pb-4">
          <div>
            <p className="text-xs text-[#A69E92]">Mode E · Paper Grading & Self-Audit</p>
            <h1 className="font-display text-2xl font-semibold text-[#F3EFE6]">
              Inspect Model Answers & Confirm Paraphrased Points
            </h1>
          </div>
          <button
            type="button"
            onClick={handleFinalizeExam}
            className="inline-flex items-center gap-2 rounded-lg bg-[#D99B26] px-5 py-2.5 text-sm font-semibold text-[#11100E] hover:bg-[#E5AC3B] cursor-pointer"
          >
            <FileCheck2 className="h-4 w-4" />
            <span>Finalize Exam Report</span>
          </button>
        </div>

        <div className="space-y-6">
          {questions.map((q, idx) => {
            const b = breakdowns[idx];
            if (!b) return null;
            return (
              <div
                key={q.id}
                className="rounded-xl border border-[#2E2A24] bg-[#1A1815] p-6 space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#2E2A24] pb-3">
                  <span className="text-xs text-[#A69E92]">
                    Question {idx + 1} · {q.subject} · {q.marks} Marks
                  </span>
                  <span className="font-mono text-sm font-semibold text-[#D99B26] tabular-nums">
                    {b.compositeScore}% ({Math.round((q.marks * b.compositeScore) / 10) / 10} /{' '}
                    {q.marks} marks)
                  </span>
                </div>

                <h2 className="font-display text-lg font-semibold text-[#F3EFE6]">
                  {getDisplayPrompt(q, level)}
                </h2>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <p className="text-xs font-medium text-[#A69E92]">Your Answer</p>
                    <p className="rounded-lg border border-[#2E2A24] bg-[#11100E] p-3.5 text-xs leading-relaxed text-[#F3EFE6]/90 whitespace-pre-wrap">
                      {b.userResponse || 'Unanswered'}
                    </p>
                  </div>
                  <div className="space-y-2">
                    <p className="text-xs font-medium text-[#D99B26]">Model Answer</p>
                    <p className="rounded-lg border border-[#2E2A24] bg-[#11100E] p-3.5 text-xs leading-relaxed text-[#F3EFE6]/90">
                      {q.modelAnswer}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2 pt-2">
                  {b.keywordResults.map((kw) => {
                    const hit = kw.matched || kw.selfConfirmed;
                    return (
                      <button
                        key={kw.term}
                        type="button"
                        disabled={kw.matched}
                        onClick={() => toggleKeywordSelfConfirm(idx, kw.term)}
                        className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs transition-colors ${
                          hit
                            ? 'border-[#38A169]/50 bg-[#38A169]/15 text-[#38A169]'
                            : 'border-[#E05A47]/40 bg-[#11100E] text-[#A69E92] hover:text-[#F3EFE6] cursor-pointer'
                        }`}
                      >
                        {hit ? (
                          <CheckCircle2 className="h-3 w-3" />
                        ) : (
                          <XCircle className="h-3 w-3 text-[#E05A47]" />
                        )}
                        <span>{kw.term}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1200px] px-6 py-8 space-y-6">
      {/* Exam Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#2E2A24] pb-4">
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={onExit}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#A69E92] hover:text-[#F3EFE6] cursor-pointer"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Exit Exam</span>
          </button>
          <span className="text-[#2E2A24]" aria-hidden="true">
            |
          </span>
          <span className="text-xs text-[#A69E92]">
            Mode E · Closed-Book Exam Paper · {totalMarks} Total Marks
          </span>
        </div>

        <div
          className={`flex items-center gap-2 font-mono text-sm font-semibold tabular-nums ${
            remaining <= 90 ? 'text-[#E05A47]' : 'text-[#D99B26]'
          }`}
        >
          <Clock className="h-4 w-4" aria-hidden="true" />
          <span>{formatTime(remaining)} remaining</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Paper Navigation */}
        <aside className="lg:col-span-4 rounded-xl border border-[#2E2A24] bg-[#1A1815] p-5 space-y-4">
          <div>
            <h2 className="text-sm font-semibold text-[#F3EFE6]">Examination Questions</h2>
            <p className="mt-1 text-xs text-[#A69E92]">
              Allocate depth according to mark weight.
            </p>
          </div>

          <div className="space-y-2">
            {questions.map((q, idx) => {
              const hasText = (answers[q.id] ?? '').trim().length > 0;
              const isCurrent = idx === activeIdx;
              return (
                <button
                  key={q.id}
                  type="button"
                  onClick={() => setActiveIdx(idx)}
                  className={`w-full flex items-center justify-between rounded-lg border px-3.5 py-2.5 text-left text-xs transition-colors cursor-pointer ${
                    isCurrent
                      ? 'border-[#D99B26] bg-[#221F1B] text-[#F3EFE6]'
                      : 'border-[#2E2A24] bg-[#11100E] text-[#A69E92] hover:text-[#F3EFE6]'
                  }`}
                >
                  <div>
                    <p className="font-semibold text-[#F3EFE6]">
                      Question {idx + 1} · {q.marks} Marks
                    </p>
                    <p className="mt-0.5 truncate max-w-[190px] text-[#A69E92]">{q.subject}</p>
                  </div>
                  <span className={hasText ? 'text-[#38A169]' : 'text-[#A69E92]'}>
                    {hasText ? 'Drafted' : 'Blank'}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="border-t border-[#2E2A24] pt-4">
            <button
              type="button"
              onClick={() => handleSubmitPaper(false)}
              className="w-full rounded-lg bg-[#D99B26] px-4 py-2.5 text-xs font-semibold text-[#11100E] hover:bg-[#E5AC3B] transition-colors cursor-pointer"
            >
              Submit Full Examination Paper
            </button>
          </div>
        </aside>

        {/* Active Exam Question Sheet */}
        {activeQuestion && (
          <div className="lg:col-span-8 rounded-xl border border-[#2E2A24] bg-[#1A1815] p-6 space-y-5">
            <div className="flex items-center justify-between text-xs text-[#A69E92]">
              <span>
                Question {activeIdx + 1} of {questions.length} · {activeQuestion.subject}
              </span>
              <span className="font-mono text-[#D99B26] tabular-nums">
                {activeQuestion.marks} Marks
              </span>
            </div>

            <h1 className="font-display text-2xl font-semibold leading-snug text-[#F3EFE6]">
              {getDisplayPrompt(activeQuestion, level)}
            </h1>

            <textarea
              rows={12}
              value={answers[activeQuestion.id] ?? ''}
              onChange={(e) =>
                setAnswers((prev) => ({ ...prev, [activeQuestion.id]: e.target.value }))
              }
              placeholder="Write a complete structured exam answer covering definition, mechanism, invariants, trade-offs, and formula/diagram where applicable..."
              className="w-full rounded-lg border border-[#2E2A24] bg-[#11100E] p-4 text-sm leading-relaxed text-[#F3EFE6] placeholder:text-[#A69E92]/50 focus:border-[#D99B26] focus:outline-none"
            />

            <div className="flex items-center justify-between">
              <button
                type="button"
                disabled={activeIdx === 0}
                onClick={() => setActiveIdx((i) => Math.max(0, i - 1))}
                className="rounded-lg border border-[#2E2A24] px-4 py-2 text-xs font-medium text-[#F3EFE6] disabled:opacity-40 cursor-pointer"
              >
                Previous Question
              </button>

              {activeIdx + 1 < questions.length ? (
                <button
                  type="button"
                  onClick={() => setActiveIdx((i) => Math.min(questions.length - 1, i + 1))}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#3F3931] bg-[#221F1B] px-4 py-2 text-xs font-semibold text-[#F3EFE6] hover:border-[#D99B26] cursor-pointer"
                >
                  <span>Next Question</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => handleSubmitPaper(false)}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#D99B26] px-5 py-2 text-xs font-semibold text-[#11100E] hover:bg-[#E5AC3B] cursor-pointer"
                >
                  <span>Finish & Grade Paper</span>
                  <AlertCircle className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
