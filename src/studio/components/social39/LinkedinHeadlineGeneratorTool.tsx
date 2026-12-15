import React, { useMemo, useState } from 'react';
import { Briefcase, Check, Copy, Download } from 'lucide-react';
import { clampChars, copyTextToClipboard, downloadTextFile } from './social39Export';

interface HeadlineOption {
  id: number;
  label: string;
  text: string;
}

const MAX_LINKEDIN_CHARS = 220;

export const LinkedinHeadlineGeneratorTool: React.FC = () => {
  const [role, setRole] = useState<string>('Senior Product Manager');
  const [skills, setSkills] = useState<string>('B2B SaaS, Product Strategy, Growth Analytics');
  const [achievement, setAchievement] = useState<string>('Scaled ARR from $2M to $12M');
  const [copiedId, setCopiedId] = useState<number | 'all' | null>(null);

  const headlines = useMemo<HeadlineOption[]>(() => {
    const cleanRole = role.trim() || 'Product Manager';
    const cleanSkills = skills.trim() || 'Strategy, Execution, Analytics';
    const skillPipes = cleanSkills
      .split(/[,|]+/)
      .map((s) => s.trim())
      .filter(Boolean)
      .join(' | ');
    const cleanAch = achievement.trim() || 'Delivering measurable business growth';

    const templates: Array<{ label: string; raw: string }> = [
      {
        label: 'Recruiter Keyword-Rich',
        raw: `${cleanRole} | ${skillPipes} | ${cleanAch}`,
      },
      {
        label: 'Impact & Results First',
        raw: `${cleanRole} — ${cleanAch} through ${cleanSkills}`,
      },
      {
        label: 'Value Proposition',
        raw: `${cleanRole} helping teams turn ${cleanSkills} into outcomes | ${cleanAch}`,
      },
      {
        label: 'Executive Clean',
        raw: `${cleanRole} • Specializing in ${cleanSkills} • Track Record: ${cleanAch}`,
      },
      {
        label: 'Action & Authority',
        raw: `Building high-impact solutions as a ${cleanRole} | ${cleanAch} | Core: ${skillPipes}`,
      },
    ];

    return templates.map((t, idx) => ({
      id: idx + 1,
      label: t.label,
      text: clampChars(t.raw, MAX_LINKEDIN_CHARS),
    }));
  }, [role, skills, achievement]);

  const exportText = useMemo(
    () =>
      headlines
        .map((h) => `${h.id}. [${h.label}] (${h.text.length}/${MAX_LINKEDIN_CHARS} chars)\n${h.text}`)
        .join('\n\n'),
    [headlines],
  );

  const handleCopyOne = async (item: HeadlineOption) => {
    const ok = await copyTextToClipboard(item.text);
    if (ok) setCopiedId(item.id);
  };

  const handleCopyAll = async () => {
    const ok = await copyTextToClipboard(exportText);
    if (ok) setCopiedId('all');
  };

  const handleDownload = () => {
    downloadTextFile('linkedin-headlines.txt', exportText);
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm space-y-5">
        <div>
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <Briefcase className="w-5 h-5 text-indigo-600" />
            LinkedIn Headline Generator (≤220 Characters)
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Combine your role, core skills, and key achievement into 5 search-friendly LinkedIn headlines under 220 characters.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label htmlFor="li-role" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              Current / Target Role
            </label>
            <input
              id="li-role"
              type="text"
              value={role}
              onChange={(e) => {
                setRole(e.target.value);
                setCopiedId(null);
              }}
              placeholder="e.g. Senior Product Manager"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm font-semibold text-slate-900 focus:border-indigo-500 focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="li-skills" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              Core Skills (Comma Separated)
            </label>
            <input
              id="li-skills"
              type="text"
              value={skills}
              onChange={(e) => {
                setSkills(e.target.value);
                setCopiedId(null);
              }}
              placeholder="e.g. React, TypeScript, System Design"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="li-achievement" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              Key Achievement / Metric
            </label>
            <input
              id="li-achievement"
              type="text"
              value={achievement}
              onChange={(e) => {
                setAchievement(e.target.value);
                setCopiedId(null);
              }}
              placeholder="e.g. Reduced cloud costs by 35%"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
            />
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={handleCopyAll}
            className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-bold text-white hover:bg-indigo-700"
          >
            {copiedId === 'all' ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            {copiedId === 'all' ? 'Copied All 5' : 'Copy All'}
          </button>
          <button
            type="button"
            onClick={handleDownload}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-bold text-slate-800 hover:bg-slate-50"
          >
            <Download className="w-4 h-4" />
            Download .txt
          </button>
        </div>

        <div className="space-y-3">
          {headlines.map((item) => (
            <div
              key={item.id}
              className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-2.5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-bold uppercase tracking-wide text-indigo-700">
                  #{item.id} {item.label}
                </span>
                <span className="text-xs font-mono font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-md">
                  {item.text.length} / {MAX_LINKEDIN_CHARS} chars
                </span>
              </div>
              <p className="text-sm font-semibold text-slate-900 bg-white border border-slate-200 rounded-lg p-3 leading-relaxed">
                {item.text}
              </p>
              <div className="flex items-center justify-between gap-3">
                <progress
                  value={item.text.length}
                  max={MAX_LINKEDIN_CHARS}
                  className="flex-1 h-2 rounded-full overflow-hidden accent-indigo-600"
                />
                <button
                  type="button"
                  onClick={() => handleCopyOne(item)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-bold text-slate-800 hover:bg-indigo-50 hover:border-indigo-300 hover:text-indigo-700"
                >
                  {copiedId === item.id ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                  {copiedId === item.id ? 'Copied' : 'Copy'}
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
