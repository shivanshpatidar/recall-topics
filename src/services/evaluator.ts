import {
  AnswerEvaluatorService,
  EvaluationBreakdown,
  GameModeId,
  KeywordEvaluationResult,
  QuestionItem,
  SectionEvaluationResult,
  StructureSectionKey,
} from '../types/arena';

const STOPWORDS = new Set([
  'the', 'a', 'an', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for', 'of', 'with',
  'by', 'from', 'is', 'are', 'was', 'were', 'be', 'been', 'being', 'have', 'has', 'had',
  'do', 'does', 'did', 'that', 'this', 'these', 'those', 'it', 'its', 'as', 'into',
  'via', 'when', 'where', 'which', 'who', 'while', 'can', 'may', 'will', 'must',
  'not', 'no', 'only', 'such', 'than', 'then', 'so', 'if', 'each', 'all', 'one', 'two',
]);

export const STRUCTURE_SECTION_META: Array<{
  key: StructureSectionKey;
  label: string;
  placeholder: string;
}> = [
  {
    key: 'definition',
    label: '1. Definition',
    placeholder: 'State a crisp, closed-book formal definition of the concept...',
  },
  {
    key: 'explanation',
    label: '2. Explanation',
    placeholder: 'Explain the core intuition and why this mechanism exists...',
  },
  {
    key: 'features',
    label: '3. Key Features',
    placeholder: 'List the defining properties, invariants, or guarantees...',
  },
  {
    key: 'workingSteps',
    label: '4. Working / Steps',
    placeholder: 'Trace the step-by-step execution, algorithm, or protocol flow...',
  },
  {
    key: 'advantages',
    label: '5. Advantages',
    placeholder: 'Summarize engineering benefits and performance gains...',
  },
  {
    key: 'applications',
    label: '6. Applications',
    placeholder: 'Name concrete real-world systems or exam scenarios where it applies...',
  },
  {
    key: 'diagramOrFormula',
    label: '7. Diagram / Formula',
    placeholder: 'Write the governing formula, Big-O bound, or ASCII state/flow diagram...',
  },
];

