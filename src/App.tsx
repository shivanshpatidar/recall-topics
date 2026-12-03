import { useEffect, useMemo, useState } from 'react';
import { ArenaHub } from './components/ArenaHub';
import { ExamSimulation } from './components/ExamSimulation';
import { LevelUpOverlay } from './components/LevelUpOverlay';
import { NoteStudio } from './components/NoteStudio';
import { ProgressionMap } from './components/ProgressionMap';
import { RecallSession } from './components/RecallSession';
import { StudentDashboard } from './components/StudentDashboard';
import { AppView, TopBar } from './components/TopBar';
import { BUILTIN_CS_QUESTIONS } from './data/csQuestionBank';
import {
  LevelUpEvent,
  applyProgressionUpdate,
  buildExamPaperQuestions,
  getDailyChallengeQuestion,
  getTodayDateKey,
  isModeUnlocked,
  selectAdaptiveQuestions,
} from './services/progression';
import {
  getDelayedReviewQueue,
  getEffectiveNow,
  getRemediationQuestions,
  updateSpacedRecord,
} from './services/spacedScheduler';
import { loadArenaState, resetArenaState, saveArenaState } from './services/storage';
import {
  ArenaPersistedState,
  AttemptLog,
  CustomNoteEntry,
  EvaluationBreakdown,
  ExamPaperSummary,
  GameModeId,
  QuestionItem,
} from './types/arena';

interface ActiveSessionState {
  mode: GameModeId;
  questions: QuestionItem[];
  isDailyChallenge: boolean;
}

