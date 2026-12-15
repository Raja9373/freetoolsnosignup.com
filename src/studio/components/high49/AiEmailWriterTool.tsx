import React, { useMemo, useState } from 'react';
import { Check, Copy, Download, Mail } from 'lucide-react';
import { copyTextToClipboard, downloadTextFile } from './high49Export';

type Purpose =
  | 'Follow-Up'
  | 'Meeting Request'
  | 'Job Application'
  | 'Client Proposal'
  | 'Thank You'
  | 'Leave Request';

type Tone = 'Professional' | 'Warm & Friendly' | 'Direct & Concise';

interface EmailDraft {
  id: string;
  toneLabel: Tone;
  subject: string;
  greeting: string;
  body: string;
  closing: string;
  fullText: string;
}

const PURPOSE_DETAILS: Record<
  Purpose,
  { subjectBase: string; professionalBody: string; warmBody: string; directBody: string }
> = {
  'Follow-Up': {
    subjectBase: 'Following up on our recent conversation',
    professionalBody:
      'I hope your week is going well. I am writing to kindly follow up on our previous discussion regarding the next steps. Please let me know if you need any additional information from my side to move forward.',
    warmBody:
      'Hope you are having a great week! I wanted to check in on our last chat and see how things are shaping up on your end. Happy to jump on a quick call or share any extra details whenever helpful.',
    directBody:
      'Checking in on our previous discussion. Could you share an update on the timeline or let me know if anything else is needed from me?',
  },
  'Meeting Request': {
    subjectBase: 'Quick 15-minute meeting request',
    professionalBody:
      'I would appreciate the opportunity to schedule a brief 15-minute call this week to align on priorities and review key milestones. Could you please share two time slots that work well for your schedule?',
    warmBody:
      'Would love to grab 15 minutes on your calendar this week to catch up and align on our upcoming plans. Let me know which day and time feels easiest for you!',
    directBody:
      'Are you available for a 15-minute sync on Tuesday or Thursday afternoon to finalize our next steps?',
  },
  'Job Application': {
    subjectBase: 'Application for Open Role',
    professionalBody:
      'I am writing to express my strong interest in joining your team. With hands-on experience delivering reliable results and collaborating across functions, I would welcome the chance to discuss how I can contribute right away.',
    warmBody:
      'I have been following your team’s work closely and would be thrilled to contribute! I bring practical experience solving real customer problems and would love to chat about how I can help.',
    directBody:
      'Please find my application for the open position. My background matches your core requirements, and I am available for an interview at your convenience.',
  },
  'Client Proposal': {
    subjectBase: 'Project proposal & clear scope summary',
    professionalBody:
      'Thank you for sharing your requirements. I have outlined a clear project plan covering deliverables, timeline, and transparent pricing. Please review the details and let me know if you would like any adjustments.',
    warmBody:
      'Thanks so much for walking me through your goals! I put together a tailored plan with clear milestones and timelines so we can get started smoothly. Let me know what you think!',
    directBody:
      'Here is our concise scope, timeline, and pricing summary for your project. Reply to confirm and we can kick off immediately.',
  },
  'Thank You': {
    subjectBase: 'Thank you for your time today',
    professionalBody:
      'Thank you sincerely for taking the time to connect today. Your insights were genuinely valuable, and I look forward to building on what we discussed.',
    warmBody:
      'Just wanted to send a quick note to say thank you for such a helpful conversation today! I really appreciated your perspective and look forward to staying in touch.',
    directBody:
      'Thank you for your time and helpful feedback today. I will follow through on the action items we agreed upon.',
  },
  'Leave Request': {
    subjectBase: 'Leave request and coverage plan',
    professionalBody:
      'I would like to request planned leave for the upcoming dates mentioned in my calendar. All active tasks are documented and handover notes are ready to ensure zero disruption while I am away.',
    warmBody:
      'Hope you are doing well! I am planning to take a short break soon and wanted to confirm my leave dates with you. Everything on my plate will be wrapped up or covered before I head out.',
    directBody:
      'Requesting leave approval for the upcoming dates. Coverage and handover notes are prepared so ongoing work continues smoothly.',
  },
};

