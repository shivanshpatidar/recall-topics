import { KeywordItem, QuestionGeneratorService, QuestionItem } from '../types/arena';

const COMMON_WORDS = new Set([
  'about', 'above', 'after', 'again', 'against', 'between', 'could', 'during', 'every',
  'first', 'found', 'great', 'however', 'important', 'large', 'never', 'other', 'should',
  'since', 'small', 'still', 'study', 'system', 'systems', 'their', 'there', 'these',
  'thing', 'those', 'through', 'under', 'using', 'where', 'which', 'while', 'within',
  'without', 'would', 'allows', 'because', 'called', 'ensure', 'ensures', 'example',
]);

/**
 * Offline heuristic parser that transforms pasted lecture notes into a structured
 * QuestionItem draft ready for student review. Swappable with an LLM service later.
 */
export const offlineNoteParserService: QuestionGeneratorService = {
  id: 'offline-note-parser-v1',

  async draftFromNotes(rawNotes: string, subject: string, title: string): Promise<Partial<QuestionItem>[]> {
    const cleaned = rawNotes.trim();
    if (!cleaned) return [];

    const sentences = cleaned
      .split(/(?<=[.!?])\s+|\n+/)
      .map((s) => s.trim())
      .filter((s) => s.length >= 15);

    const definition = sentences[0] ?? cleaned.slice(0, 180);
    const explanation = sentences.slice(1, 3).join(' ') || definition;

    // Extract candidate technical terms (capitalized acronyms, hyphenated terms, or frequent domain words)
    const tokenCounts = new Map<string, number>();
    const rawTokens = cleaned.match(/[A-Za-z][A-Za-z0-9+/-]{2,}/g) ?? [];
    for (const tok of rawTokens) {
      const lower = tok.toLowerCase();
      if (COMMON_WORDS.has(lower)) continue;
      if (tok.length < 3) continue;
      const bonus = /^[A-Z0-9+/]{2,}$/.test(tok) || tok.includes('-') ? 3 : 1;
      tokenCounts.set(tok, (tokenCounts.get(tok) ?? 0) + bonus);
    }

    const sortedTerms = Array.from(tokenCounts.entries())
      .sort((a, b) => b[1] - a[1])
      .map(([term]) => term);

    const uniqueKeywords: KeywordItem[] = [];
    const seenLower = new Set<string>();
    for (const term of sortedTerms) {
      const lower = term.toLowerCase();
      if (seenLower.has(lower)) continue;
      seenLower.add(lower);
      uniqueKeywords.push({ term, weight: 1.2 });
      if (uniqueKeywords.length >= 7) break;
    }

    const bulletCandidates = cleaned
      .split('\n')
      .map((line) => line.replace(/^[-*•\d.)\s]+/, '').trim())
      .filter((line) => line.length >= 12);

    const features =
      bulletCandidates.length >= 2
        ? bulletCandidates.slice(0, 4)
        : sentences.slice(1, 4);

    return [
      {
        subject: subject.trim() || 'Custom Notes',
        chapter: title.trim() || 'Personal Study Deck',
        marks: 5,
        difficultyTier: 2,
        prompt: title.trim()
          ? `Explain ${title.trim()} and summarize its key mechanisms and properties.`
          : 'Summarize the core concept, working mechanism, and key terms from your study note.',
        modelAnswer: cleaned,
        keywords: uniqueKeywords,
        structure: {
          definition,
          explanation,
          features: features.length > 0 ? features : [definition],
          workingSteps: sentences.slice(2, 5),
          advantages: [],
          applications: [],
        },
        keyTakeaway: definition,
      },
    ];
  },
};
