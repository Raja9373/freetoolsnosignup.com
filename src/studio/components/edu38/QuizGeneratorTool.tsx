import React, { useMemo, useState } from 'react';
import { Check, Copy, Download, Eye, EyeOff, HelpCircle, RefreshCw } from 'lucide-react';
import { copyTextToClipboard, cryptoShuffle, downloadTextFile } from './edu38Export';

interface QuizQuestion {
  id: number;
  prompt: string;
  options: string[];
  correctAnswer: string;
  originalSentence: string;
}

const STOPWORDS = new Set([
  'the', 'and', 'for', 'that', 'with', 'this', 'from', 'have', 'were', 'been', 'they',
  'their', 'there', 'which', 'about', 'would', 'could', 'should', 'into', 'than', 'then',
  'when', 'what', 'where', 'while', 'also', 'more', 'most', 'some', 'such', 'only', 'very',
  'over', 'under', 'after', 'before', 'between', 'through', 'during', 'because', 'these',
  'those', 'being', 'other', 'every', 'each', 'many', 'much', 'both', 'does', 'done', 'make',
  'made', 'used', 'using', 'called', 'known', 'into', 'onto', 'upon', 'will', 'shall', 'your',
]);

const SAMPLE_STUDY_TEXT = `Photosynthesis is the biological process by which green plants convert sunlight into chemical energy.
Chlorophyll is the primary pigment inside chloroplasts that absorbs light energy for photosynthesis.
Mitochondria produce adenosine triphosphate molecules that supply energy to eukaryotic cells.
Ribosomes synthesize proteins by translating messenger RNA sequences inside the cytoplasm.
Gravity is the fundamental force that keeps planets orbiting smoothly around the Sun.
Mercury is the closest planet to the Sun in our solar system.
Nitrogen makes up nearly seventy-eight percent of Earth's breathable atmosphere.
Evaporation turns liquid water from oceans and lakes into rising atmospheric vapor.
Condensation cools water vapor in the upper troposphere to form visible clouds.
Antibodies are specialized proteins produced by the immune system to neutralize pathogens.
Hemoglobin inside red blood cells transports oxygen from the lungs to body tissues.
Tectonic plates slowly shift across Earth's mantle and trigger earthquakes along fault lines.`;

function extractWords(sentence: string): string[] {
  const matches: string[] = sentence.match(/\b[A-Za-z][A-Za-z-]{3,}\b/g) ?? [];
  return matches.filter((w) => !STOPWORDS.has(w.toLowerCase()));
}

function generateMcqsFromText(rawText: string, maxQuestions = 10): QuizQuestion[] {
  const sentences = rawText
    .replace(/\r\n/g, '\n')
    .split(/(?<=[.!?])\s+|\n+/)
    .map((s) => s.trim())
    .filter((s) => s.length >= 20 && s.split(/\s+/).length >= 5);

  // Build unique vocabulary pool across the entire input text
  const vocabMap = new Map<string, string>();
  for (const s of sentences) {
    for (const word of extractWords(s)) {
      const lower = word.toLowerCase();
      if (!vocabMap.has(lower)) {
        vocabMap.set(lower, word);
      }
    }
  }
  const allVocab = Array.from(vocabMap.values());
  if (allVocab.length < 4 || sentences.length === 0) {
    return [];
  }

  const orderedSentences =
    sentences.length > maxQuestions ? cryptoShuffle(sentences) : sentences;

  const questions: QuizQuestion[] = [];
  const usedTargets = new Set<string>();

  for (const sentence of orderedSentences) {
    if (questions.length >= maxQuestions) break;
    const candidates = extractWords(sentence).filter(
      (w) => !usedTargets.has(w.toLowerCase()),
    );
    const pool = candidates.length > 0 ? candidates : extractWords(sentence);
    if (pool.length === 0) continue;

    // Pick a meaningful word (prefer longer content words, randomized via crypto)
    const sortedPool = [...pool].sort((a, b) => b.length - a.length);
    const topSlice = sortedPool.slice(0, Math.min(3, sortedPool.length));
    const target = cryptoShuffle(topSlice)[0];
    usedTargets.add(target.toLowerCase());

    const distractors = cryptoShuffle(
      allVocab.filter((w) => w.toLowerCase() !== target.toLowerCase()),
    ).slice(0, 3);
    if (distractors.length < 3) continue;

    // Replace first exact word occurrence with a blank
    const escapedTarget = target.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(`\\b${escapedTarget}\\b`);
    const prompt = sentence.replace(regex, '________');
    if (prompt === sentence) continue;

    const options = cryptoShuffle([target, ...distractors]);
    questions.push({
      id: questions.length + 1,
      prompt,
      options,
      correctAnswer: target,
      originalSentence: sentence,
    });
  }

  return questions;
}

