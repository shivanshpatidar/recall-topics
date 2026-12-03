import React, { useRef } from 'react';
import { ArrowRight, Download, RotateCcw, Upload } from 'lucide-react';
import { computeDashboardMetrics, getStageForLevel } from '../services/progression';
import { DueRetentionItem } from '../services/spacedScheduler';
import {
  ArenaPersistedState,
  AttemptLog,
  ExamPaperSummary,
  QuestionItem,
  SpacedRecallRecord,
  StudentProfile,
} from '../types/arena';

interface StudentDashboardProps {
  profile: StudentProfile;
  questions: QuestionItem[];
  attemptLogs: AttemptLog[];
  spacedRecords: Record<string, SpacedRecallRecord>;
  examHistory: ExamPaperSummary[];
  dueItems: DueRetentionItem[];
  onPracticeQuestion: (question: QuestionItem) => void;
  onExportData: () => ArenaPersistedState;
  onImportData: (rawJson: string) => boolean;
  onResetProgress: () => void;
}

export const StudentDashboard: React.FC<StudentDashboardProps> = ({
  profile,
  questions,
  attemptLogs,
  spacedRecords,
  examHistory,
  dueItems,
  onPracticeQuestion,
  onExportData,
  onImportData,
  onResetProgress,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const stage = getStageForLevel(profile.level);
  const metrics = computeDashboardMetrics(questions, attemptLogs, spacedRecords, examHistory);

  const handleDownloadBackup = () => {
    const data = onExportData();
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `exam-recall-arena-backup-L${profile.level}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleUploadBackup = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onImportData(reader.result);
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div className="mx-auto max-w-[1200px] px-6 py-10 space-y-10">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#2E2A24] pb-6">
        <div>
          <p className="text-xs text-[#A69E92]">Personalised Student Telemetry</p>
          <h1 className="font-display mt-1 text-3xl font-semibold text-[#F3EFE6]">
            Memory & Exam Readiness Dashboard
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleDownloadBackup}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#2E2A24] bg-[#1A1815] px-3.5 py-2 text-xs font-medium text-[#F3EFE6] hover:border-[#3F3931] cursor-pointer"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Export Backup</span>
          </button>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#2E2A24] bg-[#1A1815] px-3.5 py-2 text-xs font-medium text-[#F3EFE6] hover:border-[#3F3931] cursor-pointer"
          >
            <Upload className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Import Backup</span>
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json"
            onChange={handleUploadBackup}
            className="hidden"
          />
          <button
            type="button"
            onClick={onResetProgress}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#E05A47]/40 bg-[#1A1815] px-3.5 py-2 text-xs font-medium text-[#E05A47] hover:border-[#E05A47] cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Reset Progress</span>
          </button>
        </div>
      </div>

      {/* Core 6 Metrics Row (No IQ scores) */}
      <section className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        <div className="rounded-xl border border-[#2E2A24] bg-[#1A1815] p-5">
          <p className="text-xs text-[#A69E92]">Current Level</p>
          <p className="font-mono mt-2 text-2xl font-semibold text-[#D99B26] tabular-nums">
            {profile.level} / 50
          </p>
          <p className="mt-1 text-xs text-[#A69E92] truncate">{stage.name}</p>
        </div>

        <div className="rounded-xl border border-[#2E2A24] bg-[#1A1815] p-5">
          <p className="text-xs text-[#A69E92]">Questions Recalled</p>
          <p className="font-mono mt-2 text-2xl font-semibold text-[#F3EFE6] tabular-nums">
            {metrics.totalRecalledCount}
          </p>
          <p className="mt-1 text-xs text-[#A69E92] tabular-nums">
            of {metrics.totalAttempts} attempts
          </p>
        </div>

        <div className="rounded-xl border border-[#2E2A24] bg-[#1A1815] p-5">
          <p className="text-xs text-[#A69E92]">Recall Accuracy</p>
          <p className="font-mono mt-2 text-2xl font-semibold text-[#F3EFE6] tabular-nums">
            {metrics.totalAttempts > 0 ? `${metrics.overallAccuracy}%` : '—'}
          </p>
          <p className="mt-1 text-xs text-[#A69E92]">Weighted concept hit</p>
        </div>

        <div className="rounded-xl border border-[#2E2A24] bg-[#1A1815] p-5">
          <p className="text-xs text-[#A69E92]">Long-Term Retention</p>
          <p className="font-mono mt-2 text-2xl font-semibold text-[#F3EFE6] tabular-nums">
            {metrics.longTermRetention !== null ? `${metrics.longTermRetention}%` : '—'}
          </p>
          <p className="mt-1 text-xs text-[#A69E92]">Delayed Recall pass rate</p>
        </div>

        <div className="rounded-xl border border-[#2E2A24] bg-[#1A1815] p-5">
          <p className="text-xs text-[#A69E92]">Avg Response Time</p>
          <p className="font-mono mt-2 text-2xl font-semibold text-[#F3EFE6] tabular-nums">
            {metrics.totalAttempts > 0 ? `${metrics.avgResponseTime}s` : '—'}
          </p>
          <p className="mt-1 text-xs text-[#A69E92]">Per prompt retrieval</p>
        </div>

        <div className="rounded-xl border border-[#2E2A24] bg-[#1A1815] p-5">
          <p className="text-xs text-[#A69E92]">Exam Simulation</p>
          <p className="font-mono mt-2 text-2xl font-semibold text-[#F3EFE6] tabular-nums">
            {metrics.examAvgAccuracy !== null ? `${metrics.examAvgAccuracy}%` : '—'}
          </p>
          <p className="mt-1 text-xs text-[#A69E92] tabular-nums">
            {metrics.examCount} paper{metrics.examCount === 1 ? '' : 's'} graded
          </p>
        </div>
      </section>

      {/* Two-Column Diagnostic Split */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Frequently Forgotten Topics */}
        <div className="lg:col-span-6 rounded-xl border border-[#2E2A24] bg-[#1A1815] p-6 space-y-4">
          <div>
            <h2 className="font-display text-xl font-semibold text-[#F3EFE6]">
              Frequently Forgotten Topics
            </h2>
            <p className="mt-1 text-xs text-[#A69E92]">
              Chapters with incomplete or missed closed-book retrievals.
            </p>
          </div>

          {metrics.frequentlyForgottenTopics.length === 0 ? (
            <p className="py-6 text-sm text-[#A69E92]">
              No weak topics recorded yet. Complete recall sessions to populate memory diagnostics.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-[#2E2A24] text-[#A69E92]">
                    <th className="py-2.5 font-medium">Chapter</th>
                    <th className="py-2.5 font-medium">Subject</th>
                    <th className="py-2.5 text-right font-medium">Attempts</th>
                    <th className="py-2.5 text-right font-medium">Miss Rate</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#2E2A24]">
                  {metrics.frequentlyForgottenTopics.map((topic) => (
                    <tr key={`${topic.subject}-${topic.chapter}`} className="hover:bg-[#221F1B]/60">
                      <td className="py-3 font-medium text-[#F3EFE6]">{topic.chapter}</td>
                      <td className="py-3 text-[#A69E92]">{topic.subject}</td>
                      <td className="py-3 text-right font-mono tabular-nums text-[#F3EFE6]">
                        {topic.attempts}
                      </td>
                      <td className="py-3 text-right font-mono tabular-nums text-[#E05A47]">
                        {topic.missRate}%
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Recommended Revision Topics */}
        <div className="lg:col-span-6 rounded-xl border border-[#2E2A24] bg-[#1A1815] p-6 space-y-4">
          <div>
            <h2 className="font-display text-xl font-semibold text-[#F3EFE6]">
              Recommended Revision Topics
            </h2>
            <p className="mt-1 text-xs text-[#A69E92]">
              High-yield targets prioritized by remediation status and coverage gaps.
            </p>
          </div>

          {metrics.recommendedTopics.length === 0 ? (
            <p className="py-6 text-sm text-[#A69E92]">
              All attempted concepts are currently consolidated. Try higher-tier chapters in the Arena.
            </p>
          ) : (
            <div className="divide-y divide-[#2E2A24]">
              {metrics.recommendedTopics.map((rec, i) => {
                const targetQ = questions.find((q) => q.id === rec.questionId);
                return (
                  <div
                    key={`${rec.subject}-${i}`}
                    className="py-3.5 flex items-center justify-between gap-4"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-[#F3EFE6] truncate">{rec.subject}</p>
                      <p className="mt-0.5 text-xs text-[#A69E92] truncate">{rec.reason}</p>
                    </div>
                    {targetQ && (
                      <button
                        type="button"
                        onClick={() => onPracticeQuestion(targetQ)}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-[#3F3931] bg-[#221F1B] px-3 py-1.5 text-xs font-medium text-[#F3EFE6] hover:border-[#D99B26] hover:text-[#D99B26] whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <span>Drill</span>
                        <ArrowRight className="h-3 w-3" />
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* Spaced Schedule & Exam Simulation History */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-7 rounded-xl border border-[#2E2A24] bg-[#1A1815] p-6 space-y-4">
          <div>
            <h2 className="font-display text-xl font-semibold text-[#F3EFE6]">
              Spaced Retention Schedule (1d · 3d · 7d · 14d)
            </h2>
            <p className="mt-1 text-xs text-[#A69E92]">
              Cards tracked across expanding delay intervals based on your recall stability.
            </p>
          </div>

          {dueItems.length === 0 ? (
            <p className="py-6 text-sm text-[#A69E92]">
              Complete your first retrieval session to enroll concepts into the 1d, 3d, 7d, and 14d spaced schedule.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-[#2E2A24] text-[#A69E92]">
                    <th className="py-2.5 font-medium">Concept</th>
                    <th className="py-2.5 text-right font-medium">Interval</th>
                    <th className="py-2.5 text-right font-medium">Last Score</th>
                    <th className="py-2.5 text-right font-medium">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#2E2A24]">
                  {dueItems.slice(0, 8).map((item) => (
                    <tr key={item.question.id} className="hover:bg-[#221F1B]/60">
                      <td className="py-3 pr-4">
                        <p className="font-medium text-[#F3EFE6] truncate max-w-[260px]">
                          {item.question.prompt}
                        </p>
                        <p className="text-[#A69E92]">{item.question.subject}</p>
                      </td>
                      <td className="py-3 text-right font-mono tabular-nums text-[#F3EFE6]">
                        {item.record.intervalDays}d
                      </td>
                      <td className="py-3 text-right font-mono tabular-nums text-[#F3EFE6]">
                        {item.record.lastAccuracy}%
                      </td>
                      <td className="py-3 text-right">
                        <span
                          className={
                            item.isDueNow
                              ? 'text-[#D99B26] font-medium'
                              : 'text-[#38A169]'
                          }
                        >
                          {item.record.needsRemediation
                            ? 'Remediation Due'
                            : item.isDueNow
                              ? 'Due Now'
                              : `In ${Math.max(1, Math.ceil(-item.overdueDays))}d`}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Exam Simulation Performance */}
        <div className="lg:col-span-5 rounded-xl border border-[#2E2A24] bg-[#1A1815] p-6 space-y-4">
          <div>
            <h2 className="font-display text-xl font-semibold text-[#F3EFE6]">
              Exam Simulation History
            </h2>
            <p className="mt-1 text-xs text-[#A69E92]">
              Multi-mark paper results scored on accuracy, completeness, and structure.
            </p>
          </div>

          {examHistory.length === 0 ? (
            <p className="py-6 text-sm text-[#A69E92]">
              Exam Simulation unlocks at Level 31 (Stage 4: Exam Pressure). Completed papers will appear here.
            </p>
          ) : (
            <div className="divide-y divide-[#2E2A24]">
              {examHistory.slice(0, 5).map((paper) => (
                <div key={paper.id} className="py-3.5 space-y-1">
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-medium text-[#F3EFE6]">{paper.title}</span>
                    <span className="font-mono text-[#D99B26] tabular-nums">
                      {paper.earnedMarks} / {paper.totalMarks}
                    </span>
                  </div>
                  <div className="flex items-center gap-3 text-xs text-[#A69E92] font-mono tabular-nums">
                    <span>Acc {paper.accuracy}%</span>
                    <span>·</span>
                    <span>Comp {paper.completeness}%</span>
                    <span>·</span>
                    <span>Struct {paper.structureScore}%</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
};
