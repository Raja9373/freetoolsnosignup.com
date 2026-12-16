import React, { useMemo, useState } from 'react';
import { Briefcase, Check, Copy, Download, Printer } from 'lucide-react';
import { copyTextToClipboard, downloadTextFile } from './high50Export';

export const CoverLetterWriterTool: React.FC = () => {
  const [name, setName] = useState<string>('Rohan Kulkarni');
  const [jobTitle, setJobTitle] = useState<string>('Frontend Engineer');
  const [company, setCompany] = useState<string>('Acme Cloud Labs');
  const [skills, setSkills] = useState<string>('React, TypeScript, Performance Optimization, Accessible UI');
  const [copiedId, setCopiedId] = useState<string>('');

  const variants = useMemo(() => {
    const applicant = name.trim() || 'Your Name';
    const role = jobTitle.trim() || 'Software Engineer';
    const org = company.trim() || 'Hiring Team';
    const skillList = skills
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    const skillText = skillList.length > 0 ? skillList.join(', ') : 'cross-functional problem solving';
    const primarySkill = skillList[0] || 'modern product development';

    const formal = [
      `Dear Hiring Manager at ${org},`,
      '',
      `I am writing to express my strong interest in the ${role} position at ${org}. Having built reliable, user-centered solutions utilizing ${skillText}, I am excited by the opportunity to contribute to your team's ongoing roadmap.`,
      '',
      `In my recent work, I focused heavily on ${primarySkill}, translating complex technical requirements into maintainable workflows and measurable outcomes. Collaborating closely with product and design partners, I consistently prioritized clean execution, clear documentation, and dependable delivery timelines.`,
      '',
      `I admire ${org}'s commitment to thoughtful execution and would welcome the opportunity to discuss how my skills in ${skillText} align with your team's goals. Thank you very much for your time and consideration.`,
      '',
      'Sincerely,',
      applicant,
    ].join('\n');

    const modern = [
      `Hello ${org} Team,`,
      '',
      `When I saw the opening for ${role} at ${org}, it stood out immediately as a match for what I love building most: fast, reliable products backed by ${skillText}.`,
      '',
      `Across my projects, I have applied ${primarySkill} to solve practical customer friction, simplify handoffs across engineering and design, and ship improvements that users notice right away. I bring curiosity, ownership, and a calm, structured approach when tackling ambiguous problems.`,
      '',
      `I would love to connect for a brief conversation about how I can support ${org} as your next ${role}. Thank you for considering my application!`,
      '',
      'Best regards,',
      applicant,
    ].join('\n');

    return [
      { id: 'formal', title: 'Variant 1: Formal Executive Tone', text: formal },
      { id: 'modern', title: 'Variant 2: Modern & Impact-Driven Tone', text: modern },
    ];
  }, [name, jobTitle, company, skills]);

  const handleCopy = async (id: string, text: string) => {
    if (await copyTextToClipboard(text)) setCopiedId(id);
  };

  const handleDownloadTxt = () => {
    const content = variants.map((v) => `=== ${v.title} ===\n\n${v.text}`).join('\n\n------------------------------\n\n');
    downloadTextFile('cover-letter-variants.txt', content);
  };

  const handlePrintPdf = () => {
    if (typeof window !== 'undefined' && typeof window.print === 'function') {
      window.print();
    }
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm space-y-5">
        <div>
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <Briefcase className="w-5 h-5 text-indigo-600" />
            Cover Letter Writer (2 Tone Variants + .txt & PDF Print)
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Enter your name, target role, company, and core skills to generate 2 tailored cover letters ready to copy, save as .txt, or print as PDF.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label htmlFor="clw-name" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              Your Full Name
            </label>
            <input
              id="clw-name"
              type="text"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                setCopiedId('');
              }}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="clw-job" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              Target Job Title
            </label>
            <input
              id="clw-job"
              type="text"
              value={jobTitle}
              onChange={(e) => {
                setJobTitle(e.target.value);
                setCopiedId('');
              }}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="clw-company" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              Company Name
            </label>
            <input
              id="clw-company"
              type="text"
              value={company}
              onChange={(e) => {
                setCompany(e.target.value);
                setCopiedId('');
              }}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="clw-skills" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              Key Skills (Comma-Separated)
            </label>
            <input
              id="clw-skills"
              type="text"
              value={skills}
              onChange={(e) => {
                setSkills(e.target.value);
                setCopiedId('');
              }}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
            />
          </div>
        </div>

        <div className="space-y-4" data-testid="clw-variants">
          {variants.map((v) => (
            <div key={v.id} className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold uppercase text-indigo-700">{v.title}</span>
                <button
                  type="button"
                  onClick={() => handleCopy(v.id, v.text)}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700"
                >
                  {copiedId === v.id ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  {copiedId === v.id ? 'Copied' : 'Copy Letter'}
                </button>
              </div>
              <pre className="whitespace-pre-wrap font-sans text-sm text-slate-800 leading-relaxed">
                {v.text}
              </pre>
            </div>
          ))}
        </div>

        <div className="flex flex-wrap gap-2.5 print:hidden">
          <button
            type="button"
            onClick={handleDownloadTxt}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
          >
            <Download className="w-4 h-4" />
            Download .txt
          </button>
          <button
            type="button"
            onClick={handlePrintPdf}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-50"
          >
            <Printer className="w-4 h-4" />
            Save PDF (Print)
          </button>
        </div>
      </div>
    </div>
  );
};
