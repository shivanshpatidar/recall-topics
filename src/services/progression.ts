import { GAME_MODES, STAGES } from '../data/csQuestionBank';
import {
  AttemptLog,
  EvaluationBreakdown,
  ExamPaperSummary,
  GameModeId,
  QuestionItem,
  SpacedRecallRecord,
  StageDefinition,
  StageId,
  StudentProfile,
} from '../types/arena';

export function getStageForLevel(level: number): StageDefinition {
  const clamped = Math.max(1, Math.min(50, level));
  return (
    STAGES.find((s) => clamped >= s.levelRange[0] && clamped <= s.levelRange[1]) ?? STAGES[0]
  );
}

export function getMasteryRequiredForLevel(level: number): number {
  const stage = getStageForLevel(level);
  // Crisp early climb so progressive mode unlocks are achievable through accurate mastery,
  // gradually demanding higher sustained recall in later stages.
  if (stage.id === 1) return 85 + (level - 1) * 6;
  if (stage.id === 2) return 145 + (level - 11) * 8;
  if (stage.id === 3) return 225 + (level - 21) * 10;
  if (stage.id === 4) return 325 + (level - 31) * 12;
  return 445 + (level - 41) * 15;
}

export function isModeUnlocked(modeId: GameModeId, level: number): boolean {
  const def = GAME_MODES.find((m) => m.id === modeId);
  if (!def) return false;
  return level >= def.unlockLevel;
}

export function getKeywordTargetForLevel(level: number, availableKeywords: number): number {
  const stage = getStageForLevel(level);
  const [minTarget, maxTarget] = stage.targetKeywords;
  const progressInStage = (level - stage.levelRange[0]) / 9;
  const desired = Math.round(minTarget + progressInStage * (maxTarget - minTarget));
  return Math.min(availableKeywords, Math.max(3, desired));
}

export function getTimeLimitSeconds(mode: GameModeId, level: number, marks: number): number | undefined {
  const stageId = getStageForLevel(level).id;
  if (mode === 'rapid') {
    // Gradually tighten rapid window from 60s at L21 down to 35s at L50
    const reduction = Math.min(25, Math.max(0, level - 21));
    return Math.max(35, 60 - reduction);
  }
  if (mode === 'blind' || mode === 'keyword' || mode === 'reconstruction') {
    if (stageId <= 1) return undefined; // Memory Foundation: untimed comfort
    if (stageId === 2) return marks === 10 ? 180 : 120;
    if (stageId === 3) return marks === 10 ? 150 : 95;
    if (stageId === 4) return marks === 10 ? 120 : 75;
    return marks === 10 ? 105 : 65;
  }
  if (mode === 'exam') {
    // Exam simulation sets paper-level timer separately (~12-15 minutes for 4 questions)
    return marks === 10 ? 240 : marks === 5 ? 150 : 90;
  }
  return undefined;
}

export function getReconstructionHintMode(level: number): 'guided' | 'minimal' | 'none' {
  if (level <= 15) return 'guided';
  if (level <= 24) return 'minimal';
  return 'none';
}