export default function App() {
  const [arenaState, setArenaState] = useState<ArenaPersistedState>(() => loadArenaState());
  const [activeView, setActiveView] = useState<AppView>('arena');
  const [selectedSubject, setSelectedSubject] = useState<string>('all');
  const [activeSession, setActiveSession] = useState<ActiveSessionState | null>(null);

  const [levelUpEvent, setLevelUpEvent] = useState<LevelUpEvent | null>(null);
  const [pendingBadges, setPendingBadges] = useState<string[]>([]);

  useEffect(() => {
    saveArenaState(arenaState);
  }, [arenaState]);

  const allQuestions = useMemo(
    () => [...arenaState.customQuestions, ...BUILTIN_CS_QUESTIONS],
    [arenaState.customQuestions]
  );

  const subjects = useMemo(() => {
    const set = new Set<string>();
    allQuestions.forEach((q) => set.add(q.subject));
    return Array.from(set);
  }, [allQuestions]);

  const effectiveNow = getEffectiveNow(arenaState.profile.simulatedDayOffset);

  const dueItems = useMemo(
    () => getDelayedReviewQueue(allQuestions, arenaState.spacedRecords, effectiveNow),
    [allQuestions, arenaState.spacedRecords, effectiveNow]
  );

  const remediationQuestions = useMemo(
    () => getRemediationQuestions(allQuestions, arenaState.spacedRecords),
    [allQuestions, arenaState.spacedRecords]
  );

  const dailyCompleted =
    arenaState.profile.dailyChallengeCompletedDate === getTodayDateKey(effectiveNow);

  const handleStartMode = (
    mode: GameModeId,
    options?: { remediationOnly?: boolean }
  ) => {
    if (!isModeUnlocked(mode, arenaState.profile.level)) return;

    if (mode === 'exam') {
      const paperQuestions = buildExamPaperQuestions(allQuestions, arenaState.profile.level);
      setActiveSession({ mode: 'exam', questions: paperQuestions, isDailyChallenge: false });
      return;
    }

    if (mode === 'delayed') {
      const dueQuestions = dueItems.filter((d) => d.isDueNow).map((d) => d.question);
      setActiveSession({
        mode: 'delayed',
        questions: dueQuestions.slice(0, 4),
        isDailyChallenge: false,
      });
      return;
    }

    if (options?.remediationOnly && remediationQuestions.length > 0) {
      setActiveSession({
        mode,
        questions: remediationQuestions.slice(0, 3),
        isDailyChallenge: false,
      });
      return;
    }

    const sessionCount = mode === 'rapid' ? 4 : mode === 'reconstruction' ? 2 : 3;
    const picked = selectAdaptiveQuestions(
      allQuestions,
      arenaState.spacedRecords,
      arenaState.profile.level,
      mode,
      selectedSubject,
      sessionCount
    );
    setActiveSession({ mode, questions: picked, isDailyChallenge: false });
  };

  const handleStartDailyChallenge = () => {
    const dailyQ = getDailyChallengeQuestion(allQuestions, effectiveNow);
    setActiveSession({
      mode: 'blind',
      questions: [dailyQ],
      isDailyChallenge: true,
    });
  };

  const handlePracticeQuestion = (question: QuestionItem) => {
    setActiveSession({
      mode: 'blind',
      questions: [question],
      isDailyChallenge: false,
    });
  };

  const handleRecordAttempt = (
    question: QuestionItem,
    breakdown: EvaluationBreakdown,
    isDailyChallenge: boolean
  ) => {
    setArenaState((prev) => {
      const nowMs = getEffectiveNow(prev.profile.simulatedDayOffset);
      const existingRecord = prev.spacedRecords[question.id];
      const nextRecord = updateSpacedRecord(existingRecord, breakdown, nowMs);

      const { updatedProfile, levelUpEvent: lvlEvt, newBadges } = applyProgressionUpdate(
        prev.profile,
        breakdown,
        nowMs,
        isDailyChallenge
      );

      if (lvlEvt) setLevelUpEvent(lvlEvt);
      if (newBadges.length > 0) {
        setPendingBadges((cur) => Array.from(new Set([...cur, ...newBadges])));
      }

      const log: AttemptLog = {
        id: `att-${nowMs}-${Math.random().toString(36).slice(2, 7)}`,
        questionId: question.id,
        subject: question.subject,
        chapter: question.chapter,
        mode: breakdown.mode,
        marks: question.marks,
        recallAccuracy: breakdown.recallAccuracy,
        keywordCoverage: breakdown.keywordCoverage,
        completeness: breakdown.completeness,
        structureScore: breakdown.structureScore,
        compositeScore: breakdown.compositeScore,
        retrievalTimeSeconds: breakdown.retrievalTimeSeconds,
        isDelayedRetention: breakdown.mode === 'delayed',
        delayedIntervalDays: existingRecord?.intervalDays,
        outcome: breakdown.outcome,
        timestamp: nowMs,
      };

      return {
        ...prev,
        profile: updatedProfile,
        spacedRecords: {
          ...prev.spacedRecords,
          [question.id]: nextRecord,
        },
        attemptLogs: [log, ...prev.attemptLogs].slice(0, 250),
      };
    });
  };

  const handleCompleteExam = (
    summary: ExamPaperSummary,
    items: Array<{ question: QuestionItem; breakdown: EvaluationBreakdown }>
  ) => {
    setArenaState((prev) => {
      const nowMs = getEffectiveNow(prev.profile.simulatedDayOffset);
      let nextProfile = { ...prev.profile };
      const nextSpaced = { ...prev.spacedRecords };
      const newLogs: AttemptLog[] = [];
      let latestLvlEvent: LevelUpEvent | null = null;
      const accumulatedUnlockedModes = new Set<GameModeId>();
      const collectedBadges = new Set<string>();

      for (const { question, breakdown } of items) {
        const existingRec = nextSpaced[question.id];
        nextSpaced[question.id] = updateSpacedRecord(existingRec, breakdown, nowMs);

        const res = applyProgressionUpdate(nextProfile, breakdown, nowMs, false);
        nextProfile = res.updatedProfile;
        if (res.levelUpEvent) {
          res.levelUpEvent.newlyUnlockedModes.forEach((m) => accumulatedUnlockedModes.add(m));
          latestLvlEvent = {
            previousLevel: prev.profile.level,
            newLevel: res.levelUpEvent.newLevel,
            newStage: res.levelUpEvent.newStage,
            newlyUnlockedModes: Array.from(accumulatedUnlockedModes),
          };
        }
        res.newBadges.forEach((b) => collectedBadges.add(b));

        newLogs.push({
          id: `exam-att-${nowMs}-${question.id}`,
          questionId: question.id,
          subject: question.subject,
          chapter: question.chapter,
          mode: 'exam',
          marks: question.marks,
          recallAccuracy: breakdown.recallAccuracy,
          keywordCoverage: breakdown.keywordCoverage,
          completeness: breakdown.completeness,
          structureScore: breakdown.structureScore,
          compositeScore: breakdown.compositeScore,
          retrievalTimeSeconds: breakdown.retrievalTimeSeconds,
          isDelayedRetention: false,
          outcome: breakdown.outcome,
          timestamp: nowMs,
        });
      }

      if (summary.accuracy >= 75 && !nextProfile.unlockedBadgeIds.includes('exam-survivor')) {
        nextProfile.unlockedBadgeIds = [...nextProfile.unlockedBadgeIds, 'exam-survivor'];
        collectedBadges.add('exam-survivor');
      }

      if (latestLvlEvent) setLevelUpEvent(latestLvlEvent);
      if (collectedBadges.size > 0) {
        setPendingBadges((cur) => Array.from(new Set([...cur, ...Array.from(collectedBadges)])));
      }

      return {
        ...prev,
        profile: nextProfile,
        spacedRecords: nextSpaced,
        attemptLogs: [...newLogs, ...prev.attemptLogs].slice(0, 250),
        examHistory: [summary, ...prev.examHistory].slice(0, 50),
      };
    });
  };

  const handleSaveCustomQuestion = (
    question: QuestionItem,
    linkedNote?: CustomNoteEntry
  ) => {
    setArenaState((prev) => {
      const badgeAlready = prev.profile.unlockedBadgeIds.includes('note-author');
      if (!badgeAlready) {
        setPendingBadges((cur) => Array.from(new Set([...cur, 'note-author'])));
      }
      return {
        ...prev,
        profile: badgeAlready
          ? prev.profile
          : {
              ...prev.profile,
              unlockedBadgeIds: [...prev.profile.unlockedBadgeIds, 'note-author'],
            },
        customQuestions: [question, ...prev.customQuestions],
        customNotes: linkedNote ? [linkedNote, ...prev.customNotes] : prev.customNotes,
      };
    });
  };

  const handleDeleteCustomQuestion = (questionId: string) => {
    setArenaState((prev) => ({
      ...prev,
      customQuestions: prev.customQuestions.filter((q) => q.id !== questionId),
    }));
  };

  const handleAdvanceSimulatedDay = (days: number) => {
    setArenaState((prev) => {
      const nextOffset = prev.profile.simulatedDayOffset + days;
      const nextNow = getEffectiveNow(nextOffset);
      if (activeSession?.mode === 'delayed') {
        const refreshedDue = getDelayedReviewQueue(
          allQuestions,
          prev.spacedRecords,
          nextNow
        )
          .filter((d) => d.isDueNow)
          .map((d) => d.question);
        setActiveSession({
          mode: 'delayed',
          questions: refreshedDue.slice(0, 4),
          isDailyChallenge: false,
        });
      }
      return {
        ...prev,
        profile: {
          ...prev.profile,
          simulatedDayOffset: nextOffset,
        },
      };
    });
  };

  const handleImportData = (rawJson: string): boolean => {
    try {
      const parsed = JSON.parse(rawJson) as ArenaPersistedState;
      if (!parsed || typeof parsed !== 'object' || !parsed.profile) return false;
      setArenaState(parsed);
      return true;
    } catch {
      return false;
    }
  };

  const handleResetProgress = () => {
    const fresh = resetArenaState();
    setArenaState(fresh);
    setActiveSession(null);
    setActiveView('arena');
  };

  return (
    <div className="min-h-screen bg-[#11100E] text-[#F3EFE6] flex flex-col">
      <TopBar
        activeView={activeView}
        onNavigate={(view) => {
          setActiveSession(null);
          setActiveView(view);
        }}
        onStartDailyChallenge={handleStartDailyChallenge}
        dailyCompleted={dailyCompleted}
        inActiveSession={Boolean(activeSession)}
      />

      <main className="flex-1">
        {activeSession ? (
          activeSession.mode === 'exam' ? (
            <ExamSimulation
              questions={activeSession.questions}
              level={arenaState.profile.level}
              onCompleteExam={handleCompleteExam}
              onExit={() => setActiveSession(null)}
            />
          ) : (
            <RecallSession
              mode={activeSession.mode}
              questions={activeSession.questions}
              level={arenaState.profile.level}
              isDailyChallenge={activeSession.isDailyChallenge}
              dueQueue={dueItems}
              simulatedDayOffset={arenaState.profile.simulatedDayOffset}
              onAdvanceSimulatedDay={handleAdvanceSimulatedDay}
              onRecordAttempt={handleRecordAttempt}
              onExit={() => setActiveSession(null)}
            />
          )
        ) : activeView === 'dashboard' ? (
          <StudentDashboard
            profile={arenaState.profile}
            questions={allQuestions}
            attemptLogs={arenaState.attemptLogs}
            spacedRecords={arenaState.spacedRecords}
            examHistory={arenaState.examHistory}
            dueItems={dueItems}
            onPracticeQuestion={handlePracticeQuestion}
            onExportData={() => arenaState}
            onImportData={handleImportData}
            onResetProgress={handleResetProgress}
          />
        ) : activeView === 'progression' ? (
          <ProgressionMap profile={arenaState.profile} />
        ) : activeView === 'studio' ? (
          <NoteStudio
            customNotes={arenaState.customNotes}
            customQuestions={arenaState.customQuestions}
            onSaveCustomQuestion={handleSaveCustomQuestion}
            onDeleteCustomQuestion={handleDeleteCustomQuestion}
            onPracticeQuestion={handlePracticeQuestion}
          />
        ) : (
          <ArenaHub
            profile={arenaState.profile}
            subjects={subjects}
            selectedSubject={selectedSubject}
            onSelectSubject={setSelectedSubject}
            onStartMode={handleStartMode}
            dueItems={dueItems}
            remediationQuestions={remediationQuestions}
            onStartDailyChallenge={handleStartDailyChallenge}
            dailyCompleted={dailyCompleted}
          />
        )}
      </main>

      <LevelUpOverlay
        levelUpEvent={levelUpEvent}
        newBadges={pendingBadges}
        onDismiss={() => {
          setLevelUpEvent(null);
          setPendingBadges([]);
        }}
      />
    </div>
  );
}
