import React, { useMemo, useState } from 'react';
import { Check, Copy, Download, Quote, Shuffle } from 'lucide-react';
import { copyTextToClipboard, downloadTextFile, getCryptoRandomInt } from './fun37Export';

type QuoteCategory = 'All' | 'Motivation' | 'Success' | 'Life';

interface QuoteItem {
  id: number;
  category: Exclude<QuoteCategory, 'All'>;
  text: string;
  author: string;
}

const QUOTES_30: QuoteItem[] = [
  // Motivation (10)
  { id: 1, category: 'Motivation', text: 'It always seems impossible until it is done.', author: 'Nelson Mandela' },
  { id: 2, category: 'Motivation', text: 'The secret of getting ahead is getting started.', author: 'Mark Twain' },
  { id: 3, category: 'Motivation', text: 'Start where you are. Use what you have. Do what you can.', author: 'Arthur Ashe' },
  { id: 4, category: 'Motivation', text: 'Act as if what you do makes a difference. It does.', author: 'William James' },
  { id: 5, category: 'Motivation', text: 'Believe you can and you are halfway there.', author: 'Theodore Roosevelt' },
  { id: 6, category: 'Motivation', text: 'Well done is better than well said.', author: 'Benjamin Franklin' },
  { id: 7, category: 'Motivation', text: 'Quality is not an act, it is a habit.', author: 'Aristotle' },
  { id: 8, category: 'Motivation', text: 'Do one thing every day that scares you.', author: 'Eleanor Roosevelt' },
  { id: 9, category: 'Motivation', text: 'What you do today can improve all your tomorrows.', author: 'Ralph Marston' },
  { id: 10, category: 'Motivation', text: 'Small deeds done are better than great deeds planned.', author: 'Peter Marshall' },
  // Success (10)
  { id: 11, category: 'Success', text: 'Success is the sum of small efforts, repeated day in and day out.', author: 'Robert Collier' },
  { id: 12, category: 'Success', text: 'Opportunities do not happen. You create them.', author: 'Chris Grosser' },
  { id: 13, category: 'Success', text: 'Success is not final, failure is not fatal: it is the courage to continue that counts.', author: 'Winston Churchill' },
  { id: 14, category: 'Success', text: 'The way to get started is to quit talking and begin doing.', author: 'Walt Disney' },
  { id: 15, category: 'Success', text: 'I find that the harder I work, the more luck I seem to have.', author: 'Thomas Jefferson' },
  { id: 16, category: 'Success', text: 'Try not to become a person of success, but rather try to become a person of value.', author: 'Albert Einstein' },
  { id: 17, category: 'Success', text: 'Action is the foundational key to all success.', author: 'Pablo Picasso' },
  { id: 18, category: 'Success', text: 'Patience, persistence and perspiration make an unbeatable combination for success.', author: 'Napoleon Hill' },
  { id: 19, category: 'Success', text: 'Success usually comes to those who are too busy to be looking for it.', author: 'Henry David Thoreau' },
  { id: 20, category: 'Success', text: 'Fall seven times and stand up eight.', author: 'Japanese Proverb' },
  // Life (10)
  { id: 21, category: 'Life', text: 'In the middle of difficulty lies opportunity.', author: 'Albert Einstein' },
  { id: 22, category: 'Life', text: 'Simplicity is the ultimate sophistication.', author: 'Leonardo da Vinci' },
  { id: 23, category: 'Life', text: 'Life is really simple, but we insist on making it complicated.', author: 'Confucius' },
  { id: 24, category: 'Life', text: 'Turn your wounds into wisdom.', author: 'Oprah Winfrey' },
  { id: 25, category: 'Life', text: 'Happiness depends upon ourselves.', author: 'Aristotle' },
  { id: 26, category: 'Life', text: 'The purpose of our lives is to be happy.', author: 'Dalai Lama' },
  { id: 27, category: 'Life', text: 'Life is what happens when you are busy making other plans.', author: 'John Lennon' },
  { id: 28, category: 'Life', text: 'Keep your face always toward the sunshine, and shadows will fall behind you.', author: 'Walt Whitman' },
  { id: 29, category: 'Life', text: 'The best time to plant a tree was twenty years ago. The second best time is now.', author: 'Chinese Proverb' },
  { id: 30, category: 'Life', text: 'Not how long, but how well you have lived is the main thing.', author: 'Seneca' },
];

const CATEGORIES: QuoteCategory[] = ['All', 'Motivation', 'Success', 'Life'];

