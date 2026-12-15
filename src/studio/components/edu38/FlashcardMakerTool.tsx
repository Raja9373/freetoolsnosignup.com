import React, { useMemo, useState } from 'react';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  Download,
  Layers,
  Plus,
  RotateCw,
  Shuffle,
  Trash2,
  X,
} from 'lucide-react';
import {
  copyTextToClipboard,
  cryptoShuffle,
  downloadCsvFile,
  downloadTextFile,
} from './edu38Export';

type CardStatus = 'unreviewed' | 'known' | 'unknown';

interface Flashcard {
  id: number;
  question: string;
  answer: string;
  status: CardStatus;
}

const INITIAL_CARDS: Flashcard[] = [
  {
    id: 1,
    question: 'What is the powerhouse organelle of a eukaryotic cell?',
    answer: 'Mitochondria — it generates most of the cell’s ATP via cellular respiration.',
    status: 'unreviewed',
  },
  {
    id: 2,
    question: 'State Newton’s Second Law of Motion.',
    answer: 'Force equals mass multiplied by acceleration (F = m × a).',
    status: 'unreviewed',
  },
  {
    id: 3,
    question: 'What is the chemical formula of Glucose?',
    answer: 'C₆H₁₂O₆ (6 carbon, 12 hydrogen, and 6 oxygen atoms).',
    status: 'unreviewed',
  },
  {
    id: 4,
    question: 'What does HTTP stand for in computer networking?',
    answer: 'Hypertext Transfer Protocol — the foundation of web data communication.',
    status: 'unreviewed',
  },
  {
    id: 5,
    question: 'What is the sum of interior angles in any triangle?',
    answer: '180 degrees (π radians).',
    status: 'unreviewed',
  },
];

