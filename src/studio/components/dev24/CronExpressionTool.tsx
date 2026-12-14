import React, { useEffect, useMemo, useState } from 'react';
import { Check, Copy, Download, RefreshCw } from 'lucide-react';
import { downloadTextFile } from './dev24Export';

interface CronPreset {
  label: string;
  fields: [string, string, string, string, string];
}

const PRESETS: CronPreset[] = [
  { label: 'Every hour', fields: ['0', '*', '*', '*', '*'] },
  { label: 'Daily 9 AM', fields: ['0', '9', '*', '*', '*'] },
  { label: 'Weekly Monday', fields: ['0', '9', '*', '*', '1'] },
  { label: 'Every 15 min', fields: ['*/15', '*', '*', '*', '*'] },
  { label: 'Weekdays 9 AM', fields: ['0', '9', '*', '*', '1-5'] },
  { label: 'Monthly 1st', fields: ['0', '0', '1', '*', '*'] },
];

const MINUTE_OPTIONS = [
  { value: '*', label: 'Every minute (*)' },
  { value: '0', label: 'At minute 0 (0)' },
  { value: '*/5', label: 'Every 5 minutes (*/5)' },
  { value: '*/15', label: 'Every 15 minutes (*/15)' },
  { value: '*/30', label: 'Every 30 minutes (*/30)' },
  { value: '30', label: 'At minute 30 (30)' },
];

const HOUR_OPTIONS = [
  { value: '*', label: 'Every hour (*)' },
  { value: '0', label: 'Midnight — 00:00 (0)' },
  { value: '6', label: '6 AM (6)' },
  { value: '9', label: '9 AM (9)' },
  { value: '12', label: '12 PM Noon (12)' },
  { value: '18', label: '6 PM (18)' },
  { value: '*/2', label: 'Every 2 hours (*/2)' },
  { value: '*/6', label: 'Every 6 hours (*/6)' },
];

const DOM_OPTIONS = [
  { value: '*', label: 'Every day (*)' },
  { value: '1', label: '1st of month (1)' },
  { value: '15', label: '15th of month (15)' },
  { value: '1,15', label: '1st & 15th (1,15)' },
  { value: '*/2', label: 'Every 2 days (*/2)' },
];

const MONTH_OPTIONS = [
  { value: '*', label: 'Every month (*)' },
  { value: '1', label: 'January (1)' },
  { value: '4', label: 'April (4)' },
  { value: '7', label: 'July (7)' },
  { value: '10', label: 'October (10)' },
  { value: '1,4,7,10', label: 'Quarterly (1,4,7,10)' },
  { value: '*/3', label: 'Every 3 months (*/3)' },
];

const DOW_OPTIONS = [
  { value: '*', label: 'Every weekday (*)' },
  { value: '1', label: 'Monday (1)' },
  { value: '1-5', label: 'Mon–Fri (1-5)' },
  { value: '0,6', label: 'Weekends (0,6)' },
  { value: '0', label: 'Sunday (0)' },
  { value: '5', label: 'Friday (5)' },
];

const DOW_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

function parseCronField(expr: string, min: number, max: number, allowSevenAsZero = false): Set<number> | null {
  const cleaned = expr.trim();
  if (!cleaned) return null;
  const values = new Set<number>();

  for (const part of cleaned.split(',')) {
    const seg = part.trim();
    if (!seg) return null;

    const [rangePart, stepStr] = seg.split('/');
    if (seg.split('/').length > 2) return null;

    const step = stepStr !== undefined ? Number(stepStr) : 1;
    if (!Number.isInteger(step) || step <= 0) return null;

    let start = min;
    let end = max;

    if (rangePart === '*') {
      start = min;
      end = max;
    } else if (rangePart.includes('-')) {
      const [sStr, eStr] = rangePart.split('-');
      if (rangePart.split('-').length !== 2) return null;
      start = Number(sStr);
      end = Number(eStr);
      if (!Number.isInteger(start) || !Number.isInteger(end)) return null;
      if (allowSevenAsZero && end === 7) end = 6;
      if (start < min || end > max || start > end) return null;
    } else {
      const single = Number(rangePart);
      if (!Number.isInteger(single)) return null;
      const normalized = allowSevenAsZero && single === 7 ? 0 : single;
      if (normalized < min || normalized > max) return null;
      if (stepStr !== undefined) {
        start = normalized;
        end = max;
      } else {
        values.add(normalized);
        continue;
      }
    }

    for (let v = start; v <= end; v += step) {
      values.add(allowSevenAsZero && v === 7 ? 0 : v);
    }
  }

  return values.size > 0 ? values : null;
}

