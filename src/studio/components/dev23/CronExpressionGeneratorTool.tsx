import React, { useState } from 'react';
import { Copy, Check, Clock } from 'lucide-react';

export const CronExpressionGeneratorTool: React.FC = () => {
  const [min, setMin] = useState('*');
  const [hour, setHour] = useState('*');
  const [dom, setDom] = useState('*');
  const [month, setMonth] = useState('*');
  const [dow, setDow] = useState('*');
  const [copied, setCopied] = useState(false);

  const cronString = `${min} ${hour} ${dom} ${month} ${dow}`;

  const explainCron = (c: string) => {
    if (c === '* * * * *') return 'Every minute, every hour, every day.';
    return `Custom cron schedule: Minute(${min}), Hour(${hour}), Day of Month(${dom}), Month(${month}), Day of Week(${dow}).`;
  };

  const handleCopy = async () => {
    await navigator.clipboard.writeText(cronString);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="bg-white rounded-2xl border border-[#0A1633]/12 shadow-sm p-6 sm:p-8 space-y-6">
      <div>
        <h2 className="text-xl font-extrabold text-[#0A1633]">Cron Expression Generator</h2>
        <p className="text-xs text-[#0A1633]/70 mt-1">
          Build and explain cron expressions for scheduled tasks, server jobs, and CI/CD pipelines.
        </p>
      </div>

      <div className="p-6 rounded-2xl bg-[#0A1633] text-white flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-[#E5C158] block mb-1">Generated Cron Expression</span>
          <code className="text-2xl sm:text-3xl font-mono font-extrabold tracking-wider text-white">{cronString}</code>
        </div>
        <button
          type="button"
          onClick={() => void handleCopy()}
          className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#C9A227] hover:bg-[#B8921F] text-[#0A1633] font-bold text-sm cursor-pointer"
        >
          {copied ? <Check className="w-4 h-4 text-[#16A34A]" /> : <Copy className="w-4 h-4" />}
          <span>{copied ? 'Copied' : 'Copy Expression'}</span>
        </button>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        <label className="block space-y-1">
          <span className="text-xs font-bold text-[#0A1633]">Minute (0-59)</span>
          <input
            type="text"
            value={min}
            onChange={(e) => setMin(e.target.value)}
            className="w-full px-3 py-2 rounded-xl border border-[#0A1633]/20 bg-[#FAF8F3] font-mono text-sm text-[#0A1633]"
          />
        </label>
        <label className="block space-y-1">
          <span className="text-xs font-bold text-[#0A1633]">Hour (0-23)</span>
          <input
            type="text"
            value={hour}
            onChange={(e) => setHour(e.target.value)}
            className="w-full px-3 py-2 rounded-xl border border-[#0A1633]/20 bg-[#FAF8F3] font-mono text-sm text-[#0A1633]"
          />
        </label>
        <label className="block space-y-1">
          <span className="text-xs font-bold text-[#0A1633]">Day of Month (1-31)</span>
          <input
            type="text"
            value={dom}
            onChange={(e) => setDom(e.target.value)}
            className="w-full px-3 py-2 rounded-xl border border-[#0A1633]/20 bg-[#FAF8F3] font-mono text-sm text-[#0A1633]"
          />
        </label>
        <label className="block space-y-1">
          <span className="text-xs font-bold text-[#0A1633]">Month (1-12)</span>
          <input
            type="text"
            value={month}
            onChange={(e) => setMonth(e.target.value)}
            className="w-full px-3 py-2 rounded-xl border border-[#0A1633]/20 bg-[#FAF8F3] font-mono text-sm text-[#0A1633]"
          />
        </label>
        <label className="block space-y-1">
          <span className="text-xs font-bold text-[#0A1633]">Day of Week (0-6)</span>
          <input
            type="text"
            value={dow}
            onChange={(e) => setDow(e.target.value)}
            className="w-full px-3 py-2 rounded-xl border border-[#0A1633]/20 bg-[#FAF8F3] font-mono text-sm text-[#0A1633]"
          />
        </label>
      </div>

      <div className="p-4 rounded-xl bg-[#FAF8F3] border border-[#0A1633]/10 flex items-start gap-3 text-xs text-[#0A1633]/80">
        <Clock className="w-4 h-4 text-[#C9A227] shrink-0 mt-0.5" />
        <span>{explainCron(cronString)}</span>
      </div>
    </div>
  );
};