export const RandomQuoteGeneratorTool: React.FC = () => {
  const [category, setCategory] = useState<QuoteCategory>('All');
  const [seenIds, setSeenIds] = useState<number[]>(() => {
    const first = QUOTES_30[getCryptoRandomInt(QUOTES_30.length)];
    return [first.id];
  });
  const [currentQuoteId, setCurrentQuoteId] = useState<number>(() => seenIds[0] || 1);
  const [copied, setCopied] = useState<boolean>(false);

  const filteredQuotes = useMemo(
    () => (category === 'All' ? QUOTES_30 : QUOTES_30.filter((q) => q.category === category)),
    [category],
  );

  const currentQuote = useMemo(
    () => filteredQuotes.find((q) => q.id === currentQuoteId) || filteredQuotes[0],
    [filteredQuotes, currentQuoteId],
  );

  const seenInCategory = useMemo(
    () => filteredQuotes.filter((q) => seenIds.includes(q.id)).length,
    [filteredQuotes, seenIds],
  );

  const handleSelectCategory = (nextCat: QuoteCategory) => {
    setCategory(nextCat);
    const list = nextCat === 'All' ? QUOTES_30 : QUOTES_30.filter((q) => q.category === nextCat);
    const pick = list[getCryptoRandomInt(list.length)];
    setCurrentQuoteId(pick.id);
    setSeenIds([pick.id]);
    setCopied(false);
  };

  const handleNewQuote = () => {
    const unseen = filteredQuotes.filter((q) => !seenIds.includes(q.id));
    if (unseen.length > 0) {
      const next = unseen[getCryptoRandomInt(unseen.length)];
      setCurrentQuoteId(next.id);
      setSeenIds((prev) => [...prev, next.id]);
    } else {
      // All quotes in this category were seen; start a fresh non-repeating cycle avoiding immediate duplicate
      const pool = filteredQuotes.filter((q) => q.id !== currentQuote.id);
      const candidates = pool.length > 0 ? pool : filteredQuotes;
      const next = candidates[getCryptoRandomInt(candidates.length)];
      setCurrentQuoteId(next.id);
      setSeenIds([next.id]);
    }
    setCopied(false);
  };

  const handleCopyQuote = async () => {
    const text = `"${currentQuote.text}" — ${currentQuote.author} [${currentQuote.category}]`;
    const ok = await copyTextToClipboard(text);
    setCopied(ok);
  };

  const handleDownloadAll = () => {
    const content = [
      `CURATED QUOTES COLLECTION (${QUOTES_30.length} Quotes)`,
      '',
      ...QUOTES_30.map((q, idx) => `${idx + 1}. [${q.category}] "${q.text}" — ${q.author}`),
    ].join('\n');
    downloadTextFile('all-30-quotes.txt', content);
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0A1633] text-[#E5C158]">
              <Quote className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-[#0A1633]">Random Quote Generator (30 Real Quotes)</h2>
              <p className="text-xs text-slate-500">Crypto-random shuffle with no repeat until all quotes in category are shown</p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleCopyQuote}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-[#0A1633] hover:bg-slate-100"
            >
              {copied ? <Check className="h-4 w-4 text-[#16A34A]" /> : <Copy className="h-4 w-4" />}
              {copied ? 'Copied Quote' : 'Copy Quote'}
            </button>
            <button
              type="button"
              onClick={handleDownloadAll}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#0A1633] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#132550]"
            >
              <Download className="h-4 w-4 text-[#E5C158]" />
              Download All 30 (.TXT)
            </button>
          </div>
        </div>

        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => handleSelectCategory(cat)}
                className={`rounded-xl border px-3.5 py-2 text-xs font-bold ${
                  category === cat
                    ? 'border-[#0A1633] bg-[#0A1633] text-[#E5C158]'
                    : 'border-slate-300 bg-[#FAF8F3] text-[#0A1633] hover:bg-slate-100'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
          <span className="text-xs font-bold text-slate-600">
            Shown: {seenInCategory} / {filteredQuotes.length} (no repeats)
          </span>
        </div>

        <div className="rounded-2xl bg-[#0A1633] p-7 text-white">
          <span className="inline-block rounded-md bg-[#E5C158] px-2.5 py-0.5 text-[11px] font-extrabold text-[#0A1633]">
            {currentQuote.category}
          </span>
          <blockquote
            data-testid="quote-text"
            className="mt-4 text-xl font-bold leading-relaxed text-white sm:text-2xl"
          >
            &ldquo;{currentQuote.text}&rdquo;
          </blockquote>
          <p data-testid="quote-author" className="mt-4 text-sm font-semibold text-[#E5C158]">
            — {currentQuote.author}
          </p>

          <div className="mt-6">
            <button
              type="button"
              onClick={handleNewQuote}
              data-testid="quote-next-btn"
              className="inline-flex items-center gap-2 rounded-xl bg-[#E5C158] px-5 py-2.5 text-sm font-extrabold text-[#0A1633] hover:bg-[#d8b347]"
            >
              <Shuffle className="h-4 w-4" />
              New Quote
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