function computeNextRuns(
  fields: [string, string, string, string, string],
  fromDate: Date,
  count = 5,
): { valid: boolean; error: string; runs: Date[] } {
  const [minExpr, hrExpr, domExpr, monExpr, dowExpr] = fields;
  const mins = parseCronField(minExpr, 0, 59);
  const hrs = parseCronField(hrExpr, 0, 23);
  const doms = parseCronField(domExpr, 1, 31);
  const mons = parseCronField(monExpr, 1, 12);
  const dows = parseCronField(dowExpr, 0, 6, true);

  if (!mins) return { valid: false, error: `Invalid Minute field: "${minExpr}" (0–59).`, runs: [] };
  if (!hrs) return { valid: false, error: `Invalid Hour field: "${hrExpr}" (0–23).`, runs: [] };
  if (!doms) return { valid: false, error: `Invalid Day of Month field: "${domExpr}" (1–31).`, runs: [] };
  if (!mons) return { valid: false, error: `Invalid Month field: "${monExpr}" (1–12).`, runs: [] };
  if (!dows) return { valid: false, error: `Invalid Weekday field: "${dowExpr}" (0–6).`, runs: [] };

  const domWild = domExpr.trim() === '*';
  const dowWild = dowExpr.trim() === '*';

  const runs: Date[] = [];
  const cursor = new Date(fromDate.getTime());
  cursor.setSeconds(0, 0);
  cursor.setMinutes(cursor.getMinutes() + 1);

  const maxYear = cursor.getFullYear() + 6;
  let guard = 0;

  while (runs.length < count && cursor.getFullYear() <= maxYear && guard < 100000) {
    guard += 1;
    const month = cursor.getMonth() + 1;
    if (!mons.has(month)) {
      cursor.setMonth(cursor.getMonth() + 1, 1);
      cursor.setHours(0, 0, 0, 0);
      continue;
    }

    const dom = cursor.getDate();
    const dow = cursor.getDay();
    const dayMatches =
      domWild && dowWild
        ? true
        : domWild
          ? dows.has(dow)
          : dowWild
            ? doms.has(dom)
            : doms.has(dom) || dows.has(dow);

    if (!dayMatches) {
      cursor.setDate(cursor.getDate() + 1);
      cursor.setHours(0, 0, 0, 0);
      continue;
    }

    const hour = cursor.getHours();
    if (!hrs.has(hour)) {
      cursor.setHours(hour + 1, 0, 0, 0);
      continue;
    }

    const minute = cursor.getMinutes();
    if (!mins.has(minute)) {
      cursor.setMinutes(minute + 1, 0, 0);
      continue;
    }

    runs.push(new Date(cursor.getTime()));
    cursor.setMinutes(cursor.getMinutes() + 1, 0, 0);
  }

  return { valid: true, error: '', runs };
}

