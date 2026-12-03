export type GameModeId =
  | 'blind'
  | 'keyword'
  | 'reconstruction'
  | 'delayed'
  | 'rapid'
  | 'exam';

export type StageId = 1 | 2 | 3 | 4 | 5;

export type QuestionMarks = 2 | 5 | 10;

export type StructureSectionKey =
  | 'definition'
  | 'explanation'
  | 'features'
  | 'workingSteps'
  | 'advantages'
  | 'applications'
  | 'diagramOrFormula';

export interface KeywordItem {
  term: string;
  synonyms?: string[];
  weight: number;
  hint?: string;
}

export interface AnswerStructure {
  definition: string;
  explanation: string;
  features: string[];
  workingSteps: string[];
  advantages: string[];
  applications: string[];
  diagramOrFormula?: string;
}

export interface QuestionItem {
  id: string;
  subject: string;
  chapter: string;
  marks: QuestionMarks;
  difficultyTier: StageId;
  prompt: string;
  examAltPrompt?: string;
  modelAnswer: string;
  keywords: KeywordItem[];
  structure: AnswerStructure;
  keyTakeaway: string;
  source: 'builtin' | 'custom';
  createdAt: number;
}

export interface CustomNoteEntry {
  id: string;
  title: string;
  subject: string;
  rawNotes: string;
  linkedQuestionIds: string[];
  createdAt: number;
}

export type SpacedIntervalDays = 1 | 3 | 7 | 14;

export interface SpacedRecallRecord {
  questionId: string;
  attempts: number;
  correctStreak: number;
  lastAccuracy: number;
  lastReviewedAt: number;
  nextDueAt: number;
  intervalDays: SpacedIntervalDays;
  needsRemediation: boolean;
  missedKeywords: string[];
  missedSections: StructureSectionKey[];
}

export interface KeywordEvaluationResult {
  term: string;
  matched: boolean;
  selfConfirmed: boolean;
  matchedVia?: string;
}

export interface SectionEvaluationResult {
  key: StructureSectionKey;
  label: string;
  expectedSummary: string;
  userText: string;
  autoScore: number; // 0 to 100
  selfConfirmed: boolean;
}

export interface EvaluationBreakdown {
  questionId: string;
  mode: GameModeId;
  userResponse: string;
  sectionResponses?: Partial<Record<StructureSectionKey, string>>;
  keywordResults: KeywordEvaluationResult[];
  sectionResults: SectionEvaluationResult[];
  recallAccuracy: number; // 0-100
  keywordCoverage: number; // 0-100
  completeness: number; // 0-100
  structureScore: number; // 0-100
  compositeScore: number; // 0-100 (accuracy-first; speed never compensates for low accuracy)
  retrievalTimeSeconds: number;
  timeLimitSeconds?: number;
  timedOut: boolean;
  selfCheckCompleted: boolean;
  outcome: 'recalled' | 'partial' | 'missed';
  masteryDelta: number;
}

export interface AttemptLog {
  id: string;
  questionId: string;
  subject: string;
  chapter: string;
  mode: GameModeId;
  marks: QuestionMarks;
  recallAccuracy: number;
  keywordCoverage: number;
  completeness: number;
  structureScore: number;
  compositeScore: number;
  retrievalTimeSeconds: number;
  isDelayedRetention: boolean;
  delayedIntervalDays?: SpacedIntervalDays;
  outcome: 'recalled' | 'partial' | 'missed';
  timestamp: number;
}

export interface ExamPaperSummary {
  id: string;
  title: string;
  totalMarks: number;
  earnedMarks: number;
  accuracy: number;
  completeness: number;
  structureScore: number;
  totalTimeSeconds: number;
  questionCount: number;
  completedAt: number;
}

export interface BadgeDefinition {
  id: string;
  title: string;
  criteria: string;
  category: 'milestone' | 'accuracy' | 'retention' | 'authoring';
}

export interface StudentProfile {
  level: number; // 1 to 50
  masteryPointsInLevel: number;
  masteryPointsRequired: number;
  totalMasteryPoints: number;
  streakDays: number;
  lastPracticeDate: string | null; // YYYY-MM-DD
  dailyChallengeCompletedDate: string | null;
  unlockedBadgeIds: string[];
  simulatedDayOffset: number; // Allows testing Delayed Recall intervals transparently if desired
}

export interface ArenaPersistedState {
  version: number;
  profile: StudentProfile;
  customQuestions: QuestionItem[];
  customNotes: CustomNoteEntry[];
  spacedRecords: Record<string, SpacedRecallRecord>;
  attemptLogs: AttemptLog[];
  examHistory: ExamPaperSummary[];
}

export interface StageDefinition {
  id: StageId;
  name: string;
  levelRange: [number, number];
  summary: string;
  expectations: string[];
  targetKeywords: [number, number];
  hintLevel: 'guided' | 'minimal' | 'none';
  timePressureNote: string;
}

export interface ModeDefinition {
  id: GameModeId;
  code: string;
  title: string;
  subtitle: string;
  description: string;
  unlockLevel: number;
  unlockStage: StageId;
  cognitiveFocus: string;
}

/**
 * Future-ready interfaces for optional AI evaluation and note-to-question generation.
 * MVP ships with deterministic offline implementations.
 */
export interface AnswerEvaluatorService {
  readonly id: string;
  evaluateFreeRecall(
    question: QuestionItem,
    userAnswer: string,
    mode: GameModeId,
    retrievalTimeSeconds: number,
    timeLimitSeconds?: number,
    timedOut?: boolean
  ): EvaluationBreakdown;
  evaluateStructuredRecall(
    question: QuestionItem,
    sections: Partial<Record<StructureSectionKey, string>>,
    retrievalTimeSeconds: number,
    timeLimitSeconds?: number,
    timedOut?: boolean
  ): EvaluationBreakdown;
}

export interface QuestionGeneratorService {
  readonly id: string;
  draftFromNotes(rawNotes: string, subject: string, title: string): Promise<Partial<QuestionItem>[]>;
}
