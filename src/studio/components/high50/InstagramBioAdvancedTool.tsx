import React, { useMemo, useState } from 'react';
import { Check, Copy, Download, Sparkles } from 'lucide-react';
import { copyTextToClipboard, downloadTextFile } from './high50Export';

type FontStyle = 'normal' | 'bold' | 'stylish';

function toUnicodeStyled(text: string, style: FontStyle): string {
  if (style === 'normal') return text;

  return Array.from(text)
    .map((ch) => {
      const code = ch.charCodeAt(0);
      if (style === 'bold') {
        // Mathematical Bold A-Z, a-z, 0-9
        if (code >= 65 && code <= 90) return String.fromCodePoint(0x1d400 + (code - 65));
        if (code >= 97 && code <= 122) return String.fromCodePoint(0x1d41a + (code - 97));
        if (code >= 48 && code <= 57) return String.fromCodePoint(0x1d7ce + (code - 48));
        return ch;
      }
      // Mathematical Bold Italic A-Z, a-z
      if (code >= 65 && code <= 90) return String.fromCodePoint(0x1d468 + (code - 65));
      if (code >= 97 && code <= 122) return String.fromCodePoint(0x1d482 + (code - 97));
      return ch;
    })
    .join('');
}

function clamp150(text: string): string {
  const chars = Array.from(text);
  if (chars.length <= 150) return text;
  return chars.slice(0, 147).join('').trimEnd() + '...';
}

export const InstagramBioAdvancedTool: React.FC = () => {
  const [name, setName] = useState<string>('Ananya Verma');
  const [niche, setNiche] = useState<string>('Digital Creator & UI Tips');
  const [cta, setCta] = useState<string>('DM for collabs | Free presets below');
  const [useEmoji, setUseEmoji] = useState<boolean>(true);
  const [fontStyle, setFontStyle] = useState<FontStyle>('bold');
  const [copiedId, setCopiedId] = useState<string>('');

  const bios = useMemo(() => {
    const n = name.trim() || 'Your Name';
    const topic = niche.trim() || 'Lifestyle & Travel';
    const action = cta.trim() || 'Links below';
    const styledName = toUnicodeStyled(n, fontStyle);
    const styledTopic = toUnicodeStyled(topic, fontStyle === 'stylish' ? 'stylish' : 'normal');

    const e = (icon: string) => (useEmoji ? `${icon} ` : '');

    const rawBios = [
      {
        id: 'b1',
        label: '1. Clean Authority Bio',
        raw: `${styledName}\n${e('✨')}${styledTopic}\n${e('📍')}Helping creators grow daily\n${e('👇')}${action}`,
      },
      {
        id: 'b2',
        label: '2. Minimal One-Line Punch',
        raw: `${styledName} | ${topic}\n${e('🚀')}Simple ideas you can apply today\n${e('📩')}${action}`,
      },
      {
        id: 'b3',
        label: '3. Community & Value Focus',
        raw: `${e('👋')}Hey, I'm ${styledName}\n${e('💡')}Sharing ${topic.toLowerCase()} every week\n${e('🔗')}${action}`,
      },
      {
        id: 'b4',
        label: '4. Centered Aesthetic Card',
        raw: `${e('✦ ')}${styledName}\n${styledTopic}\n${e('• ')}Tutorials & real insights\n${e('↓ ')}${action}`,
      },
      {
        id: 'b5',
        label: '5. Direct Brand & Pitch',
        raw: `${styledName} — ${topic}\n${e('⚡')}Turning ideas into daily wins\n${e('💼')}${action}`,
      },
    ];

    return rawBios.map((b) => {
      const text = clamp150(b.raw);
      return {
        ...b,
        text,
        charCount: Array.from(text).length,
      };
    });
  }, [name, niche, cta, useEmoji, fontStyle]);

  const handleCopy = async (id: string, text: string) => {
    if (await copyTextToClipboard(text)) setCopiedId(id);
  };

  const handleDownload = () => {
    const content = bios
      .map((b) => `=== ${b.label} (${b.charCount}/150 chars) ===\n${b.text}`)
      .join('\n\n');
    downloadTextFile('instagram-bios.txt', content);
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm space-y-5">
        <div>
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-indigo-600" />
            Instagram Bio Generator Pro (Unicode Fonts & 150-Char Limit)
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Generate 5 Instagram bios under the 150-character limit with Unicode Bold/Stylish typography, emoji toggle, and exact character counters.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label htmlFor="iba-name" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              Name / Brand
            </label>
            <input
              id="iba-name"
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
            <label htmlFor="iba-niche" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              Niche / Role
            </label>
            <input
              id="iba-niche"
              type="text"
              value={niche}
              onChange={(e) => {
                setNiche(e.target.value);
                setCopiedId('');
              }}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="iba-cta" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              Call To Action
            </label>
            <input
              id="iba-cta"
              type="text"
              value={cta}
              onChange={(e) => {
                setCta(e.target.value);
                setCopiedId('');
              }}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-4">
          <div className="inline-flex rounded-xl border border-slate-200 bg-slate-50 p-1">
            {([
              { id: 'normal' as const, label: 'Normal' },
              { id: 'bold' as const, label: '𝗕𝗼𝗹𝗱 Unicode' },
              { id: 'stylish' as const, label: '𝑺𝒕𝒚𝒍𝒊𝒔𝒉 Unicode' },
            ]).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => {
                  setFontStyle(opt.id);
                  setCopiedId('');
                }}
                className={`rounded-lg px-3 py-1.5 text-xs font-bold transition-colors ${
                  fontStyle === opt.id
                    ? 'bg-indigo-600 text-white'
                    : 'text-slate-700 hover:bg-slate-200/70'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={useEmoji}
              onChange={(e) => {
                setUseEmoji(e.target.checked);
                setCopiedId('');
              }}
              className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
            />
            Include emojis
          </label>
        </div>

        <div className="space-y-3" data-testid="iba-bios">
          {bios.map((bio) => (
            <div key={bio.id} className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold uppercase text-indigo-700">
                  {bio.label}{' '}
                  <span className="ml-1 font-mono text-emerald-700">({bio.charCount}/150 chars)</span>
                </span>
                <button
                  type="button"
                  onClick={() => handleCopy(bio.id, bio.text)}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1 text-xs font-semibold text-white hover:bg-indigo-700"
                >
                  {copiedId === bio.id ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  {copiedId === bio.id ? 'Copied' : 'Copy Bio'}
                </button>
              </div>
              <pre className="whitespace-pre-wrap font-sans text-sm text-slate-900 leading-relaxed">
                {bio.text}
              </pre>
            </div>
          ))}
        </div>

        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={() =>
              handleCopy('all', bios.map((b) => `${b.label}\n${b.text}`).join('\n\n'))
            }
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
          >
            {copiedId === 'all' ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            {copiedId === 'all' ? 'Copied All 5 Bios' : 'Copy All 5 Bios'}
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