export const FlashcardMakerTool: React.FC = () => {
  const [cards, setCards] = useState<Flashcard[]>(INITIAL_CARDS);
  const [nextId, setNextId] = useState<number>(6);
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [isFlipped, setIsFlipped] = useState<boolean>(false);
  const [questionInput, setQuestionInput] = useState<string>('');
  const [answerInput, setAnswerInput] = useState<string>('');
  const [copied, setCopied] = useState<boolean>(false);

  const safeIndex = cards.length > 0 ? Math.min(currentIndex, cards.length - 1) : 0;
  const activeCard = cards[safeIndex] ?? null;

  const counts = useMemo(() => {
    let known = 0;
    let unknown = 0;
    let unreviewed = 0;
    for (const c of cards) {
      if (c.status === 'known') known += 1;
      else if (c.status === 'unknown') unknown += 1;
      else unreviewed += 1;
    }
    return { known, unknown, unreviewed };
  }, [cards]);

  const handleAddCard = (e: React.FormEvent) => {
    e.preventDefault();
    const q = questionInput.trim();
    const a = answerInput.trim();
    if (!q || !a) return;
    const newCard: Flashcard = { id: nextId, question: q, answer: a, status: 'unreviewed' };
    setCards((prev) => [...prev, newCard]);
    setNextId((id) => id + 1);
    setQuestionInput('');
    setAnswerInput('');
    setCurrentIndex(cards.length);
    setIsFlipped(false);
    setCopied(false);
  };

  const handleDeleteCard = (id: number) => {
    setCards((prev) => {
      const next = prev.filter((c) => c.id !== id);
      if (currentIndex >= next.length && next.length > 0) {
        setCurrentIndex(next.length - 1);
      }
      return next;
    });
    setIsFlipped(false);
    setCopied(false);
  };

  const handlePrev = () => {
    if (cards.length <= 1) return;
    setCurrentIndex((idx) => (idx - 1 + cards.length) % cards.length);
    setIsFlipped(false);
  };

  const handleNext = () => {
    if (cards.length <= 1) return;
    setCurrentIndex((idx) => (idx + 1) % cards.length);
    setIsFlipped(false);
  };

  const handleShuffle = () => {
    if (cards.length <= 1) return;
    setCards((prev) => cryptoShuffle(prev));
    setCurrentIndex(0);
    setIsFlipped(false);
  };

  const handleMarkStatus = (status: 'known' | 'unknown') => {
    if (!activeCard) return;
    setCards((prev) =>
      prev.map((c) => (c.id === activeCard.id ? { ...c, status } : c)),
    );
    if (cards.length > 1) {
      setCurrentIndex((idx) => (idx + 1) % cards.length);
      setIsFlipped(false);
    }
  };

  const deckText = useMemo(() => {
    const lines = [
      `Flashcard Study Deck (${cards.length} cards)`,
      `Known: ${counts.known} | Needs Review: ${counts.unknown} | Unreviewed: ${counts.unreviewed}`,
      '==========================================',
    ];
    cards.forEach((c, idx) => {
      lines.push(`Card ${idx + 1} [${c.status.toUpperCase()}]`);
      lines.push(`Q: ${c.question}`);
      lines.push(`A: ${c.answer}`);
      lines.push('');
    });
    return lines.join('\n');
  }, [cards, counts]);

  const handleCopyDeck = async () => {
    if (cards.length === 0) return;
    const ok = await copyTextToClipboard(deckText);
    if (ok) setCopied(true);
  };

  const handleDownloadCsv = () => {
    if (cards.length === 0) return;
    const rows: Array<Array<string | number>> = [
      ['#', 'Question', 'Answer', 'Status'],
      ...cards.map((c, idx) => [idx + 1, c.question, c.answer, c.status]),
    ];
    downloadCsvFile('flashcards-deck.csv', rows);
  };

  const handleDownloadTxt = () => {
    if (cards.length === 0) return;
    downloadTextFile('flashcards-deck.txt', deckText);
  };

  return (
    <div className="space-y-6">
      {/* Study Card Viewer */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <Layers className="w-5 h-5 text-indigo-600" />
              Interactive Flashcard Deck
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Click the card to flip between Question and Answer, shuffle via crypto RNG, and track mastery.
            </p>
          </div>
          <div className="flex flex-wrap gap-2 text-xs font-bold">
            <span className="rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-emerald-800">
              Known: {counts.known}
            </span>
            <span className="rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1 text-rose-800">
              Unknown: {counts.unknown}
            </span>
            <span className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-slate-700">
              Total: {cards.length}
            </span>
          </div>
        </div>

        {activeCard ? (
          <div className="space-y-4">
            <button
              type="button"
              onClick={() => setIsFlipped((f) => !f)}
              className={`w-full min-h-[200px] rounded-2xl border-2 p-6 text-left flex flex-col justify-between transition-colors ${
                isFlipped
                  ? 'border-emerald-300 bg-emerald-50/70'
                  : 'border-indigo-200 bg-indigo-50/60 hover:border-indigo-300'
              }`}
              data-testid="flashcard-stage"
            >
              <div className="flex items-center justify-between w-full text-xs font-bold uppercase tracking-wider">
                <span className={isFlipped ? 'text-emerald-700' : 'text-indigo-700'}>
                  {isFlipped ? 'Answer (Back)' : 'Question (Front)'}
                </span>
                <span className="text-slate-500">
                  Card {safeIndex + 1} of {cards.length}
                </span>
              </div>

              <div className="my-5 text-lg sm:text-xl font-bold text-slate-900 leading-relaxed">
                {isFlipped ? activeCard.answer : activeCard.question}
              </div>

              <div className="flex items-center justify-between w-full text-xs text-slate-500">
                <span className="inline-flex items-center gap-1 font-semibold">
                  <RotateCw className="w-3.5 h-3.5" />
                  Click card to flip
                </span>
                <span className="uppercase font-bold text-slate-600">Status: {activeCard.status}</span>
              </div>
            </button>

            <div className="flex flex-wrap items-center justify-between gap-2.5">
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={handlePrev}
                  disabled={cards.length <= 1}
                  className="inline-flex items-center gap-1 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm font-semibold text-slate-800 hover:bg-slate-50 disabled:opacity-40"
                >
                  <ChevronLeft className="w-4 h-4" />
                  Prev
                </button>
                <button
                  type="button"
                  onClick={() => setIsFlipped((f) => !f)}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
                >
                  <RotateCw className="w-4 h-4" />
                  Flip
                </button>
                <button
                  type="button"
                  onClick={handleNext}
                  disabled={cards.length <= 1}
                  className="inline-flex items-center gap-1 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm font-semibold text-slate-800 hover:bg-slate-50 disabled:opacity-40"
                >
                  Next
                  <ChevronRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={handleShuffle}
                  disabled={cards.length <= 1}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-indigo-200 bg-indigo-50 px-3.5 py-2 text-sm font-semibold text-indigo-700 hover:bg-indigo-100 disabled:opacity-40"
                >
                  <Shuffle className="w-4 h-4" />
                  Shuffle
                </button>
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => handleMarkStatus('known')}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-300 bg-emerald-50 px-3.5 py-2 text-sm font-bold text-emerald-800 hover:bg-emerald-100"
                >
                  <Check className="w-4 h-4" />
                  Mark Known
                </button>
                <button
                  type="button"
                  onClick={() => handleMarkStatus('unknown')}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-rose-300 bg-rose-50 px-3.5 py-2 text-sm font-bold text-rose-800 hover:bg-rose-100"
                >
                  <X className="w-4 h-4" />
                  Mark Unknown
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-6 text-center text-sm text-slate-600">
            Your deck is empty. Add your first flashcard below.
          </div>
        )}

        <div className="flex flex-wrap gap-2.5 pt-2 border-t border-slate-100">
          <button
            type="button"
            onClick={handleCopyDeck}
            disabled={cards.length === 0}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-40"
          >
            {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            {copied ? 'Copied Deck' : 'Copy Deck'}
          </button>
          <button
            type="button"
            onClick={handleDownloadCsv}
            disabled={cards.length === 0}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-50 disabled:opacity-40"
          >
            <Download className="w-4 h-4" />
            Download CSV
          </button>
          <button
            type="button"
            onClick={handleDownloadTxt}
            disabled={cards.length === 0}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-50 disabled:opacity-40"
          >
            <Download className="w-4 h-4" />
            Download .txt
          </button>
        </div>
      </div>

      {/* Add Card Form */}
      <form
        onSubmit={handleAddCard}
        className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-4"
      >
        <h3 className="text-sm font-bold text-slate-900">Add New Flashcard</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label htmlFor="fc-question" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              Question (Front)
            </label>
            <textarea
              id="fc-question"
              rows={2}
              value={questionInput}
              onChange={(e) => setQuestionInput(e.target.value)}
              placeholder="Enter study question or term..."
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="fc-answer" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              Answer (Back)
            </label>
            <textarea
              id="fc-answer"
              rows={2}
              value={answerInput}
              onChange={(e) => setAnswerInput(e.target.value)}
              placeholder="Enter definition or explanation..."
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
            />
          </div>
        </div>
        <button
          type="submit"
          disabled={!questionInput.trim() || !answerInput.trim()}
          className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-40"
        >
          <Plus className="w-4 h-4" />
          Add Card to Deck
        </button>
      </form>

      {/* Deck List */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-3">
        <h3 className="text-sm font-bold text-slate-900">All Cards in Deck ({cards.length})</h3>
        <div className="divide-y divide-slate-100">
          {cards.map((card, idx) => (
            <div key={card.id} className="py-3 flex items-start justify-between gap-3">
              <button
                type="button"
                onClick={() => {
                  setCurrentIndex(idx);
                  setIsFlipped(false);
                }}
                className="text-left flex-1"
              >
                <div className="text-sm font-bold text-slate-900">
                  {idx + 1}. {card.question}
                </div>
                <div className="text-xs text-slate-600 mt-0.5">{card.answer}</div>
              </button>
              <div className="flex items-center gap-2 shrink-0">
                <span className="text-[11px] font-bold uppercase px-2 py-0.5 rounded bg-slate-100 text-slate-700">
                  {card.status}
                </span>
                <button
                  type="button"
                  onClick={() => handleDeleteCard(card.id)}
                  aria-label="Delete flashcard"
                  className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
