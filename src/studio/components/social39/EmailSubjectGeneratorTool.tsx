import React, { useMemo, useState } from 'react';
import { Check, Copy, Download, Mail } from 'lucide-react';
import { clampChars, copyTextToClipboard, downloadTextFile } from './social39Export';

type EmailPurpose = 'Product Launch' | 'Newsletter' | 'Sale / Offer' | 'Follow-Up' | 'Event / Webinar';

interface SubjectLineItem {
  id: number;
  subject: string;
  angle: string;
  tip: string;
}

const PURPOSES: EmailPurpose[] = [
  'Product Launch',
  'Newsletter',
  'Sale / Offer',
  'Follow-Up',
  'Event / Webinar',
];

const MAX_SUBJECT_CHARS = 60;

export const EmailSubjectGeneratorTool: React.FC = () => {
  const [topic, setTopic] = useState<string>('Summer Skincare Kit');
  const [purpose, setPurpose] = useState<EmailPurpose>('Product Launch');
  const [copiedId, setCopiedId] = useState<number | 'all' | null>(null);

  const items = useMemo<SubjectLineItem[]>(() => {
    const t = topic.trim() || 'Your Topic';

    const byPurpose: Record<EmailPurpose, Array<{ raw: string; angle: string; tip: string }>> = {
      'Product Launch': [
        { raw: `Introducing ${t} — it's finally here`, angle: 'Direct Announcement', tip: 'Clear launch wording works well for warm subscribers.' },
        { raw: `Meet ${t}: built for faster results`, angle: 'Benefit-First', tip: 'Lead with the core outcome right after the product name.' },
        { raw: `You asked for ${t}. We built it.`, angle: 'Community Proof', tip: 'Signals that customer feedback directly shaped the release.' },
        { raw: `First look inside ${t}`, angle: 'Exclusivity', tip: 'Preview language encourages curious clicks on mobile.' },
        { raw: `Ready to upgrade with ${t}?`, angle: 'Question Hook', tip: 'Short yes/no questions boost open rates in crowded inboxes.' },
        { raw: `3 ways ${t} saves you time`, angle: 'Numbered Value', tip: 'Specific digits stand out visually in inbox lists.' },
        { raw: `New arrival: ${t} is live now`, angle: 'Freshness', tip: 'Works best within the first 24 hours of going live.' },
        { raw: `Why everyone is trying ${t}`, angle: 'Social Proof', tip: 'Triggers FOMO without relying on spammy all-caps.' },
        { raw: `Sneak peek: ${t} launches today`, angle: 'Timeliness', tip: 'Pair with a crisp preview text line explaining the offer.' },
        { raw: `Your early access to ${t}`, angle: 'VIP Access', tip: 'Personal "Your" framing lifts open rates on segmented lists.' },
      ],
      Newsletter: [
        { raw: `This week in ${t}: 3 quick takeaways`, angle: 'Digest Format', tip: 'Sets clear reading time expectations for busy readers.' },
        { raw: `What actually works for ${t}`, angle: 'Practical Insight', tip: 'Signals no-fluff lessons instead of generic commentary.' },
        { raw: `A quick note on ${t}`, angle: 'Personal Tone', tip: 'Reads like a 1-to-1 note from a colleague.' },
        { raw: `The simple checklist for ${t}`, angle: 'Actionable Tool', tip: 'Checklists and templates consistently earn high saves.' },
        { raw: `Are you overlooking this ${t} habit?`, angle: 'Curiosity Gap', tip: 'Avoid clickbait—deliver the exact answer in paragraph one.' },
        { raw: `5 minutes to better ${t}`, angle: 'Low Effort', tip: 'Time-boxed promises reduce friction to opening.' },
        { raw: `Top lessons from our ${t} study`, angle: 'Data-Backed', tip: 'Real findings and numbers build long-term trust.' },
        { raw: `Fresh ideas for ${t} this month`, angle: 'Seasonal Relevance', tip: 'Great for monthly recaps and planning guides.' },
        { raw: `Stop guessing on ${t} — try this`, angle: 'Pain Relief', tip: 'Addresses frustration directly in under 50 characters.' },
        { raw: `Your weekly ${t} briefing`, angle: 'Consistent Series', tip: 'Recognizable series titles train habitual opens.' },
      ],
      'Sale / Offer': [
        { raw: `Save on ${t} — limited-time offer`, angle: 'Clear Value', tip: 'Avoid excessive exclamation marks to stay out of spam.' },
        { raw: `Ends tonight: special offer on ${t}`, angle: 'Urgency', tip: 'Use deadline subject lines only when the cutoff is real.' },
        { raw: `Your private savings on ${t}`, angle: 'Exclusivity', tip: 'Subscriber-only perks convert better than generic blasts.' },
        { raw: `Don't miss our ${t} bundle`, angle: 'Bundle Value', tip: 'Highlights higher perceived value without discounting brand.' },
        { raw: `Still thinking about ${t}?`, angle: 'Gentle Reminder', tip: 'Effective for browse-abandon and cart-reminder emails.' },
        { raw: `Weekend perk: upgrade to ${t}`, angle: 'Timely Window', tip: 'Short promotional windows increase same-day clicks.' },
        { raw: `24 hours left for ${t} savings`, angle: 'Countdown', tip: 'Specific timeframes outperform vague "hurry" copy.' },
        { raw: `Treat yourself to ${t} today`, angle: 'Reward Framing', tip: 'Positive emotional tone fits consumer lifestyle offers.' },
        { raw: `Member deal unlocked: ${t}`, angle: 'Loyalty', tip: 'Rewards existing subscribers and improves retention.' },
        { raw: `Final call for ${t} bonus offer`, angle: 'Last Chance', tip: 'Send 4–6 hours before expiry to non-openers.' },
      ],
      'Follow-Up': [
        { raw: `Quick follow-up on ${t}`, angle: 'Polite & Direct', tip: 'Short conversational subjects feel human, not automated.' },
        { raw: `Any questions about ${t}?`, angle: 'Helpful Support', tip: 'Low-pressure check-ins get higher reply rates.' },
        { raw: `Next steps for ${t}`, angle: 'Action Oriented', tip: 'Clarifies purpose immediately for busy recipients.' },
        { raw: `Checking in regarding ${t}`, angle: 'Warm Nudge', tip: 'Keep the email body to 3–4 crisp sentences.' },
        { raw: `Resource I promised on ${t}`, angle: 'Value Delivery', tip: 'Delivering promised notes triggers high trust and opens.' },
        { raw: `Thoughts on our ${t} plan?`, angle: 'Feedback Ask', tip: 'Inviting an opinion lowers sales resistance.' },
        { raw: `Still interested in ${t}?`, angle: 'Re-Engagement', tip: 'Helps qualify active leads cleanly.' },
        { raw: `One quick idea for ${t}`, angle: 'Micro-Value', tip: 'Lead with one specific tip before asking for a call.' },
        { raw: `Wrapping up our ${t} details`, angle: 'Closure', tip: 'Encourages a fast decision when threads stall.' },
        { raw: `Here to help with ${t}`, angle: 'Service First', tip: 'Positions you as a partner rather than a hard sell.' },
      ],
      'Event / Webinar': [
        { raw: `Live session: mastering ${t}`, angle: 'Clear Topic', tip: 'State the exact takeaway attendees get by showing up.' },
        { raw: `You're invited: ${t} workshop`, angle: 'Personal Invite', tip: 'Invitation phrasing lifts registration clicks.' },
        { raw: `Save your seat for ${t} live`, angle: 'Action Hook', tip: 'Short imperative verbs work well on mobile screens.' },
        { raw: `Starting soon: ${t} Q&A session`, angle: 'Live Reminder', tip: 'Send 1 hour before start to maximize live attendance.' },
        { raw: `Free walkthrough: ${t} step by step`, angle: 'Practical Value', tip: 'Hands-on walkthroughs attract higher-intent attendees.' },
        { raw: `Join us live to unpack ${t}`, angle: 'Community', tip: 'Emphasize interactive Q&A and live demos.' },
        { raw: `Last few spots for ${t} workshop`, angle: 'Scarcity', tip: 'Use when workshop seats or Q&A slots are capped.' },
        { raw: `Replay + slides: ${t} session`, angle: 'Post-Event', tip: 'Replay emails often match or beat live invite open rates.' },
        { raw: `3 secrets we'll share on ${t}`, angle: 'Curiosity', tip: 'List concrete agenda points inside the email.' },
        { raw: `Calendar reminder: ${t} live`, angle: 'Utility', tip: 'Direct utility reminders cut through promo tabs.' },
      ],
    };

    return byPurpose[purpose].map((entry, idx) => ({
      id: idx + 1,
      subject: clampChars(entry.raw, MAX_SUBJECT_CHARS),
      angle: entry.angle,
      tip: entry.tip,
    }));
  }, [topic, purpose]);

  const exportText = useMemo(
    () =>
      [
        `Email Subject Lines — ${topic.trim() || 'Topic'} (${purpose})`,
        '=========================================================',
        ...items.map(
          (item) =>
            `${item.id}. ${item.subject} (${item.subject.length}/${MAX_SUBJECT_CHARS} chars)\n   Style: ${item.angle} | Open-Rate Tip: ${item.tip}`,
        ),
      ].join('\n'),
    [items, topic, purpose],
  );

  const handleCopyOne = async (item: SubjectLineItem) => {
    const ok = await copyTextToClipboard(item.subject);
    if (ok) setCopiedId(item.id);
  };

  const handleCopyAll = async () => {
    const ok = await copyTextToClipboard(exportText);
    if (ok) setCopiedId('all');
  };

  const handleDownload = () => {
    downloadTextFile('email-subject-lines.txt', exportText);
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm space-y-5">
        <div>
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <Mail className="w-5 h-5 text-indigo-600" />
            Email Subject Line Generator (≤60 Characters)
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Generate 10 mobile-safe email subject lines under 60 characters paired with practical open-rate optimization tips.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label htmlFor="email-topic" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              Campaign Topic / Offer
            </label>
            <input
              id="email-topic"
              type="text"
              value={topic}
              onChange={(e) => {
                setTopic(e.target.value);
                setCopiedId(null);
              }}
              placeholder="e.g. Summer Skincare Kit, SEO Audit"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm font-semibold text-slate-900 focus:border-indigo-500 focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="email-purpose" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              Email Purpose
            </label>
            <select
              id="email-purpose"
              value={purpose}
              onChange={(e) => {
                setPurpose(e.target.value as EmailPurpose);
                setCopiedId(null);
              }}
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm font-semibold text-slate-900 focus:border-indigo-500 focus:outline-none"
            >
              {PURPOSES.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={handleCopyAll}
            className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-bold text-white hover:bg-indigo-700"
          >
            {copiedId === 'all' ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            {copiedId === 'all' ? 'Copied All 10' : 'Copy All 10'}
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

        <div className="space-y-2.5">
          {items.map((item) => (
            <div
              key={item.id}
              className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            >
              <div className="space-y-1 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-bold text-indigo-700">#{item.id}</span>
                  <span className="text-sm font-bold text-slate-900">{item.subject}</span>
                </div>
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600">
                  <span className="font-mono font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-1.5 py-0.5 rounded">
                    {item.subject.length} / {MAX_SUBJECT_CHARS} chars
                  </span>
                  <span className="font-semibold text-slate-700">{item.angle}:</span>
                  <span>{item.tip}</span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => handleCopyOne(item)}
                className="shrink-0 inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-bold text-slate-800 hover:bg-indigo-50 hover:border-indigo-300 hover:text-indigo-700"
              >
                {copiedId === item.id ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                {copiedId === item.id ? 'Copied' : 'Copy'}
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
