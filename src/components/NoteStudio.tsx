import React, { useState } from 'react';
import { ArrowRight, BookPlus, Sparkles, Trash2 } from 'lucide-react';
import { offlineNoteParserService } from '../services/noteParser';
import { CustomNoteEntry, QuestionItem, QuestionMarks } from '../types/arena';

interface NoteStudioProps {
  customNotes: CustomNoteEntry[];
  customQuestions: QuestionItem[];
  onSaveCustomQuestion: (question: QuestionItem, linkedNote?: CustomNoteEntry) => void;
  onDeleteCustomQuestion: (questionId: string) => void;
  onPracticeQuestion: (question: QuestionItem) => void;
}

export const NoteStudio: React.FC<NoteStudioProps> = ({
  customNotes,
  customQuestions,
  onSaveCustomQuestion,
  onDeleteCustomQuestion,
  onPracticeQuestion,
}) => {
  const [noteTitle, setNoteTitle] = useState('');
  const [noteSubject, setNoteSubject] = useState('Database Systems');
  const [rawNotes, setRawNotes] = useState('');

  // Q&A Authoring Form
  const [prompt, setPrompt] = useState('');
  const [chapter, setChapter] = useState('');
  const [marks, setMarks] = useState<QuestionMarks>(5);
  const [modelAnswer, setModelAnswer] = useState('');
  const [keywordsText, setKeywordsText] = useState('');
  const [definition, setDefinition] = useState('');
  const [workingSteps, setWorkingSteps] = useState('');
  const [diagramOrFormula, setDiagramOrFormula] = useState('');
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const handleDraftFromNotes = async () => {
    if (!rawNotes.trim()) {
      setStatusMessage('Paste study notes above before extracting a recall draft.');
      return;
    }
    const drafts = await offlineNoteParserService.draftFromNotes(
      rawNotes,
      noteSubject,
      noteTitle
    );
    const first = drafts[0];
    if (!first) return;

    setChapter(first.chapter ?? (noteTitle || 'Custom Notes'));
    setPrompt(first.prompt ?? '');
    setModelAnswer(first.modelAnswer ?? rawNotes.trim());
    setKeywordsText((first.keywords ?? []).map((k) => k.term).join(', '));
    setDefinition(first.structure?.definition ?? '');
    setWorkingSteps((first.structure?.workingSteps ?? []).join('\n'));
    setStatusMessage(
      'Extracted candidate keywords and structure offline. Review or refine before saving.'
    );
  };

  const handleCreateQuestion = (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim() || !modelAnswer.trim()) {
      setStatusMessage('Please enter both a Question Prompt and a Model Answer.');
      return;
    }

    const parsedKeywords = keywordsText
      .split(',')
      .map((s) => s.trim())
      .filter((s) => s.length > 0)
      .map((term) => ({ term, weight: 1.3 }));

    if (parsedKeywords.length === 0) {
      setStatusMessage('Add at least one comma-separated keyword for closed-book matching.');
      return;
    }

    const now = Date.now();
    const questionId = `custom-q-${now}`;
    const stepsArray = workingSteps
      .split('\n')
      .map((l) => l.trim())
      .filter((l) => l.length > 0);

    const newQuestion: QuestionItem = {
      id: questionId,
      subject: noteSubject.trim() || 'Custom Notes',
      chapter: chapter.trim() || noteTitle.trim() || 'Personal Study Deck',
      marks,
      difficultyTier: marks === 10 ? 3 : marks === 5 ? 2 : 1,
      prompt: prompt.trim(),
      modelAnswer: modelAnswer.trim(),
      keywords: parsedKeywords,
      structure: {
        definition: definition.trim() || modelAnswer.trim().split(/(?<=[.!?])\s+/)[0] || '',
        explanation: modelAnswer.trim(),
        features: parsedKeywords.slice(0, 4).map((k) => `Covers key concept: ${k.term}`),
        workingSteps: stepsArray,
        advantages: [],
        applications: [],
        diagramOrFormula: diagramOrFormula.trim() || undefined,
      },
      keyTakeaway: definition.trim() || modelAnswer.trim().slice(0, 140),
      source: 'custom',
      createdAt: now,
    };

    const linkedNote: CustomNoteEntry | undefined = rawNotes.trim()
      ? {
          id: `note-${now}`,
          title: noteTitle.trim() || chapter.trim() || 'Study Note',
          subject: newQuestion.subject,
          rawNotes: rawNotes.trim(),
          linkedQuestionIds: [questionId],
          createdAt: now,
        }
      : undefined;

    onSaveCustomQuestion(newQuestion, linkedNote);
    setPrompt('');
    setChapter('');
    setModelAnswer('');
    setKeywordsText('');
    setDefinition('');
    setWorkingSteps('');
    setDiagramOrFormula('');
    setRawNotes('');
    setNoteTitle('');
    setStatusMessage('Saved custom recall card to your local browser deck.');
  };

  return (
    <div className="mx-auto max-w-[1200px] px-6 py-10 space-y-10">
      <div className="border-b border-[#2E2A24] pb-6">
        <p className="text-xs text-[#A69E92]">Custom Curriculum & Note Authoring</p>
        <h1 className="font-display mt-1 text-3xl font-semibold text-[#F3EFE6]">
          Note & Question Studio
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-[#A69E92]">
          Paste lecture notes to extract candidate keywords offline, or author your own closed-book CS/SE recall questions stored locally in your browser.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Note Paster + Manual Q&A Editor */}
        <div className="lg:col-span-7 space-y-6">
          {/* Step 1: Paste Notes */}
          <div className="rounded-xl border border-[#2E2A24] bg-[#1A1815] p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-[#F3EFE6]">
                01. Paste Study Notes (Optional Draft Helper)
              </h2>
              <span className="text-xs text-[#A69E92]">Runs locally offline</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="note-title" className="block text-xs text-[#A69E92] mb-1.5">
                  Topic / Note Title
                </label>
                <input
                  id="note-title"
                  type="text"
                  value={noteTitle}
                  onChange={(e) => setNoteTitle(e.target.value)}
                  placeholder="e.g. Two-Phase Locking (2PL)"
                  className="w-full rounded-lg border border-[#2E2A24] bg-[#11100E] px-3.5 py-2 text-sm text-[#F3EFE6] focus:border-[#D99B26] focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="note-subject" className="block text-xs text-[#A69E92] mb-1.5">
                  Subject Deck
                </label>
                <input
                  id="note-subject"
                  type="text"
                  value={noteSubject}
                  onChange={(e) => setNoteSubject(e.target.value)}
                  placeholder="e.g. Database Systems"
                  className="w-full rounded-lg border border-[#2E2A24] bg-[#11100E] px-3.5 py-2 text-sm text-[#F3EFE6] focus:border-[#D99B26] focus:outline-none"
                />
              </div>
            </div>

            <textarea
              rows={5}
              value={rawNotes}
              onChange={(e) => setRawNotes(e.target.value)}
              placeholder="Paste your lecture summary, textbook excerpt, or algorithm notes here..."
              className="w-full rounded-lg border border-[#2E2A24] bg-[#11100E] p-3.5 text-sm leading-relaxed text-[#F3EFE6] placeholder:text-[#A69E92]/50 focus:border-[#D99B26] focus:outline-none"
            />

            <div className="flex items-center justify-between gap-4">
              <p className="text-xs text-[#A69E92]">
                Extracts technical terms and summary structure into the Q&A form below.
              </p>
              <button
                type="button"
                onClick={handleDraftFromNotes}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#3F3931] bg-[#221F1B] px-4 py-2 text-xs font-semibold text-[#F3EFE6] hover:border-[#D99B26] whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Sparkles className="h-3.5 w-3.5 text-[#D99B26]" aria-hidden="true" />
                <span>Extract Draft</span>
              </button>
            </div>
          </div>

          {/* Step 2: Author Structured Recall Question */}
          <form
            onSubmit={handleCreateQuestion}
            className="rounded-xl border border-[#2E2A24] bg-[#1A1815] p-6 space-y-4"
          >
            <h2 className="text-base font-semibold text-[#F3EFE6]">
              02. Finalize Closed-Book Recall Card
            </h2>

            {statusMessage && (
              <div className="rounded-lg border border-[#D99B26]/40 bg-[#221F1B] px-4 py-2.5 text-xs text-[#F3EFE6]">
                {statusMessage}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="sm:col-span-2">
                <label htmlFor="qa-chapter" className="block text-xs text-[#A69E92] mb-1.5">
                  Chapter / Subtopic
                </label>
                <input
                  id="qa-chapter"
                  type="text"
                  value={chapter}
                  onChange={(e) => setChapter(e.target.value)}
                  placeholder="e.g. Concurrency Control"
                  className="w-full rounded-lg border border-[#2E2A24] bg-[#11100E] px-3.5 py-2 text-sm text-[#F3EFE6] focus:border-[#D99B26] focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="qa-marks" className="block text-xs text-[#A69E92] mb-1.5">
                  Exam Marks
                </label>
                <select
                  id="qa-marks"
                  value={marks}
                  onChange={(e) => setMarks(Number(e.target.value) as QuestionMarks)}
                  className="w-full rounded-lg border border-[#2E2A24] bg-[#11100E] px-3.5 py-2 text-sm text-[#F3EFE6] focus:border-[#D99B26] focus:outline-none"
                >
                  <option value={2}>2 Marks (Short)</option>
                  <option value={5}>5 Marks (Standard)</option>
                  <option value={10}>10 Marks (Deep)</option>
                </select>
              </div>
            </div>

            <div>
              <label htmlFor="qa-prompt" className="block text-xs text-[#A69E92] mb-1.5">
                Question Prompt (Shown Closed-Book)
              </label>
              <input
                id="qa-prompt"
                type="text"
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="e.g. Explain Strict Two-Phase Locking and why it prevents cascading aborts."
                className="w-full rounded-lg border border-[#2E2A24] bg-[#11100E] px-3.5 py-2 text-sm text-[#F3EFE6] focus:border-[#D99B26] focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="qa-model" className="block text-xs text-[#A69E92] mb-1.5">
                Model Answer (Hidden Until Submission)
              </label>
              <textarea
                id="qa-model"
                rows={4}
                value={modelAnswer}
                onChange={(e) => setModelAnswer(e.target.value)}
                placeholder="Write the complete canonical answer..."
                className="w-full rounded-lg border border-[#2E2A24] bg-[#11100E] p-3.5 text-sm text-[#F3EFE6] focus:border-[#D99B26] focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="qa-keywords" className="block text-xs text-[#A69E92] mb-1.5">
                Required Keywords (Comma-Separated)
              </label>
              <input
                id="qa-keywords"
                type="text"
                value={keywordsText}
                onChange={(e) => setKeywordsText(e.target.value)}
                placeholder="e.g. growing phase, shrinking phase, serializability, cascading abort, commit"
                className="w-full rounded-lg border border-[#2E2A24] bg-[#11100E] px-3.5 py-2 text-sm text-[#F3EFE6] focus:border-[#D99B26] focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="qa-def" className="block text-xs text-[#A69E92] mb-1.5">
                  Core Definition (Optional)
                </label>
                <input
                  id="qa-def"
                  type="text"
                  value={definition}
                  onChange={(e) => setDefinition(e.target.value)}
                  placeholder="One-sentence formal definition"
                  className="w-full rounded-lg border border-[#2E2A24] bg-[#11100E] px-3.5 py-2 text-sm text-[#F3EFE6] focus:border-[#D99B26] focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="qa-formula" className="block text-xs text-[#A69E92] mb-1.5">
                  Formula / ASCII Diagram (Optional)
                </label>
                <input
                  id="qa-formula"
                  type="text"
                  value={diagramOrFormula}
                  onChange={(e) => setDiagramOrFormula(e.target.value)}
                  placeholder="e.g. Growing (Acquire) -> Shrinking (Release)"
                  className="w-full rounded-lg border border-[#2E2A24] bg-[#11100E] px-3.5 py-2 font-mono text-xs text-[#F3EFE6] focus:border-[#D99B26] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label htmlFor="qa-steps" className="block text-xs text-[#A69E92] mb-1.5">
                Working / Algorithm Steps (One per line, optional)
              </label>
              <textarea
                id="qa-steps"
                rows={3}
                value={workingSteps}
                onChange={(e) => setWorkingSteps(e.target.value)}
                placeholder="Step 1: Acquire shared or exclusive lock..."
                className="w-full rounded-lg border border-[#2E2A24] bg-[#11100E] p-3 text-sm text-[#F3EFE6] focus:border-[#D99B26] focus:outline-none"
              />
            </div>

            <div className="flex justify-end pt-2">
              <button
                type="submit"
                className="inline-flex items-center gap-2 rounded-lg bg-[#D99B26] px-5 py-2.5 text-sm font-semibold text-[#11100E] hover:bg-[#E5AC3B] transition-colors cursor-pointer"
              >
                <BookPlus className="h-4 w-4" aria-hidden="true" />
                <span>Save Recall Card</span>
              </button>
            </div>
          </form>
        </div>

        {/* Right: Saved Custom Cards & Notes */}
        <aside className="lg:col-span-5 space-y-6">
          <div className="rounded-xl border border-[#2E2A24] bg-[#1A1815] p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-[#F3EFE6]">
                Your Custom Recall Deck
              </h2>
              <span className="font-mono text-xs text-[#A69E92] tabular-nums">
                {customQuestions.length} cards
              </span>
            </div>

            {customQuestions.length === 0 ? (
              <p className="py-6 text-sm text-[#A69E92]">
                No custom recall cards saved yet. Paste lecture notes or author a card on the left to add it to every Arena game mode.
              </p>
            ) : (
              <div className="divide-y divide-[#2E2A24]">
                {customQuestions.map((q) => (
                  <div key={q.id} className="py-4 space-y-2.5">
                    <div className="flex items-center justify-between text-xs text-[#A69E92]">
                      <span>
                        {q.subject} · {q.marks} Marks
                      </span>
                      <span>{q.keywords.length} keywords</span>
                    </div>
                    <p className="text-sm font-medium text-[#F3EFE6]">{q.prompt}</p>
                    <div className="flex items-center justify-between pt-1">
                      <button
                        type="button"
                        onClick={() => onPracticeQuestion(q)}
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#D99B26] hover:text-[#E5AC3B] cursor-pointer"
                      >
                        <span>Drill Blind Recall</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteCustomQuestion(q.id)}
                        aria-label={`Delete ${q.prompt}`}
                        className="text-xs text-[#A69E92] hover:text-[#E05A47] inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        <span>Remove</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {customNotes.length > 0 && (
            <div className="rounded-xl border border-[#2E2A24] bg-[#1A1815] p-6 space-y-3">
              <h3 className="text-sm font-semibold text-[#F3EFE6]">Saved Source Notes</h3>
              <div className="divide-y divide-[#2E2A24]">
                {customNotes.map((n) => (
                  <div key={n.id} className="py-3 text-xs">
                    <p className="font-medium text-[#F3EFE6]">{n.title}</p>
                    <p className="mt-0.5 text-[#A69E92] line-clamp-2">{n.rawNotes}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
};