function describeCron(fields: [string, string, string, string, string]): string {
  const [min, hr, dom, mon, dow] = fields;
  const timeDesc =
    min === '*' && hr === '*'
      ? 'Every minute'
      : min.startsWith('*/') && hr === '*'
        ? `Every ${min.slice(2)} minutes`
        : hr === '*'
          ? `At minute ${min.padStart(2, '0')} past every hour`
          : hr.startsWith('*/')
            ? `At minute ${min.padStart(2, '0')} past every ${hr.slice(2)} hours`
            : `At ${hr.padStart(2, '0')}:${min.padStart(2, '0')}`;

  const dayDesc =
    dom === '*' && dow === '*'
      ? 'every day'
      : dow !== '*' && dom === '*'
        ? dow === '1-5'
          ? 'Monday through Friday'
          : dow === '0,6'
            ? 'on weekends (Sat & Sun)'
            : `on weekday ${DOW_NAMES[Number(dow)] ?? dow}`
        : `on day ${dom} of the month`;

  const monthDesc = mon === '*' ? '' : ` in month ${mon}`;
  return `${timeDesc}, ${dayDesc}${monthDesc}.`;
}

export const CronExpressionTool: React.FC = () => {
  const [minute, setMinute] = useState('0');
  const [hour, setHour] = useState('9');
  const [dom, setDom] = useState('*');
  const [month, setMonth] = useState('*');
  const [dow, setDow] = useState('*');
  const [anchorDate, setAnchorDate] = useState<Date>(() => new Date());
  const [copied, setCopied] = useState(false);

  const fields: [string, string, string, string, string] = [minute, hour, dom, month, dow];
  const expression = `${minute.trim() || '*'} ${hour.trim() || '*'} ${dom.trim() || '*'} ${month.trim() || '*'} ${dow.trim() || '*'}`;

  const schedule = useMemo(() => computeNextRuns(fields, anchorDate, 5), [minute, hour, dom, month, dow, anchorDate]);
  const summary = useMemo(() => describeCron(fields), [minute, hour, dom, month, dow]);

  useEffect(() => {
    setCopied(false);
  }, [minute, hour, dom, month, dow]);

  const applyPreset = (preset: CronPreset) => {
    setMinute(preset.fields[0]);
    setHour(preset.fields[1]);
    setDom(preset.fields[2]);
    setMonth(preset.fields[3]);
    setDow(preset.fields[4]);
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(expression);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };

  const handleDownload = () => {
    const lines = [
      `Cron Expression: ${expression}`,
      `Summary: ${summary}`,
      `Fields: minute=${minute}, hour=${hour}, dayOfMonth=${dom}, month=${month}, dayOfWeek=${dow}`,
      '',
      'Next 5 Run Times (Local):',
      ...schedule.runs.map((d, idx) => `${idx + 1}. ${d.toLocaleString()} (UTC: ${d.toISOString()})`),
    ];
    downloadTextFile('cron-schedule.txt', lines.join('\n'));
  };

  const renderField = (
    label: string,
    hint: string,
    value: string,
    setter: (v: string) => void,
    options: Array<{ value: string; label: string }>,
    testId: string,
  ) => (
    <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-3.5 space-y-2">
      <div className="flex items-center justify-between gap-1">
        <span className="text-xs font-bold text-[#0A1633]">{label}</span>
        <span className="text-[11px] text-[#0A1633]/55 font-mono">{hint}</span>
      </div>
      <select
        aria-label={`${label} Preset`}
        value={options.some((o) => o.value === value) ? value : '__custom__'}
        onChange={(e) => {
          if (e.target.value !== '__custom__') setter(e.target.value);
        }}
        className="w-full h-9 px-2.5 rounded-lg border border-[#0A1633]/15 bg-white text-xs font-semibold text-[#0A1633]"
      >
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
        {!options.some((o) => o.value === value) && <option value="__custom__">Custom ({value})</option>}
      </select>
      <input
        type="text"
        aria-label={`${label} Value`}
        data-testid={testId}
        value={value}
        onChange={(e) => setter(e.target.value)}
        className="w-full h-9 px-2.5 rounded-lg border border-[#0A1633]/20 bg-white font-mono text-xs text-[#0A1633]"
      />
    </div>
  );

  return (
    <div className="bg-white rounded-2xl border border-[#0A1633]/12 shadow-sm p-6 sm:p-8 space-y-6">
      <div className="rounded-xl bg-[#0A1633] text-white p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="space-y-1">
          <p className="text-xs text-white/70 font-semibold uppercase tracking-wide">Live Cron Expression</p>
          <p data-testid="cron-expression" className="font-mono text-2xl sm:text-3xl font-extrabold text-[#E5C158]">
            {expression}
          </p>
          <p data-testid="cron-summary" className="text-xs sm:text-sm text-white/85">
            {schedule.valid ? summary : schedule.error}
          </p>
        </div>
        <button
          type="button"
          onClick={() => setAnchorDate(new Date())}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-bold text-white cursor-pointer self-start sm:self-center whitespace-nowrap"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Recalculate Now</span>
        </button>
      </div>

      {/* Quick Presets */}
      <div className="space-y-2">
        <p className="text-xs font-bold text-[#0A1633]/70 uppercase tracking-wide">Quick Presets</p>
        <div className="flex flex-wrap gap-2">
          {PRESETS.map((preset) => (
            <button
              key={preset.label}
              type="button"
              onClick={() => applyPreset(preset)}
              className="px-3 py-1.5 rounded-lg border border-[#0A1633]/15 bg-[#FAF8F3] hover:bg-[#0A1633] hover:text-[#E5C158] text-xs font-bold text-[#0A1633] cursor-pointer transition-colors"
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>

      {/* 5-Field Builder */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
        {renderField('Minute', '0–59', minute, setMinute, MINUTE_OPTIONS, 'cron-min')}
        {renderField('Hour', '0–23', hour, setHour, HOUR_OPTIONS, 'cron-hour')}
        {renderField('Day', '1–31', dom, setDom, DOM_OPTIONS, 'cron-dom')}
        {renderField('Month', '1–12', month, setMonth, MONTH_OPTIONS, 'cron-month')}
        {renderField('Weekday', '0–6', dow, setDow, DOW_OPTIONS, 'cron-dow')}
      </div>

      {!schedule.valid && (
        <div role="alert" className="rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-xs font-semibold text-red-900">
          {schedule.error}
        </div>
      )}

      {/* Next 5 Run Times */}
      <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-4 space-y-2.5">
        <p className="text-sm font-bold text-[#0A1633]">Next 5 Scheduled Run Times (Computed Locally)</p>
        {schedule.valid && schedule.runs.length > 0 ? (
          <ol data-testid="cron-next-runs" className="space-y-1.5">
            {schedule.runs.map((run, idx) => (
              <li
                key={run.toISOString()}
                className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 rounded-lg bg-white border border-[#0A1633]/10 text-xs"
              >
                <span className="font-bold text-[#0A1633]">
                  #{idx + 1} · {run.toLocaleString()}
                </span>
                <span className="font-mono text-[#0A1633]/65">{run.toISOString()}</span>
              </li>
            ))}
          </ol>
        ) : (
          <p className="text-xs text-[#0A1633]/60">Adjust cron fields to compute valid upcoming runs.</p>
        )}
      </div>

      <div className="flex flex-wrap gap-2.5">
        <button
          type="button"
          onClick={() => void handleCopy()}
          disabled={!schedule.valid}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#0A1633] hover:bg-[#13254D] disabled:opacity-45 text-[#E5C158] text-xs font-bold cursor-pointer whitespace-nowrap"
        >
          {copied ? <Check className="w-4 h-4 text-[#16A34A]" /> : <Copy className="w-4 h-4" />}
          <span>{copied ? 'Cron Copied' : 'Copy Cron'}</span>
        </button>
        <button
          type="button"
          onClick={handleDownload}
          disabled={!schedule.valid}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] disabled:opacity-45 text-white text-xs font-bold cursor-pointer whitespace-nowrap"
        >
          <Download className="w-4 h-4" />
          <span>Download .txt</span>
        </button>
      </div>
    </div>
  );
};
