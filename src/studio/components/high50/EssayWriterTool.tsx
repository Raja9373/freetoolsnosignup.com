import React, { useMemo, useState } from 'react';
import { BookOpen, Check, Copy, Download } from 'lucide-react';
import { copyTextToClipboard, downloadTextFile } from './high50Export';

type Level = 'School' | 'Undergraduate' | 'Research';
type TargetWords = 300 | 500 | 800;

export const EssayWriterTool: React.FC = () => {
  const [topic, setTopic] = useState<string>('The Role of Renewable Energy in Sustainable Cities');
  const [targetWords, setTargetWords] = useState<TargetWords>(500);
  const [level, setLevel] = useState<Level>('Undergraduate');
  const [copied, setCopied] = useState<boolean>(false);

  const result = useMemo(() => {
    const cleanTopic = topic.trim() || 'Modern Education and Digital Literacy';

    const levelTone =
      level === 'School'
        ? {
            introHook: `In today's world, ${cleanTopic} has become an important subject for students, families, and local communities alike.`,
            analysisPhrase: `Everyday examples clearly show how ${cleanTopic} shapes daily habits and future opportunities.`,
            conclusionPhrase: `By taking practical steps today, everyone can build a better tomorrow around ${cleanTopic}.`,
          }
        : level === 'Undergraduate'
          ? {
              introHook: `Contemporary discourse increasingly centers on ${cleanTopic}, highlighting the balance between rapid innovation and long-term societal resilience.`,
              analysisPhrase: `Evaluating ${cleanTopic} requires examining both economic trade-offs and measurable human impact across institutions.`,
              conclusionPhrase: `Ultimately, sustained progress on ${cleanTopic} depends on evidence-based policy paired with consistent community participation.`,
            }
          : {
              introHook: `A critical examination of ${cleanTopic} reveals interlocking structural, technological, and governance factors that redefine modern institutional frameworks.`,
              analysisPhrase: `Empirical patterns surrounding ${cleanTopic} demonstrate that systemic outcomes hinge on feedback loops between resource allocation, regulation, and public trust.`,
              conclusionPhrase: `Consequently, advancing ${cleanTopic} demands rigorous longitudinal assessment alongside adaptive, multidisciplinary implementation.`,
            };

    const intro = `${levelTone.introHook} Rather than treating ${cleanTopic} as an isolated trend, observers must examine its roots, practical challenges, and measurable benefits. This essay outlines the foundational drivers of ${cleanTopic}, evaluates key obstacles to adoption, and summarizes actionable priorities for sustainable progress.`;

    const points = [
      `Core Driver: How ${cleanTopic} creates measurable efficiency and long-term value.`,
      `Key Challenge: Addressing cost barriers, skill gaps, and equitable access.`,
      `Practical Strategy: Combining education, transparent standards, and phased rollout.`,
      ...(targetWords >= 500
        ? [`Future Outlook: Aligning innovation around ${cleanTopic} with real community needs.`]
        : []),
    ];

    const bodyParagraphs = [
      `First, understanding the primary drivers behind ${cleanTopic} clarifies why adoption has accelerated. ${levelTone.analysisPhrase} When organizations and individuals invest early in clear standards and accessible training, productivity rises while avoidable waste declines. Case studies across growing regions indicate that structured planning turns early experiments into dependable everyday practice.`,
      `Second, meaningful progress on ${cleanTopic} requires confronting practical limitations directly. Resource constraints, uneven infrastructure, and short-term resistance to change often slow implementation when stakeholders are left out of decision-making. Transparent communication and step-by-step pilot programs help bridge these gaps without overwhelming existing budgets.`,
    ];

    if (targetWords >= 500) {
      bodyParagraphs.push(
        `Furthermore, collaboration between educators, practitioners, and decision-makers strengthens outcomes linked to ${cleanTopic}. Shared benchmarks allow teams to measure what genuinely works, refine weak assumptions early, and scale proven approaches responsibly across diverse communities.`,
      );
    }

    if (targetWords >= 800) {
      bodyParagraphs.push(
        `Additionally, long-term resilience depends on continuous feedback and accountability. Collecting reliable metrics, auditing unintended side effects, and updating standards over time ensure that ${cleanTopic} remains inclusive, adaptable, and grounded in verifiable evidence rather than passing hype.`,
      );
    }

    const conclusion = `In conclusion, ${cleanTopic} represents both an immediate responsibility and a lasting opportunity. ${levelTone.conclusionPhrase} When thoughtful planning, fair access, and continuous learning work together, the promise of ${cleanTopic} translates into durable real-world progress.`;

    const fullEssay = [
      cleanTopic,
      `Level: ${level} | Outline Points:`,
      ...points.map((pt, i) => `${i + 1}. ${pt}`),
      '',
      'Introduction',
      intro,
      '',
      'Body',
      bodyParagraphs.join('\n\n'),
      '',
      'Conclusion',
      conclusion,
    ].join('\n');

    const wordCount = fullEssay.trim().split(/\s+/).filter(Boolean).length;

    return { cleanTopic, points, intro, bodyParagraphs, conclusion, fullEssay, wordCount };
  }, [topic, targetWords, level]);

  const handleCopy = async () => {
    if (await copyTextToClipboard(result.fullEssay)) setCopied(true);
  };

  const handleDownload = () => {
    downloadTextFile('structured-essay.txt', result.fullEssay);
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm space-y-5">
        <div>
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-indigo-600" />
            Structured Essay Writer (Outline, Intro, Body & Conclusion)
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Build a structured essay draft with key outline points, thesis introduction, multi-paragraph body, and conclusion tailored to your target word count and academic level.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
          <div className="sm:col-span-2">
            <label htmlFor="ew-topic" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              Essay Topic
            </label>
            <input
              id="ew-topic"
              type="text"
              value={topic}
              onChange={(e) => {
                setTopic(e.target.value);
                setCopied(false);
              }}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="ew-words" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              Target Length
            </label>
            <select
              id="ew-words"
              value={targetWords}
              onChange={(e) => {
                setTargetWords(Number(e.target.value) as TargetWords);
                setCopied(false);
              }}
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
            >
              <option value={300}>~300 Words (Short)</option>
              <option value={500}>~500 Words (Standard)</option>
              <option value={800}>~800 Words (Detailed)</option>
            </select>
          </div>
          <div>
            <label htmlFor="ew-level" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              Academic Level
            </label>
            <select
              id="ew-level"
              value={level}
              onChange={(e) => {
                setLevel(e.target.value as Level);
                setCopied(false);
              }}
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
            >
              <option value="School">School</option>
              <option value="Undergraduate">Undergraduate</option>
              <option value="Research">Research / Analytical</option>
            </select>
          </div>
        </div>

        <div className="rounded-xl border border-indigo-200 bg-indigo-50/40 p-4 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase text-indigo-800">Key Essay Points</span>
            <span className="text-xs font-mono font-bold text-indigo-900" data-testid="ew-wordcount">
              {result.wordCount} words
            </span>
          </div>
          <ul className="list-disc pl-5 text-xs text-slate-800 space-y-1">
            {result.points.map((pt, i) => (
              <li key={i}>{pt}</li>
            ))}
          </ul>
        </div>

        <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-3 text-sm text-slate-800 leading-relaxed" data-testid="ew-essay">
          <h3 className="text-base font-bold text-slate-900">{result.cleanTopic}</h3>
          <div>
            <p className="text-xs font-bold uppercase text-indigo-700 mb-0.5">Introduction</p>
            <p>{result.intro}</p>
          </div>
          <div className="space-y-2.5">
            <p className="text-xs font-bold uppercase text-indigo-700">Body Paragraphs</p>
            {result.bodyParagraphs.map((para, idx) => (
              <p key={idx}>{para}</p>
            ))}
          </div>
          <div>
            <p className="text-xs font-bold uppercase text-indigo-700 mb-0.5">Conclusion</p>
            <p>{result.conclusion}</p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
          >
            {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            {copied ? 'Copied Essay' : 'Copy Essay'}
          </button>
          <button
            type="button"
            onClick={handleDownload}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-50"
          >
            <Download className="w-4 h-4" />
            Download .txt
          </button>
        </div>
      </div>
    </div>
  );
};