export const AiEmailWriterTool: React.FC = () => {
  const [purpose, setPurpose] = useState<Purpose>('Follow-Up');
  const [preferredTone, setPreferredTone] = useState<Tone>('Professional');
  const [toName, setToName] = useState<string>('Priya');
  const [fromName, setFromName] = useState<string>('Rahul');
  const [context, setContext] = useState<string>('the Q3 website redesign proposal');
  const [copiedId, setCopiedId] = useState<string>('');

  const drafts = useMemo<EmailDraft[]>(() => {
    const recipient = toName.trim() || 'Team';
    const sender = fromName.trim() || 'Your Name';
    const detail = context.trim();
    const p = PURPOSE_DETAILS[purpose];

    const addContext = (body: string) =>
      detail ? `${body}\n\nReference: ${detail}.` : body;

    const baseDrafts: EmailDraft[] = [
      {
        id: 'professional',
        toneLabel: 'Professional',
        subject: detail ? `${p.subjectBase} — ${detail}` : p.subjectBase,
        greeting: `Dear ${recipient},`,
        body: addContext(p.professionalBody),
        closing: `Best regards,\n${sender}`,
        fullText: '',
      },
      {
        id: 'warm',
        toneLabel: 'Warm & Friendly',
        subject: detail ? `Quick note regarding ${detail}` : p.subjectBase,
        greeting: `Hi ${recipient},`,
        body: addContext(p.warmBody),
        closing: `Warmly,\n${sender}`,
        fullText: '',
      },
      {
        id: 'direct',
        toneLabel: 'Direct & Concise',
        subject: detail ? `${purpose}: ${detail}` : `${purpose} update`,
        greeting: `Hello ${recipient},`,
        body: addContext(p.directBody),
        closing: `Thanks,\n${sender}`,
        fullText: '',
      },
    ];
    const allThree: EmailDraft[] = baseDrafts.map((d) => ({
      ...d,
      fullText: `Subject: ${d.subject}\n\n${d.greeting}\n\n${d.body}\n\n${d.closing}`,
    }));

    return [...allThree].sort((a, b) =>
      a.toneLabel === preferredTone ? -1 : b.toneLabel === preferredTone ? 1 : 0,
    );
  }, [purpose, preferredTone, toName, fromName, context]);

  const handleCopy = async (id: string, text: string) => {
    if (await copyTextToClipboard(text)) setCopiedId(id);
  };

  const handleDownload = () => {
    const content = drafts
      .map((d) => `=== ${d.toneLabel.toUpperCase()} VARIANT ===\n${d.fullText}`)
      .join('\n\n------------------------------\n\n');
    downloadTextFile('email-drafts.txt', content);
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm space-y-5">
        <div>
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <Mail className="w-5 h-5 text-indigo-600" />
            Email Writer (3 Tone Variants)
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Draft polished emails with Subject, Greeting, Body, and Closing across 3 distinct tones — instant and 100% browser-side.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div>
            <label htmlFor="aew-purpose" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              Purpose
            </label>
            <select
              id="aew-purpose"
              value={purpose}
              onChange={(e) => {
                setPurpose(e.target.value as Purpose);
                setCopiedId('');
              }}
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
            >
              {(Object.keys(PURPOSE_DETAILS) as Purpose[]).map((k) => (
                <option key={k} value={k}>
                  {k}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="aew-tone" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              Primary Tone
            </label>
            <select
              id="aew-tone"
              value={preferredTone}
              onChange={(e) => {
                setPreferredTone(e.target.value as Tone);
                setCopiedId('');
              }}
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
            >
              {(['Professional', 'Warm & Friendly', 'Direct & Concise'] as Tone[]).map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="aew-to" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              To (Recipient Name)
            </label>
            <input
              id="aew-to"
              type="text"
              value={toName}
              onChange={(e) => {
                setToName(e.target.value);
                setCopiedId('');
              }}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="aew-from" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              From (Your Name)
            </label>
            <input
              id="aew-from"
              type="text"
              value={fromName}
              onChange={(e) => {
                setFromName(e.target.value);
                setCopiedId('');
              }}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label htmlFor="aew-ctx" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
            Topic / Key Detail (Optional)
          </label>
          <input
            id="aew-ctx"
            type="text"
            value={context}
            onChange={(e) => {
              setContext(e.target.value);
              setCopiedId('');
            }}
            placeholder="e.g. Q3 proposal, Frontend Developer role, Friday sync..."
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
          />
        </div>

        <div className="space-y-4" data-testid="aew-drafts">
          {drafts.map((d, idx) => (
            <div
              key={d.id}
              className={`rounded-xl border p-4 space-y-2 ${
                idx === 0 ? 'border-indigo-200 bg-indigo-50/40' : 'border-slate-200 bg-slate-50/70'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-bold uppercase text-indigo-700">
                  {d.toneLabel} {idx === 0 ? '(Selected Primary)' : ''}
                </span>
                <button
                  type="button"
                  onClick={() => handleCopy(d.id, d.fullText)}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700"
                >
                  {copiedId === d.id ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  {copiedId === d.id ? 'Copied' : 'Copy Email'}
                </button>
              </div>
              <pre className="whitespace-pre-wrap font-sans text-sm text-slate-800 leading-relaxed">
                {d.fullText}
              </pre>
            </div>
          ))}
        </div>

        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={() => handleCopy('all', drafts.map((d) => d.fullText).join('\n\n---\n\n'))}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
          >
            {copiedId === 'all' ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            {copiedId === 'all' ? 'Copied All 3 Emails' : 'Copy All 3 Variants'}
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