function normalizeText(input: string): string {
  return input
    .toLowerCase()
    .replace(/[`*_~]/g, ' ')
    .replace(/[.,;:!?()[\]{}"']/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function stemToken(token: string): string {
  if (token.length <= 3) return token;
  if (token.endsWith('ies') && token.length > 4) return token.slice(0, -3) + 'y';
  if (token.endsWith('ing') && token.length > 5) return token.slice(0, -3);
  if (token.endsWith('ed') && token.length > 4) return token.slice(0, -2);
  if (token.endsWith('es') && token.length > 4) return token.slice(0, -2);
  if (token.endsWith('s') && !token.endsWith('ss') && token.length > 3) return token.slice(0, -1);
  return token;
}

function tokenizeSubstantive(input: string): string[] {
  return normalizeText(input)
    .split(' ')
    .filter((w) => w.length >= 2 && !STOPWORDS.has(w))
    .map(stemToken);
}

function phraseMatchesText(phrase: string, normalizedText: string, stemmedSet: Set<string>): boolean {
  const normPhrase = normalizeText(phrase);
  if (!normPhrase) return false;
  if (normalizedText.includes(normPhrase)) return true;

  const phraseTokens = normPhrase
    .split(' ')
    .filter((t) => t.length >= 2 && !STOPWORDS.has(t))
    .map(stemToken);

  if (phraseTokens.length === 0) return false;
  if (phraseTokens.length === 1) {
    return stemmedSet.has(phraseTokens[0]);
  }

  const hits = phraseTokens.filter((t) => stemmedSet.has(t)).length;
  return hits / phraseTokens.length >= 0.7;
}

function evaluateKeywordsAgainstText(
  question: QuestionItem,
  text: string
): KeywordEvaluationResult[] {
  const normalized = normalizeText(text);
  const stemmedSet = new Set(tokenizeSubstantive(text));

  return question.keywords.map((kw) => {
    if (phraseMatchesText(kw.term, normalized, stemmedSet)) {
      return { term: kw.term, matched: true, selfConfirmed: false, matchedVia: kw.term };
    }
    for (const syn of kw.synonyms ?? []) {
      if (phraseMatchesText(syn, normalized, stemmedSet)) {
        return { term: kw.term, matched: true, selfConfirmed: false, matchedVia: syn };
      }
    }
    return { term: kw.term, matched: false, selfConfirmed: false };
  });
}

function expectedSectionSummary(question: QuestionItem, key: StructureSectionKey): string {
  const val = question.structure[key];
  if (!val) return '';
  if (Array.isArray(val)) return val.join(' · ');
  return val;
}

function tokenOverlapScore(userText: string, expectedText: string): number {
  const expectedTokens = Array.from(new Set(tokenizeSubstantive(expectedText)));
  if (expectedTokens.length === 0) return 100;
  const userTokens = new Set(tokenizeSubstantive(userText));
  if (userTokens.size === 0) return 0;

  let hits = 0;
  for (const tok of expectedTokens) {
    if (userTokens.has(tok)) hits += 1;
  }

  // Scale slightly generously because concise paraphrases don't repeat every word
  const ratio = hits / expectedTokens.length;
  return Math.min(100, Math.round(ratio * 135));
}

function computeScores(
  question: QuestionItem,
  mode: GameModeId,
  keywordResults: KeywordEvaluationResult[],
  sectionResults: SectionEvaluationResult[],
  userWordCount: number,
  retrievalTimeSeconds: number,
  timeLimitSeconds?: number,
  timedOut = false
): Omit<
  EvaluationBreakdown,
  'questionId' | 'mode' | 'userResponse' | 'sectionResponses' | 'selfCheckCompleted'
> {
  // Keyword coverage weighted
  let totalWeight = 0;
  let earnedWeight = 0;
  question.keywords.forEach((kw, idx) => {
    const res = keywordResults[idx];
    totalWeight += kw.weight;
    if (res && (res.matched || res.selfConfirmed)) {
      earnedWeight += kw.weight;
    }
  });
  const keywordCoverage = totalWeight > 0 ? Math.round((earnedWeight / totalWeight) * 100) : 0;

  // Structure & completeness from sections
  const activeSections = sectionResults.filter((s) => s.expectedSummary.trim().length > 0);
  const sectionAvg =
    activeSections.length > 0
      ? Math.round(
          activeSections.reduce(
            (sum, s) => sum + (s.selfConfirmed ? Math.max(s.autoScore, 85) : s.autoScore),
            0
          ) / activeSections.length
        )
      : keywordCoverage;

  const filledSectionsCount = activeSections.filter(
    (s) => s.selfConfirmed || s.autoScore >= 35
  ).length;
  const sectionCoveragePct =
    activeSections.length > 0 ? Math.round((filledSectionsCount / activeSections.length) * 100) : keywordCoverage;

  // Word depth factor for free-form modes (prevents 3-word gaming)
  const targetMinWords = question.marks === 10 ? 45 : question.marks === 5 ? 25 : 12;
  const depthRatio = mode === 'keyword' ? 1 : Math.min(1, userWordCount / targetMinWords);

  let recallAccuracy: number;
  let completeness: number;
  let structureScore: number;

  if (mode === 'keyword') {
    recallAccuracy = keywordCoverage;
    completeness = keywordCoverage;
    structureScore = Math.min(100, Math.round(keywordCoverage * 0.9 + 10));
  } else if (mode === 'reconstruction') {
    structureScore = sectionCoveragePct;
    completeness = Math.round(sectionAvg * 0.65 + sectionCoveragePct * 0.35);
    recallAccuracy = Math.round(keywordCoverage * 0.45 + sectionAvg * 0.55);
  } else {
    // Blind, Rapid, Exam, Delayed
    structureScore = activeSections.length > 0 ? Math.round(sectionCoveragePct * 0.5 + sectionAvg * 0.5) : keywordCoverage;
    completeness = Math.round((keywordCoverage * 0.5 + sectionAvg * 0.5) * (0.45 + 0.55 * depthRatio));
    recallAccuracy = Math.round(keywordCoverage * 0.6 + sectionAvg * 0.4);
  }

  // Timeout penalty only applies under strict timed modes if response is thin
  if (timedOut && (mode === 'rapid' || mode === 'exam') && userWordCount < 8) {
    recallAccuracy = Math.min(recallAccuracy, 40);
    completeness = Math.min(completeness, 35);
  }

  // Accuracy-first composite: speed NEVER rescues low accuracy
  let compositeScore = Math.round(
    recallAccuracy * 0.4 + keywordCoverage * 0.3 + completeness * 0.2 + structureScore * 0.1
  );

  // Guardrail: never reward speed at expense of accuracy
  if (
    timeLimitSeconds &&
    retrievalTimeSeconds <= timeLimitSeconds * 0.65 &&
    recallAccuracy >= 80 &&
    !timedOut
  ) {
    compositeScore = Math.min(100, compositeScore + 3);
  }

  const outcome: 'recalled' | 'partial' | 'missed' =
    compositeScore >= 75 ? 'recalled' : compositeScore >= 45 ? 'partial' : 'missed';

  const masteryDelta = computeMasteryDelta(outcome, compositeScore, mode, question.marks);

  return {
    keywordResults,
    sectionResults,
    recallAccuracy,
    keywordCoverage,
    completeness,
    structureScore,
    compositeScore,
    retrievalTimeSeconds,
    timeLimitSeconds,
    timedOut,
    outcome,
    masteryDelta,
  };
}

export function computeMasteryDelta(
  outcome: 'recalled' | 'partial' | 'missed',
  compositeScore: number,
  mode: GameModeId,
  marks: number
): number {
  if (outcome === 'missed') {
    // Missed answers enter remediation rather than advancing level
    return 0;
  }
  const modeBonus =
    mode === 'exam' ? 18 : mode === 'delayed' ? 15 : mode === 'reconstruction' ? 12 : mode === 'rapid' ? 10 : 6;
  const markScale = marks === 10 ? 1.25 : marks === 5 ? 1.1 : 1.0;

  if (outcome === 'recalled') {
    const base = 42 + Math.round((compositeScore - 75) * 0.8) + modeBonus;
    return Math.round(base * markScale);
  }
  // Partial recall grants small consolidation credit
  return Math.round((16 + Math.round((compositeScore - 45) * 0.35)) * markScale);
}

export const offlineDeterministicEvaluator: AnswerEvaluatorService = {
  id: 'offline-deterministic-v1',

  evaluateFreeRecall(
    question,
    userAnswer,
    mode,
    retrievalTimeSeconds,
    timeLimitSeconds,
    timedOut = false
  ): EvaluationBreakdown {
    const trimmed = userAnswer.trim();
    const wordCount = trimmed ? trimmed.split(/\s+/).length : 0;
    const keywordResults = evaluateKeywordsAgainstText(question, trimmed);

    const sectionResults: SectionEvaluationResult[] = STRUCTURE_SECTION_META.map((meta) => {
      const expectedSummary = expectedSectionSummary(question, meta.key);
      const autoScore = expectedSummary ? tokenOverlapScore(trimmed, expectedSummary) : 100;
      return {
        key: meta.key,
        label: meta.label,
        expectedSummary,
        userText: trimmed,
        autoScore,
        selfConfirmed: false,
      };
    }).filter((s) => s.expectedSummary.length > 0);

    const scored = computeScores(
      question,
      mode,
      keywordResults,
      sectionResults,
      wordCount,
      retrievalTimeSeconds,
      timeLimitSeconds,
      timedOut
    );

    return {
      questionId: question.id,
      mode,
      userResponse: trimmed,
      keywordResults: scored.keywordResults,
      sectionResults: scored.sectionResults,
      recallAccuracy: scored.recallAccuracy,
      keywordCoverage: scored.keywordCoverage,
      completeness: scored.completeness,
      structureScore: scored.structureScore,
      compositeScore: scored.compositeScore,
      retrievalTimeSeconds,
      timeLimitSeconds,
      timedOut,
      selfCheckCompleted: false,
      outcome: scored.outcome,
      masteryDelta: scored.masteryDelta,
    };
  },

  evaluateStructuredRecall(
    question,
    sections,
    retrievalTimeSeconds,
    timeLimitSeconds,
    timedOut = false
  ): EvaluationBreakdown {
    const combinedText = Object.values(sections)
      .filter((v): v is string => typeof v === 'string' && v.trim().length > 0)
      .join('\n');
    const wordCount = combinedText.trim() ? combinedText.trim().split(/\s+/).length : 0;
    const keywordResults = evaluateKeywordsAgainstText(question, combinedText);

    const sectionResults: SectionEvaluationResult[] = STRUCTURE_SECTION_META.map((meta) => {
      const expectedSummary = expectedSectionSummary(question, meta.key);
      const userText = (sections[meta.key] ?? '').trim();
      const autoScore = expectedSummary ? tokenOverlapScore(userText, expectedSummary) : 100;
      return {
        key: meta.key,
        label: meta.label,
        expectedSummary,
        userText,
        autoScore,
        selfConfirmed: false,
      };
    }).filter((s) => s.expectedSummary.length > 0);

    const scored = computeScores(
      question,
      'reconstruction',
      keywordResults,
      sectionResults,
      wordCount,
      retrievalTimeSeconds,
      timeLimitSeconds,
      timedOut
    );

    return {
      questionId: question.id,
      mode: 'reconstruction',
      userResponse: combinedText,
      sectionResponses: sections,
      keywordResults: scored.keywordResults,
      sectionResults: scored.sectionResults,
      recallAccuracy: scored.recallAccuracy,
      keywordCoverage: scored.keywordCoverage,
      completeness: scored.completeness,
      structureScore: scored.structureScore,
      compositeScore: scored.compositeScore,
      retrievalTimeSeconds,
      timeLimitSeconds,
      timedOut,
      selfCheckCompleted: false,
      outcome: scored.outcome,
      masteryDelta: scored.masteryDelta,
    };
  },
};

export function recalculateWithSelfCheck(
  question: QuestionItem,
  breakdown: EvaluationBreakdown,
  confirmedKeywords: Set<string>,
  confirmedSections: Set<StructureSectionKey>,
  markCompleted = true
): EvaluationBreakdown {
  const updatedKeywords = breakdown.keywordResults.map((kw) => ({
    ...kw,
    selfConfirmed: !kw.matched && confirmedKeywords.has(kw.term),
  }));

  const updatedSections = breakdown.sectionResults.map((sec) => ({
    ...sec,
    selfConfirmed: sec.autoScore < 75 && confirmedSections.has(sec.key),
  }));

  const wordCount = breakdown.userResponse.trim()
    ? breakdown.userResponse.trim().split(/\s+/).length
    : 0;

  const scored = computeScores(
    question,
    breakdown.mode,
    updatedKeywords,
    updatedSections,
    wordCount,
    breakdown.retrievalTimeSeconds,
    breakdown.timeLimitSeconds,
    breakdown.timedOut
  );

  return {
    ...breakdown,
    keywordResults: scored.keywordResults,
    sectionResults: scored.sectionResults,
    recallAccuracy: scored.recallAccuracy,
    keywordCoverage: scored.keywordCoverage,
    completeness: scored.completeness,
    structureScore: scored.structureScore,
    compositeScore: scored.compositeScore,
    outcome: scored.outcome,
    masteryDelta: scored.masteryDelta,
    selfCheckCompleted: markCompleted,
  };
}