export function getTodayDateKey(nowMs = Date.now()): string {
  const d = new Date(nowMs);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function getYesterdayDateKey(nowMs = Date.now()): string {
  return getTodayDateKey(nowMs - 24 * 60 * 60 * 1000);
}

export interface LevelUpEvent {
  previousLevel: number;
  newLevel: number;
  newStage: StageId;
  newlyUnlockedModes: GameModeId[];
}

export function applyProgressionUpdate(
  profile: StudentProfile,
  breakdown: EvaluationBreakdown,
  nowMs: number,
  isDailyChallenge = false
): { updatedProfile: StudentProfile; levelUpEvent: LevelUpEvent | null; newBadges: string[] } {
  const today = getTodayDateKey(nowMs);
  const yesterday = getYesterdayDateKey(nowMs);

  let streakDays = profile.streakDays;
  if (profile.lastPracticeDate === today) {
    // Same day, preserve streak
  } else if (profile.lastPracticeDate === yesterday) {
    streakDays += 1;
  } else {
    streakDays = 1;
  }

  let level = profile.level;
  let pointsInLevel = profile.masteryPointsInLevel + breakdown.masteryDelta;
  let required = getMasteryRequiredForLevel(level);

  while (level < 50 && pointsInLevel >= required) {
    pointsInLevel -= required;
    level += 1;
    required = getMasteryRequiredForLevel(level);
  }

  if (level >= 50) {
    level = 50;
    pointsInLevel = Math.min(pointsInLevel, required);
  }

  const newlyUnlockedModes = GAME_MODES.filter(
    (m) => m.unlockLevel > profile.level && m.unlockLevel <= level
  ).map((m) => m.id);

  const levelUpEvent: LevelUpEvent | null =
    level > profile.level
      ? {
          previousLevel: profile.level,
          newLevel: level,
          newStage: getStageForLevel(level).id,
          newlyUnlockedModes,
        }
      : null;

  const badgeSet = new Set(profile.unlockedBadgeIds);
  const newBadges: string[] = [];

  const grantBadge = (id: string) => {
    if (!badgeSet.has(id)) {
      badgeSet.add(id);
      newBadges.push(id);
    }
  };

  grantBadge('first-retrieval');
  if (breakdown.compositeScore >= 90 && breakdown.outcome === 'recalled') {
    grantBadge('precision-scholar');
  }
  if (
    breakdown.mode === 'keyword' &&
    breakdown.keywordResults.length > 0 &&
    breakdown.keywordResults.every((k) => k.matched || k.selfConfirmed)
  ) {
    grantBadge('keyword-architect');
  }
  if (breakdown.mode === 'reconstruction' && breakdown.structureScore >= 85) {
    grantBadge('structure-master');
  }
  if (streakDays >= 3) {
    grantBadge('streak-3');
  }
  if (breakdown.mode === 'delayed' && breakdown.outcome === 'recalled') {
    grantBadge('retention-guardian');
  }

  const updatedProfile: StudentProfile = {
    ...profile,
    level,
    masteryPointsInLevel: pointsInLevel,
    masteryPointsRequired: required,
    totalMasteryPoints: profile.totalMasteryPoints + breakdown.masteryDelta,
    streakDays,
    lastPracticeDate: today,
    dailyChallengeCompletedDate: isDailyChallenge ? today : profile.dailyChallengeCompletedDate,
    unlockedBadgeIds: Array.from(badgeSet),
  };

  return { updatedProfile, levelUpEvent, newBadges };
}

export function selectAdaptiveQuestions(
  allQuestions: QuestionItem[],
  spacedRecords: Record<string, SpacedRecallRecord>,
  level: number,
  mode: GameModeId,
  subjectFilter: string,
  count: number
): QuestionItem[] {
  const stage = getStageForLevel(level).id;
  let pool =
    subjectFilter === 'all'
      ? [...allQuestions]
      : allQuestions.filter((q) => q.subject === subjectFilter);

  if (pool.length === 0) {
    pool = [...allQuestions];
  }

  // Score priority: remediation items & stage-appropriate difficulty first;
  // repeatedly mastered items sink down unless mixed retrieval needs them.
  const scored = pool.map((q) => {
    const rec = spacedRecords[q.id];
    let priority = 0;

    if (rec?.needsRemediation) priority += 50;
    if (!rec) priority += 30; // Unseen gets high priority
    if (rec && rec.correctStreak >= 3) priority -= 20; // Mastered items appear less frequently

    // Stage alignment
    if (q.difficultyTier <= stage) {
      priority += 15;
    } else if (q.difficultyTier === stage + 1) {
      priority += 5;
    } else {
      priority -= 15;
    }

    // Mode preferences
    if (mode === 'reconstruction' && q.marks >= 5) priority += 12;
    if (mode === 'rapid') priority += Math.random() * 20; // Encourage mixed chapters

    return { q, priority: priority + Math.random() * 6 };
  });

  scored.sort((a, b) => b.priority - a.priority);
  return scored.slice(0, Math.min(count, scored.length)).map((s) => s.q);
}

export function buildExamPaperQuestions(
  allQuestions: QuestionItem[],
  level: number
): QuestionItem[] {
  const twoMark = allQuestions.filter((q) => q.marks === 2);
  const fiveMark = allQuestions.filter((q) => q.marks === 5);
  const tenMark = allQuestions.filter((q) => q.marks === 10);

  const pick = (arr: QuestionItem[], n: number) =>
    [...arr].sort(() => Math.random() - 0.5).slice(0, n);

  const selected = [
    ...pick(twoMark.length > 0 ? twoMark : allQuestions, 1),
    ...pick(fiveMark.length > 0 ? fiveMark : allQuestions, 2),
    ...pick(tenMark.length > 0 ? tenMark : allQuestions, level >= 41 ? 2 : 1),
  ];

  // Deduplicate if fallback pulled overlapping items
  const seen = new Set<string>();
  return selected.filter((q) => {
    if (seen.has(q.id)) return false;
    seen.add(q.id);
    return true;
  });
}

export function getDailyChallengeQuestion(allQuestions: QuestionItem[], nowMs = Date.now()): QuestionItem {
  const today = getTodayDateKey(nowMs);
  let hash = 0;
  for (let i = 0; i < today.length; i++) {
    hash = (hash * 31 + today.charCodeAt(i)) % 100000;
  }
  return allQuestions[hash % allQuestions.length];
}

export function getDisplayPrompt(question: QuestionItem, level: number): string {
  // Stage 4+ (Exam Pressure & Elite Recall) tests resilience to unfamiliar exam wording
  if (level >= 31 && question.examAltPrompt) {
    return question.examAltPrompt;
  }
  return question.prompt;
}

export interface DashboardMetrics {
  totalRecalledCount: number;
  totalAttempts: number;
  overallAccuracy: number;
  avgResponseTime: number;
  longTermRetention: number | null;
  examAvgAccuracy: number | null;
  examCount: number;
  frequentlyForgottenTopics: Array<{
    subject: string;
    chapter: string;
    missRate: number;
    attempts: number;
  }>;
  recommendedTopics: Array<{
    subject: string;
    reason: string;
    questionId?: string;
  }>;
}

export function computeDashboardMetrics(
  questions: QuestionItem[],
  attemptLogs: AttemptLog[],
  spacedRecords: Record<string, SpacedRecallRecord>,
  examHistory: ExamPaperSummary[]
): DashboardMetrics {
  const totalAttempts = attemptLogs.length;
  const totalRecalledCount = attemptLogs.filter((l) => l.outcome === 'recalled').length;

  const overallAccuracy =
    totalAttempts > 0
      ? Math.round(attemptLogs.reduce((sum, l) => sum + l.recallAccuracy, 0) / totalAttempts)
      : 0;

  const avgResponseTime =
    totalAttempts > 0
      ? Math.round(attemptLogs.reduce((sum, l) => sum + l.retrievalTimeSeconds, 0) / totalAttempts)
      : 0;

  const delayedLogs = attemptLogs.filter((l) => l.isDelayedRetention);
  const longTermRetention =
    delayedLogs.length > 0
      ? Math.round(
          (delayedLogs.filter((l) => l.outcome === 'recalled').length / delayedLogs.length) * 100
        )
      : null;

  const examAvgAccuracy =
    examHistory.length > 0
      ? Math.round(examHistory.reduce((sum, e) => sum + e.accuracy, 0) / examHistory.length)
      : null;

  // Group attempts by chapter to find weak spots
  const chapterStats = new Map<
    string,
    { subject: string; chapter: string; misses: number; attempts: number }
  >();

  for (const log of attemptLogs) {
    const key = `${log.subject}::${log.chapter}`;
    const entry = chapterStats.get(key) ?? {
      subject: log.subject,
      chapter: log.chapter,
      misses: 0,
      attempts: 0,
    };
    entry.attempts += 1;
    if (log.outcome !== 'recalled') entry.misses += 1;
    chapterStats.set(key, entry);
  }

  const frequentlyForgottenTopics = Array.from(chapterStats.values())
    .filter((c) => c.misses > 0)
    .map((c) => ({
      subject: c.subject,
      chapter: c.chapter,
      missRate: Math.round((c.misses / c.attempts) * 100),
      attempts: c.attempts,
    }))
    .sort((a, b) => b.missRate - a.missRate || b.attempts - a.attempts)
    .slice(0, 5);

  const recommendedTopics: DashboardMetrics['recommendedTopics'] = [];
  for (const rec of Object.values(spacedRecords)) {
    if (rec.needsRemediation) {
      const q = questions.find((item) => item.id === rec.questionId);
      if (q) {
        recommendedTopics.push({
          subject: q.subject,
          reason: `Missed ${rec.missedKeywords.slice(0, 2).join(', ') || q.chapter} (${rec.lastAccuracy}% recall)`,
          questionId: q.id,
        });
      }
    }
  }

  if (recommendedTopics.length < 3) {
    const practicedSubjects = new Set(attemptLogs.map((l) => l.subject));
    for (const q of questions) {
      if (!practicedSubjects.has(q.subject) && recommendedTopics.length < 4) {
        practicedSubjects.add(q.subject);
        recommendedTopics.push({
          subject: q.subject,
          reason: `Unexplored chapter: ${q.chapter}`,
          questionId: q.id,
        });
      }
    }
  }

  return {
    totalRecalledCount,
    totalAttempts,
    overallAccuracy,
    avgResponseTime,
    longTermRetention,
    examAvgAccuracy,
    examCount: examHistory.length,
    frequentlyForgottenTopics,
    recommendedTopics: recommendedTopics.slice(0, 4),
  };
}