export const QuizGeneratorTool: React.FC = () => {
  const [sourceText, setSourceText] = useState<string>(SAMPLE_STUDY_TEXT);
  const [questions, setQuestions] = useState<QuizQuestion[]>(() =>
    generateMcqsFromText(SAMPLE_STUDY_TEXT, 10),
  );
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, string>>({});
  const [showAnswers, setShowAnswers] = useState<boolean>(false);
  const [copied, setCopied] = useState<boolean>(false);

  const handleGenerate = () => {
    const next = generateMcqsFromText(sourceText, 10);
    setQuestions(next);
    setSelectedAnswers({});
    setShowAnswers(false);
    setCopied(false);
  };

  const scoreInfo = useMemo(() => {
    let answered = 0;
    let correct = 0;
    for (const q of questions) {
      const pick = selectedAnswers[q.id];
      if (pick) {
        answered += 1;
        if (pick === q.correctAnswer) correct += 1;
      }
    }
    const pct = questions.length > 0 ? (correct / questions.length) * 100 : 0;
    return { answered, correct, total: questions.length, pct };
  }, [questions, selectedAnswers]);

  const quizExportText = useMemo(() => {
    if (questions.length === 0) return '';
    const lines = [
      `Auto-Generated Study Quiz (${questions.length} MCQs)`,
      '==========================================',
      '',
    ];
    questions.forEach((q) => {
      lines.push(`Q${q.id}. ${q.prompt}`);
      q.options.forEach((opt, idx) => {
        const label = String.fromCharCode(65 + idx);
        lines.push(`   ${label}) ${opt}`);
      });
      lines.push('');
    });
    lines.push('Answer Key');
    lines.push('----------');
    questions.forEach((q) => {
      const idx = q.options.indexOf(q.correctAnswer);
      const label = idx >= 0 ? String.fromCharCode(65 + idx) : '';
      lines.push(`Q${q.id}: ${label}) ${q.correctAnswer}`);
    });
    return lines.join('\n');
  }, [questions]);

  const handleCopy = async () => {
    if (!quizExportText) return;
    const ok = await copyTextToClipboard(quizExportText);
    if (ok) setCopied(true);
  };

  const handleDownload = () => {
    if (!quizExportText) return;
    downloadTextFile('study-quiz-mcq.txt', quizExportText);
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <HelpCircle className="w-5 h-5 text-indigo-600" />
              Automatic Text-to-MCQ Quiz Generator
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Paste study notes to automatically blank key terms from sentences and build 4-option multiple-choice questions.
            </p>
          </div>
          <button
            type="button"
            onClick={handleGenerate}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-bold text-white hover:bg-indigo-700 transition-colors"
          >
            <RefreshCw className="w-4 h-4" />
            Generate Quiz (Up to 10 MCQs)
          </button>
        </div>

        <div>
          <label htmlFor="quiz-source-text" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
            Paste Study Notes / Passage (10+ sentences recommended)
          </label>
          <textarea
            id="quiz-source-text"
            rows={6}
            value={sourceText}
            onChange={(e) => setSourceText(e.target.value)}
            placeholder="Paste at least 4–10 informative sentences here..."
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
          />
        </div>
      </div>

      {questions.length === 0 ? (
        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-5 text-sm font-medium text-amber-800">
          Please paste longer study notes (at least a few complete sentences with 4+ distinct key words) and click Generate Quiz.
        </div>
      ) : (
        <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-100">
            <div className="flex flex-wrap items-center gap-3">
              <div className="rounded-xl border border-indigo-200 bg-indigo-50 px-3.5 py-2">
                <span className="text-xs font-semibold uppercase text-indigo-700">Score: </span>
                <span className="text-base font-extrabold text-indigo-950" data-testid="quiz-score">
                  {scoreInfo.correct} / {scoreInfo.total} ({scoreInfo.pct.toFixed(0)}%)
                </span>
              </div>
              <span className="text-xs font-semibold text-slate-600">
                Answered: {scoreInfo.answered} / {scoreInfo.total}
              </span>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setShowAnswers((s) => !s)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-bold text-slate-800 hover:bg-slate-50"
              >
                {showAnswers ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                {showAnswers ? 'Hide Answers' : 'Show Answers'}
              </button>
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-indigo-700"
              >
                {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                {copied ? 'Copied Quiz' : 'Copy Quiz'}
              </button>
              <button
                type="button"
                onClick={handleDownload}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-bold text-slate-800 hover:bg-slate-50"
              >
                <Download className="w-4 h-4" />
                Download .txt
              </button>
            </div>
          </div>

          <div className="space-y-4">
            {questions.map((q) => {
              const userPick = selectedAnswers[q.id];
              return (
                <div key={q.id} className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-3">
                  <p className="text-sm font-bold text-slate-900">
                    Q{q.id}. {q.prompt}
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {q.options.map((opt, idx) => {
                      const label = String.fromCharCode(65 + idx);
                      const isSelected = userPick === opt;
                      const isCorrect = opt === q.correctAnswer;

                      let btnStyle = 'border-slate-300 bg-white text-slate-800 hover:border-indigo-400';
                      if (showAnswers) {
                        if (isCorrect) {
                          btnStyle = 'border-emerald-500 bg-emerald-50 text-emerald-900 font-bold';
                        } else if (isSelected && !isCorrect) {
                          btnStyle = 'border-rose-400 bg-rose-50 text-rose-900';
                        }
                      } else if (isSelected) {
                        btnStyle = 'border-indigo-600 bg-indigo-50 text-indigo-900 font-bold';
                      }

                      return (
                        <button
                          key={`${q.id}-${opt}`}
                          type="button"
                          onClick={() =>
                            setSelectedAnswers((prev) => ({
                              ...prev,
                              [q.id]: opt,
                            }))
                          }
                          className={`text-left rounded-xl border px-3.5 py-2 text-sm transition-colors ${btnStyle}`}
                        >
                          <span className="font-mono font-bold mr-2">{label}.</span>
                          {opt}
                        </button>
                      );
                    })}
                  </div>
                  {showAnswers && (
                    <p className="text-xs font-semibold text-emerald-700">
                      Correct Answer: {q.correctAnswer}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
