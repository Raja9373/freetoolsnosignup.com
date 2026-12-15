import React, { useMemo, useState } from 'react';
import { Check, Copy, Download, Shuffle, UsersRound } from 'lucide-react';
import { copyTextToClipboard, cryptoShuffle, downloadTextFile } from './fun37Export';

const DEFAULT_ROSTER = [
  'Aarav',
  'Maya',
  'Liam',
  'Sophia',
  'Noah',
  'Priya',
  'Lucas',
  'Zara',
  'Ethan',
  'Ananya',
  'Oliver',
  'Chloe',
].join('\n');

function splitIntoTeams(names: string[], teamCount: number): string[][] {
  const safeCount = Math.max(2, Math.min(6, teamCount));
  const teams: string[][] = Array.from({ length: safeCount }, () => []);
  const shuffled = cryptoShuffle(names);
  shuffled.forEach((member, idx) => {
    teams[idx % safeCount].push(member);
  });
  return teams;
}

export const RandomTeamGeneratorTool: React.FC = () => {
  const [namesText, setNamesText] = useState<string>(DEFAULT_ROSTER);
  const [teamCount, setTeamCount] = useState<number>(3);
  const [shuffleKey, setShuffleKey] = useState<number>(1);
  const [copied, setCopied] = useState<boolean>(false);

  const roster = useMemo(
    () =>
      namesText
        .split(/\r?\n/)
        .map((s) => s.trim())
        .filter(Boolean),
    [namesText],
  );

  const teams = useMemo(() => {
    void shuffleKey;
    return splitIntoTeams(roster, teamCount);
  }, [roster, teamCount, shuffleKey]);

  const buildReport = () =>
    [
      'RANDOM TEAM GENERATOR RESULT (Crypto Shuffle)',
      `Total Players: ${roster.length} | Teams: ${teamCount}`,
      '',
      ...teams.map(
        (members, idx) =>
          `Team ${idx + 1} (${members.length} ${members.length === 1 ? 'member' : 'members'}):\n` +
          (members.length > 0 ? members.map((m, i) => `  ${i + 1}. ${m}`).join('\n') : '  (empty)'),
      ),
    ].join('\n');

  const handleCopy = async () => {
    const ok = await copyTextToClipboard(buildReport());
    setCopied(ok);
  };

  const handleDownloadTxt = () => {
    downloadTextFile('random-teams.txt', buildReport());
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0A1633] text-[#E5C158]">
              <UsersRound className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-[#0A1633]">Random Team Generator</h2>
              <p className="text-xs text-slate-500">Crypto Fisher-Yates shuffle • Evenly split names into 2–6 balanced teams</p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => {
                setShuffleKey((k) => k + 1);
                setCopied(false);
              }}
              data-testid="rtg-reshuffle"
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#E5C158] px-3.5 py-2 text-xs font-extrabold text-[#0A1633] hover:bg-[#d8b347]"
            >
              <Shuffle className="h-4 w-4" />
              Re-Shuffle Teams
            </button>
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-[#0A1633] hover:bg-slate-100"
            >
              {copied ? <Check className="h-4 w-4 text-[#16A34A]" /> : <Copy className="h-4 w-4" />}
              {copied ? 'Copied' : 'Copy Teams'}
            </button>
            <button
              type="button"
              onClick={handleDownloadTxt}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#0A1633] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#132550]"
            >
              <Download className="h-4 w-4 text-[#E5C158]" />
              Download .TXT
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <div className="mb-1.5 flex items-center justify-between">
              <label htmlFor="rtg-names" className="text-xs font-semibold text-slate-700">
                Participant Names (one per line)
              </label>
              <span className="text-xs font-bold text-[#0A1633]">{roster.length} names</span>
            </div>
            <textarea
              id="rtg-names"
              rows={6}
              value={namesText}
              onChange={(e) => {
                setNamesText(e.target.value);
                setCopied(false);
              }}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-[#0A1633]"
            />
          </div>

          <div className="rounded-xl border border-slate-200 bg-[#FAF8F3] p-4">
            <span className="block text-xs font-bold text-slate-700">Number of Teams (2–6)</span>
            <div className="mt-2.5 grid grid-cols-5 gap-1.5">
              {[2, 3, 4, 5, 6].map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => {
                    setTeamCount(n);
                    setCopied(false);
                  }}
                  className={`rounded-lg py-2 text-sm font-extrabold ${
                    teamCount === n
                      ? 'bg-[#0A1633] text-[#E5C158]'
                      : 'border border-slate-300 bg-white text-[#0A1633] hover:bg-slate-50'
                  }`}
                >
                  {n}
                </button>
              ))}
            </div>
            <p className="mt-3 text-xs text-slate-600">
              Total members: <strong className="text-[#0A1633]">{roster.length}</strong>
            </p>
            <p className="mt-1 text-xs text-slate-600">
              Team sizes:{' '}
              <strong className="text-[#0A1633]">
                {teams.map((t) => t.length).join(' / ')}
              </strong>
            </p>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {teams.map((members, idx) => (
            <div
              key={idx}
              data-testid={`rtg-team-${idx + 1}`}
              className="rounded-xl border border-slate-200 bg-[#FAF8F3] p-4"
            >
              <div className="mb-2.5 flex items-center justify-between border-b border-slate-200 pb-2">
                <h3 className="text-sm font-extrabold text-[#0A1633]">Team {idx + 1}</h3>
                <span className="rounded-md bg-[#0A1633] px-2 py-0.5 text-[11px] font-bold text-[#E5C158]">
                  {members.length} {members.length === 1 ? 'player' : 'players'}
                </span>
              </div>
              {members.length === 0 ? (
                <p className="text-xs text-slate-400">No members</p>
              ) : (
                <ol className="space-y-1 text-xs font-semibold text-slate-700">
                  {members.map((m, i) => (
                    <li key={`${m}-${i}`} className="flex items-center gap-2">
                      <span className="text-[10px] font-mono text-slate-400">{i + 1}.</span>
                      <span>{m}</span>
                    </li>
                  ))}
                </ol>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
