import React, { useMemo, useState } from 'react';
import { Check, Copy, Download, FileText, Printer } from 'lucide-react';
import { copyTextToClipboard, downloadTextFile } from './high51Export';

export const ResumeBuilderTool: React.FC = () => {
  const [fullName, setFullName] = useState<string>('Siddharth Nair');
  const [role, setRole] = useState<string>('Full Stack Software Developer');
  const [contact, setContact] = useState<string>('siddharth@example.com | +91 98765 43210 | Bengaluru, IN');
  const [summary, setSummary] = useState<string>(
    'Detail-oriented developer with 4+ years building fast web applications, clean APIs, and accessible interfaces.',
  );
  const [skills, setSkills] = useState<string>('React, TypeScript, Node.js, PostgreSQL, Tailwind CSS, Git');
  const [experience, setExperience] = useState<string>(
    'Senior Web Developer — Nova Tech (2022–Present)\n• Improved page load speed by 38% across core customer dashboards.\n• Built reusable UI components used by 12+ product squads.',
  );
  const [education, setEducation] = useState<string>('B.Tech in Computer Science — NIT Calicut (2018–2022)');
  const [copied, setCopied] = useState<boolean>(false);

  const skillChips = useMemo(
    () =>
      skills
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
    [skills],
  );

  const plainResume = useMemo(
    () =>
      [
        fullName.trim() || 'Your Name',
        role.trim() || 'Target Role',
        contact.trim(),
        '',
        'SUMMARY',
        summary.trim(),
        '',
        'SKILLS',
        skillChips.join(' • '),
        '',
        'EXPERIENCE',
        experience.trim(),
        '',
        'EDUCATION',
        education.trim(),
      ]
        .filter((line, idx, arr) => !(line === '' && arr[idx - 1] === ''))
        .join('\n'),
    [fullName, role, contact, summary, skillChips, experience, education],
  );

  const handleCopy = async () => {
    if (await copyTextToClipboard(plainResume)) setCopied(true);
  };

  const handleDownloadTxt = () => {
    const slug = (fullName.trim() || 'resume').toLowerCase().replace(/[^a-z0-9]+/g, '-');
    downloadTextFile(`${slug}-resume.txt`, plainResume);
  };

  const handlePrintPdf = () => {
    if (typeof window !== 'undefined' && typeof window.print === 'function') {
      window.print();
    }
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm space-y-5">
        <div className="print:hidden">
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <FileText className="w-5 h-5 text-indigo-600" />
            Instant Resume Builder (Live Preview + PDF Print &amp; .txt)
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Fill out your profile details on the left and watch your clean ATS-friendly resume update live on the right.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Form */}
          <div className="lg:col-span-5 space-y-3 print:hidden">
            <div>
              <label htmlFor="rb-name" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
                Full Name
              </label>
              <input
                id="rb-name"
                type="text"
                value={fullName}
                onChange={(e) => {
                  setFullName(e.target.value);
                  setCopied(false);
                }}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
              />
            </div>
            <div>
              <label htmlFor="rb-role" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
                Target Job Role
              </label>
              <input
                id="rb-role"
                type="text"
                value={role}
                onChange={(e) => {
                  setRole(e.target.value);
                  setCopied(false);
                }}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
              />
            </div>
            <div>
              <label htmlFor="rb-contact" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
                Contact Line (Email | Phone | City)
              </label>
              <input
                id="rb-contact"
                type="text"
                value={contact}
                onChange={(e) => {
                  setContact(e.target.value);
                  setCopied(false);
                }}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
              />
            </div>
            <div>
              <label htmlFor="rb-summary" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
                Professional Summary
              </label>
              <textarea
                id="rb-summary"
                rows={2}
                value={summary}
                onChange={(e) => {
                  setSummary(e.target.value);
                  setCopied(false);
                }}
                className="w-full rounded-xl border border-slate-300 p-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
              />
            </div>
            <div>
              <label htmlFor="rb-skills" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
                Skills (Comma-Separated)
              </label>
              <input
                id="rb-skills"
                type="text"
                value={skills}
                onChange={(e) => {
                  setSkills(e.target.value);
                  setCopied(false);
                }}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
              />
            </div>
            <div>
              <label htmlFor="rb-exp" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
                Experience
              </label>
              <textarea
                id="rb-exp"
                rows={4}
                value={experience}
                onChange={(e) => {
                  setExperience(e.target.value);
                  setCopied(false);
                }}
                className="w-full rounded-xl border border-slate-300 p-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
              />
            </div>
            <div>
              <label htmlFor="rb-edu" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
                Education
              </label>
              <textarea
                id="rb-edu"
                rows={2}
                value={education}
                onChange={(e) => {
                  setEducation(e.target.value);
                  setCopied(false);
                }}
                className="w-full rounded-xl border border-slate-300 p-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
              />
            </div>
          </div>

          {/* Live Preview */}
          <div className="lg:col-span-7">
            <div
              data-testid="rb-preview"
              className="rounded-xl border border-slate-300 bg-white p-6 sm:p-8 shadow-inner space-y-4 text-slate-900"
            >
              <div className="border-b-2 border-indigo-600 pb-3">
                <h3 className="text-2xl font-black tracking-tight text-slate-950">
                  {fullName || 'Your Name'}
                </h3>
                <p className="text-sm font-bold text-indigo-700">{role || 'Target Role'}</p>
                {contact && <p className="text-xs text-slate-600 mt-1">{contact}</p>}
              </div>

              {summary && (
                <div>
                  <h4 className="text-[11px] font-bold uppercase tracking-wider text-indigo-700 mb-1">
                    Professional Summary
                  </h4>
                  <p className="text-xs text-slate-700 leading-relaxed">{summary}</p>
                </div>
              )}

              {skillChips.length > 0 && (
                <div>
                  <h4 className="text-[11px] font-bold uppercase tracking-wider text-indigo-700 mb-1.5">
                    Core Skills
                  </h4>
                  <div className="flex flex-wrap gap-1.5">
                    {skillChips.map((sk) => (
                      <span
                        key={sk}
                        className="rounded border border-slate-200 bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-800"
                      >
                        {sk}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {experience && (
                <div>
                  <h4 className="text-[11px] font-bold uppercase tracking-wider text-indigo-700 mb-1">
                    Experience
                  </h4>
                  <pre className="whitespace-pre-wrap font-sans text-xs text-slate-800 leading-relaxed">
                    {experience}
                  </pre>
                </div>
              )}

              {education && (
                <div>
                  <h4 className="text-[11px] font-bold uppercase tracking-wider text-indigo-700 mb-1">
                    Education
                  </h4>
                  <pre className="whitespace-pre-wrap font-sans text-xs text-slate-800 leading-relaxed">
                    {education}
                  </pre>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap gap-2.5 print:hidden">
          <button
            type="button"
            onClick={handlePrintPdf}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
          >
            <Printer className="w-4 h-4" />
            Download PDF (Print)
          </button>
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-50"
          >
            {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            {copied ? 'Copied Resume Text' : 'Copy Resume Text'}
          </button>
          <button
            type="button"
            onClick={handleDownloadTxt}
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
