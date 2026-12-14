import React, { useEffect, useMemo, useState } from 'react';
import { Check, Copy, Download } from 'lucide-react';
import { downloadTxtFile } from './text22Export';

export const ResumeBulletGeneratorTool: React.FC = () => {
  const [role, setRole] = useState('Frontend Engineer');
  const [achievement, setAchievement] = useState('redesigned the checkout experience');
  const [skill, setSkill] = useState('React and TypeScript');
  const [copiedIdx, setCopiedIdx] = useState<number | 'all' | null>(null);

  const bullets = useMemo<string[]>(() => {
    const cleanRole = role.trim();
    const cleanAch = achievement.trim().replace(/\.$/, '');
    const cleanSkill = skill.trim();
    if (!cleanRole && !cleanAch) return [];

    const roleLabel = cleanRole || 'Team Specialist';
    const achPhrase = cleanAch || 'delivered key operational improvements';
    const skillClause = cleanSkill ? ` using ${cleanSkill}` : '';

    return [
      `Spearheaded initiative as ${roleLabel} that ${achPhrase}${skillClause}, lifting core conversion metrics by [X%] within [N] months.`,
      `Architected scalable workflows that ${achPhrase}${skillClause}, reducing manual processing time by [X hrs/wk] across [N+] team members.`,
      `Optimized end-to-end delivery after leading efforts to ${achPhrase}${skillClause}, cutting operational costs by [$X] annually.`,
      `Collaborated with [N] cross-functional stakeholders to ${achPhrase}${skillClause}, accelerating release cycles by [X%].`,
      `Streamlined quality assurance while executing plans to ${achPhrase}${skillClause}, lowering defect rates by [X%] across [N+] releases.`,
      `Engineered measurable improvements that ${achPhrase}${skillClause}, supporting [N+] active monthly users at [99.X%] reliability.`,
      `Automated repetitive reporting steps tied to efforts that ${achPhrase}${skillClause}, saving [$X] and [X%] in quarterly overhead.`,
      `Delivered executive-ready milestones to ${achPhrase}${skillClause} ahead of schedule by [N] weeks, improving stakeholder satisfaction to [X%].`,
      `Orchestrated data-driven testing to ${achPhrase}${skillClause}, increasing customer retention by [X%] and net revenue by [$X].`,
      `Standardized documentation and best practices as ${roleLabel} after helping ${achPhrase}${skillClause}, cutting onboarding time for [N+] hires by [X%].`,
    ];
  }, [role, achievement, skill]);

  useEffect(() => {
    setCopiedIdx(null);
  }, [role, achievement, skill]);

  const formattedBlock = useMemo(() => bullets.map((b) => `• ${b}`).join('\n'), [bullets]);

  const handleCopyOne = async (idx: number, bullet: string) => {
    try {
      await navigator.clipboard.writeText(`• ${bullet}`);
      setCopiedIdx(idx);
    } catch {
      setCopiedIdx(null);
    }
  };

  const handleCopyAll = async () => {
    try {
      await navigator.clipboard.writeText(formattedBlock);
      setCopiedIdx('all');
    } catch {
      setCopiedIdx(null);
    }
  };

  const handleDownload = () => {
    const content = [
      `=== ATS RESUME BULLET POINTS (${role.trim() || 'Role'}) ===`,
      `Core Achievement: ${achievement.trim()}`,
      skill.trim() ? `Key Skills / Tools: ${skill.trim()}` : 'Key Skills / Tools: General',
      'Replace bracketed placeholders ([X%], [$X], [N+]) with your verified numbers.',
      '',
      formattedBlock,
    ].join('\n');
    downloadTxtFile('resume-bullets.txt', content);
  };

  return (
    <div className="bg-white rounded-2xl border border-[#0A1633]/12 shadow-sm p-6 sm:p-8 space-y-6">
      {/* Live Metric Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        <div className="rounded-xl bg-[#0A1633] text-white p-3.5">
          <p className="text-xs text-white/75 font-semibold">ATS Bullets Ready</p>
          <p data-testid="resume-bullet-count" className="mt-1 text-2xl font-extrabold text-[#E5C158] tabular-nums">
            {bullets.length}
          </p>
        </div>
        <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-3.5">
          <p className="text-xs text-[#0A1633]/65 font-semibold">Power Action Verbs</p>
          <p className="mt-1 text-2xl font-extrabold text-[#7C3AED] tabular-nums">
            {bullets.length} unique
          </p>
        </div>
        <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-3.5 col-span-2 sm:col-span-1">
          <p className="text-xs text-[#0A1633]/65 font-semibold">Metric Placeholders</p>
          <p className="mt-1 text-sm font-extrabold text-[#16A34A]">
            [X%] · [$X] · [N+]
          </p>
        </div>
      </div>

      {/* Inputs */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <label className="block space-y-1.5">
          <span className="text-sm font-bold text-[#0A1633]">Job Role / Title</span>
          <input
            type="text"
            aria-label="Job Role"
            value={role}
            onChange={(e) => setRole(e.target.value)}
            placeholder="e.g. Product Manager, Data Analyst"
            className="w-full px-4 py-3 rounded-xl border border-[#0A1633]/20 bg-[#FAF8F3] focus:bg-white text-sm text-[#0A1633]"
          />
        </label>
        <label className="block space-y-1.5">
          <span className="text-sm font-bold text-[#0A1633]">Achievement / Action</span>
          <input
            type="text"
            aria-label="Core Achievement"
            value={achievement}
            onChange={(e) => setAchievement(e.target.value)}
            placeholder="e.g. launched automated billing pipeline"
            className="w-full px-4 py-3 rounded-xl border border-[#0A1633]/20 bg-[#FAF8F3] focus:bg-white text-sm text-[#0A1633]"
          />
        </label>
        <label className="block space-y-1.5">
          <span className="text-sm font-bold text-[#0A1633]">Tools / Skills (Optional)</span>
          <input
            type="text"
            aria-label="Key Skills or Tools"
            value={skill}
            onChange={(e) => setSkill(e.target.value)}
            placeholder="e.g. SQL, Python, Figma"
            className="w-full px-4 py-3 rounded-xl border border-[#0A1633]/20 bg-[#FAF8F3] focus:bg-white text-sm text-[#0A1633]"
          />
        </label>
      </div>

      {/* Bullets List */}
      <div className="space-y-2">
        <p className="text-sm font-bold text-[#0A1633]">Generated Action-Verb Resume Bullets</p>
        <div
          data-testid="resume-bullets-output"
          className="rounded-xl border border-[#0A1633]/12 divide-y divide-[#0A1633]/10 overflow-hidden"
        >
          {bullets.length > 0 ? (
            bullets.map((bullet, idx) => (
              <div
                key={idx}
                className="p-3.5 bg-white hover:bg-[#FAF8F3] flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <p className="text-sm text-[#0A1633] leading-relaxed">
                  <span className="font-extrabold text-[#7C3AED] mr-1.5">•</span>
                  {bullet}
                </p>
                <button
                  type="button"
                  onClick={() => void handleCopyOne(idx, bullet)}
                  className="self-start sm:self-center shrink-0 inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#FAF8F3] border border-[#0A1633]/15 hover:border-[#7C3AED] text-xs font-bold text-[#0A1633] cursor-pointer whitespace-nowrap"
                >
                  {copiedIdx === idx ? <Check className="w-3.5 h-3.5 text-[#16A34A]" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedIdx === idx ? 'Copied' : 'Copy'}</span>
                </button>
              </div>
            ))
          ) : (
            <p className="p-4 text-xs text-[#0A1633]/60">Enter a job role and achievement above to generate 10 resume bullets.</p>
          )}
        </div>
      </div>

      {/* Actions */}
      <div className="flex flex-wrap gap-2.5">
        <button
          type="button"
          onClick={() => void handleCopyAll()}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#0A1633] hover:bg-[#13254D] text-[#E5C158] text-xs font-bold cursor-pointer whitespace-nowrap"
        >
          {copiedIdx === 'all' ? <Check className="w-4 h-4 text-[#16A34A]" /> : <Copy className="w-4 h-4" />}
          <span>{copiedIdx === 'all' ? 'All 10 Bullets Copied' : 'Copy All 10 Bullets'}</span>
        </button>
        <button
          type="button"
          onClick={handleDownload}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-xs font-bold cursor-pointer whitespace-nowrap"
        >
          <Download className="w-4 h-4" />
          <span>Download .txt</span>
        </button>
      </div>
    </div>
  );
};
