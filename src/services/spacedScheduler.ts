import {
  EvaluationBreakdown,
  QuestionItem,
  SpacedIntervalDays,
  SpacedRecallRecord,
} from '../types/arena';

const MS_PER_DAY = 24 * 60 * 60 * 1000;
const INTERVAL_LADDER: SpacedIntervalDays[] = [1, 3, 7, 14];

export function getEffectiveNow(simulatedDayOffset = 0): number {
  return Date.now() + simulatedDayOffset * MS_PER_DAY;
}

export function getNextIntervalDays(
  current: SpacedIntervalDays,
  outcome: 'recalled' | 'partial' | 'missed'
): SpacedIntervalDays {
  if (outcome === 'missed') return 1;
  if (outcome === 'partial') {
    const idx = INTERVAL_LADDER.indexOf(current);
    return idx > 0 ? INTERVAL_LADDER[idx - 1] : 1;
  }
  const idx = INTERVAL_LADDER.indexOf(current);
  if (idx === -1 || idx >= INTERVAL_LADDER.length - 1) return 14;
  return INTERVAL_LADDER[idx + 1];
}

export function updateSpacedRecord(
  existing: SpacedRecallRecord | undefined,
  breakdown: EvaluationBreakdown,
  nowMs: number
): SpacedRecallRecord {
  const prevInterval: SpacedIntervalDays = existing?.intervalDays ?? 1;
  const nextInterval = existing
    ? getNextIntervalDays(prevInterval, breakdown.outcome)
    : breakdown.outcome === 'recalled'
      ? 1
      : 1;

  const missedKeywords = breakdown.keywordResults
    .filter((k) => !k.matched && !k.selfConfirmed)
    .map((k) => k.term);

  const missedSections = breakdown.sectionResults
    .filter((s) => s.autoScore < 55 && !s.selfConfirmed)
    .map((s) => s.key);

  const needsRemediation = breakdown.outcome !== 'recalled';

  return {
    questionId: breakdown.questionId,
    attempts: (existing?.attempts ?? 0) + 1,
    correctStreak: breakdown.outcome === 'recalled' ? (existing?.correctStreak ?? 0) + 1 : 0,
    lastAccuracy: breakdown.recallAccuracy,
    lastReviewedAt: nowMs,
    nextDueAt: nowMs + nextInterval * MS_PER_DAY,
    intervalDays: nextInterval,
    needsRemediation,
    missedKeywords,
    missedSections,
  };
}

export interface DueRetentionItem {
  question: QuestionItem;
  record: SpacedRecallRecord;
  overdueDays: number;
  isDueNow: boolean;
}

export function getDelayedReviewQueue(
  questions: QuestionItem[],
  records: Record<string, SpacedRecallRecord>,
  nowMs: number
): DueRetentionItem[] {
  const qMap = new Map(questions.map((q) => [q.id, q]));
  const items: DueRetentionItem[] = [];

  for (const record of Object.values(records)) {
    const q = qMap.get(record.questionId);
    if (!q) continue;
    const diffMs = nowMs - record.nextDueAt;
    const overdueDays = Math.round((diffMs / MS_PER_DAY) * 10) / 10;
    items.push({
      question: q,
      record,
      overdueDays,
      isDueNow: diffMs >= 0 || record.needsRemediation,
    });
  }

  return items.sort((a, b) => {
    if (a.isDueNow !== b.isDueNow) return a.isDueNow ? -1 : 1;
    if (a.record.needsRemediation !== b.record.needsRemediation) {
      return a.record.needsRemediation ? -1 : 1;
    }
    return b.overdueDays - a.overdueDays;
  });
}

export function getRemediationQuestions(
  questions: QuestionItem[],
  records: Record<string, SpacedRecallRecord>
): QuestionItem[] {
  return questions.filter((q) => records[q.id]?.needsRemediation);
}
