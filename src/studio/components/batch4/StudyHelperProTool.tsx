import React, { useRef, useState } from 'react';
import { BookOpen, Check, Copy, Download, RotateCcw, Sparkles } from 'lucide-react';

type Subject =
  | 'Mathematics'
  | 'Science'
  | 'Physics'
  | 'Chemistry'
  | 'Biology'
  | 'English'
  | 'History'
  | 'Computer Science';

const SUBJECT_PLACEHOLDERS: Record<Subject, string> = {
  Mathematics: 'e.g. Solve 3x + 7 = 22 step by step, or explain quadratic formula',
  Science: 'e.g. How does photosynthesis turn sunlight into chemical energy?',
  Physics: 'e.g. Explain Newton’s Second Law (F = ma) with a worked example',
  Chemistry: 'e.g. How do you balance H2 + O2 -> H2O step by step?',
  Biology: 'e.g. What is the difference between mitosis and meiosis?',
  English: 'e.g. What is the difference between active voice and passive voice?',
  History: 'e.g. What were the main causes of the Industrial Revolution?',
  'Computer Science': 'e.g. Explain binary search time complexity O(log n) with an example',
};

async function fetchStudyExplanation(subject: Subject, question: string): Promise<string> {
  const res = await fetch('/api/ai-assist', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      mode: 'study',
      subject,
      question,
    }),
  });

  const data = (await res.json().catch(() => ({}))) as { reply?: string; error?: string };
  if (!res.ok) {
    throw new Error(data.error || `HTTP ${res.status}`);
  }
  const txt = (data.reply || '').trim();
  if (!txt) throw new Error('Empty response from tutor API');
  return txt;
}

export const StudyHelperProTool: React.FC = () => {
  const [subject, setSubject] = useState<Subject>('Mathematics');
  const [question, setQuestion] = useState('');
  const [answer, setAnswer] = useState<string | null>(null);
  const [answeredQuestion, setAnsweredQuestion] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  const handleExplain = async () => {
    const q = question.trim();
    if (!q || isLoading) return;

    setIsLoading(true);
    setError(null);
    setAnswer(null);
    setAnsweredQuestion(q);

    try {
      const result = await fetchStudyExplanation(subject, q);
      setAnswer(result);
    } catch (err) {
      setError(
        err instanceof Error && err.message
          ? err.message
          : 'Unable to reach the AI study tutor right now. Please try again.',
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleAskAnother = () => {
    setQuestion('');
    setAnswer(null);
    setAnsweredQuestion('');
    setError(null);
    inputRef.current?.focus();
  };

  const handleCopy = async () => {
    if (!answer) return;
    await navigator.clipboard.writeText(answer);
    setCopied(true);
    setTimeout(() => setCopied(false), 1400);
  };

  const handleDownloadNotes = () => {
    if (!answer) return;
    const content = `Subject: ${subject}\nQuestion: ${answeredQuestion}\n\n${answer}\n`;
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `study-notes-${subject.toLowerCase().replace(/\s+/g, '-')}.txt`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="bg-white rounded-2xl border border-[#0A1633]/12 shadow-sm p-5 sm:p-8 space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 bg-[#FAF8F3] p-4 rounded-xl border border-[#0A1633]/10">
        <label className="block text-xs">
          <span className="font-semibold text-[#0A1633]">Subject</span>
          <select
            value={subject}
            onChange={(e) => setSubject(e.target.value as Subject)}
            className="mt-1 w-full h-10 px-3 rounded-lg border border-[#0A1633]/20 bg-white text-sm font-medium text-[#0A1633]"
          >
            {(
              [
                'Mathematics',
                'Science',
                'Physics',
                'Chemistry',
                'Biology',
                'English',
                'History',
                'Computer Science',
              ] as const
            ).map((sub) => (
              <option key={sub} value={sub}>{sub}</option>
            ))}
          </select>
        </label>

        <label className="block text-xs sm:col-span-2">
          <span className="font-semibold text-[#0A1633]">Your Homework or Concept Question</span>
          <textarea
            ref={inputRef}
            rows={3}
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder={SUBJECT_PLACEHOLDERS[subject]}
            className="mt-1 w-full px-3.5 py-2.5 rounded-lg border border-[#0A1633]/20 bg-white text-sm text-[#0A1633] focus:outline-none focus:border-[#7C3AED]"
          />
        </label>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          disabled={!question.trim() || isLoading}
          onClick={handleExplain}
          className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#0A1633] hover:bg-[#13254D] disabled:opacity-45 text-white font-semibold text-sm cursor-pointer"
        >
          <Sparkles className="w-4 h-4 text-[#E5C158]" />
          <span>{isLoading ? 'Explaining...' : 'Explain Step-by-Step'}</span>
        </button>

        {(answer || error) && (
          <button
            type="button"
            onClick={handleAskAnother}
            className="inline-flex items-center gap-1.5 px-4 py-3 rounded-xl border border-[#0A1633]/20 text-xs sm:text-sm font-semibold text-[#0A1633] hover:bg-[#FAF8F3] cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Ask Another</span>
          </button>
        )}
      </div>

      {isLoading && (
        <div className="rounded-xl border border-[#7C3AED]/20 bg-[#7C3AED]/5 p-4 flex items-center gap-3 text-sm text-[#0A1633]">
          <span className="font-bold tracking-widest text-[#7C3AED]">• • •</span>
          <span>Preparing a teacher-style step-by-step explanation for {subject}...</span>
        </div>
      )}

      {error && (
        <div className="rounded-xl bg-red-50 border border-red-200 px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <span className="text-xs sm:text-sm font-semibold text-red-800">{error}</span>
          <button
            type="button"
            onClick={handleExplain}
            className="px-4 py-1.5 rounded-lg bg-red-700 hover:bg-red-800 text-white text-xs font-semibold cursor-pointer"
          >
            Try again
          </button>
        </div>
      )}

      {answer && (
        <div className="rounded-xl border border-[#0A1633]/15 bg-[#FAF8F3] p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#0A1633]/10">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-[#0A1633] text-[#E5C158] flex items-center justify-center">
                <BookOpen className="w-4 h-4" />
              </div>
              <div>
                <div className="text-xs font-bold uppercase tracking-wider text-[#7C3AED]">
                  {subject} Tutor Explanation
                </div>
                <div className="text-xs text-[#0A1633]/70 font-medium line-clamp-1">
                  {answeredQuestion}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-white hover:bg-[#0A1633] hover:text-white border border-[#0A1633]/20 text-xs font-semibold text-[#0A1633] transition-colors cursor-pointer"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? 'Copied!' : 'Copy Answer'}</span>
              </button>
              <button
                type="button"
                onClick={handleDownloadNotes}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-white hover:bg-[#0A1633] hover:text-white border border-[#0A1633]/20 text-xs font-semibold text-[#0A1633] transition-colors cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download Notes</span>
              </button>
              <button
                type="button"
                onClick={handleAskAnother}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#C9A227] hover:bg-[#B8911E] text-[#0A1633] text-xs font-bold cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Ask Another</span>
              </button>
            </div>
          </div>

          <div
            data-testid="study-answer"
            className="whitespace-pre-wrap text-sm text-[#0A1633] leading-relaxed"
          >
            {answer}
          </div>
        </div>
      )}
    </div>
  );
};
