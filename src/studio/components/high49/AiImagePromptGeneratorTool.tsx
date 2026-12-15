import React, { useMemo, useState } from 'react';
import { Check, Copy, Download, Image as ImageIcon } from 'lucide-react';
import { copyTextToClipboard, downloadTextFile } from './high49Export';

const STYLES = [
  'Photorealistic Editorial',
  'Cinematic 3D Render',
  'Anime Concept Art',
  'Oil Painting on Canvas',
  'Cyberpunk Digital Art',
  'Minimalist Vector Illustration',
];

const MOODS = ['Dramatic', 'Serene & Peaceful', 'Epic & Heroic', 'Cozy & Warm', 'Mysterious', 'Vibrant & Energetic'];

const LIGHTINGS = [
  'Golden Hour Sunlight',
  'Soft Diffused Studio Light',
  'Neon Rim Lighting',
  'Volumetric Morning Fog',
  'Moody Chiaroscuro Shadows',
  'Crisp Overcast Daylight',
];

export const AiImagePromptGeneratorTool: React.FC = () => {
  const [subject, setSubject] = useState<string>('A vintage street coffee cart in Tokyo during light rain');
  const [style, setStyle] = useState<string>(STYLES[0]);
  const [mood, setMood] = useState<string>(MOODS[3]);
  const [lighting, setLighting] = useState<string>(LIGHTINGS[0]);
  const [ratio, setRatio] = useState<string>('16:9');
  const [copiedId, setCopiedId] = useState<string>('');

  const prompts = useMemo(() => {
    const s = subject.trim() || 'A handcrafted ceramic tea set on an oak table';
    return [
      {
        id: 'p1',
        label: '1. Hero Mastershot (Balanced Composition)',
        text: `${s}, crafted in ${style.toLowerCase()} style, ${mood.toLowerCase()} atmosphere, illuminated by ${lighting.toLowerCase()}, rule-of-thirds composition, ultra-crisp textures, rich color grading, 35mm lens, high detail --ar ${ratio}`,
      },
      {
        id: 'p2',
        label: '2. Close-Up Macro Detail',
        text: `Intimate close-up focus on ${s}, fine surface grain and reflections, ${style.toLowerCase()} aesthetic, ${mood.toLowerCase()} mood, ${lighting.toLowerCase()}, shallow depth of field with creamy bokeh, 85mm f/1.8 lens --ar ${ratio}`,
      },
      {
        id: 'p3',
        label: '3. Wide Environmental Storytelling',
        text: `Expansive wide-angle scene showcasing ${s} set within a rich atmospheric environment, ${style.toLowerCase()}, ${mood.toLowerCase()} storytelling tone, ${lighting.toLowerCase()}, deep foreground-to-background layering, 24mm cinematic framing --ar ${ratio}`,
      },
      {
        id: 'p4',
        label: '4. High-Contrast Concept Art',
        text: `Key-frame concept illustration of ${s}, ${style.toLowerCase()} brushwork and dynamic silhouette, ${mood.toLowerCase()} emotional tension, ${lighting.toLowerCase()}, dramatic rim highlights, museum-grade color harmony --ar ${ratio}`,
      },
      {
        id: 'p5',
        label: '5. Clean Commercial Showcase',
        text: `Clean commercial hero visual of ${s}, uncluttered focal point, ${style.toLowerCase()} finish, ${mood.toLowerCase()} brand feeling, ${lighting.toLowerCase()}, calibrated contrast, crisp sharp focus edge-to-edge --ar ${ratio}`,
      },
    ];
  }, [subject, style, mood, lighting, ratio]);

  const handleCopy = async (id: string, text: string) => {
    if (await copyTextToClipboard(text)) setCopiedId(id);
  };

  const handleDownload = () => {
    const content = prompts.map((p) => `${p.label}\n${p.text}`).join('\n\n');
    downloadTextFile('ai-image-prompts.txt', content);
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm space-y-5">
        <div>
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <ImageIcon className="w-5 h-5 text-indigo-600" />
            AI Image Prompt Generator (5 Detailed Variants)
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Combine your subject, visual style, mood, lighting, and aspect ratio into 5 ready-to-paste image prompts.
          </p>
        </div>

        <div className="space-y-3">
          <div>
            <label htmlFor="aip-subj" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              Main Subject
            </label>
            <input
              id="aip-subj"
              type="text"
              value={subject}
              onChange={(e) => {
                setSubject(e.target.value);
                setCopiedId('');
              }}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
              placeholder="Describe your scene or subject..."
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div>
              <label htmlFor="aip-style" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
                Art Style
              </label>
              <select
                id="aip-style"
                value={style}
                onChange={(e) => {
                  setStyle(e.target.value);
                  setCopiedId('');
                }}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
              >
                {STYLES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="aip-mood" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
                Mood
              </label>
              <select
                id="aip-mood"
                value={mood}
                onChange={(e) => {
                  setMood(e.target.value);
                  setCopiedId('');
                }}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
              >
                {MOODS.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="aip-light" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
                Lighting
              </label>
              <select
                id="aip-light"
                value={lighting}
                onChange={(e) => {
                  setLighting(e.target.value);
                  setCopiedId('');
                }}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
              >
                {LIGHTINGS.map((l) => (
                  <option key={l} value={l}>
                    {l}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="aip-ratio" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
                Aspect Ratio
              </label>
              <select
                id="aip-ratio"
                value={ratio}
                onChange={(e) => {
                  setRatio(e.target.value);
                  setCopiedId('');
                }}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
              >
                {['16:9', '9:16', '1:1', '4:5', '3:2'].map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        <div className="space-y-3" data-testid="aip-prompts">
          {prompts.map((p) => (
            <div key={p.id} className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold uppercase text-indigo-700">{p.label}</span>
                <button
                  type="button"
                  onClick={() => handleCopy(p.id, p.text)}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-indigo-700"
                >
                  {copiedId === p.id ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  {copiedId === p.id ? 'Copied' : 'Copy'}
                </button>
              </div>
              <p className="text-sm font-mono text-slate-800 leading-relaxed">{p.text}</p>
            </div>
          ))}
        </div>

        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={() => handleCopy('all', prompts.map((p) => p.text).join('\n\n'))}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
          >
            {copiedId === 'all' ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            {copiedId === 'all' ? 'Copied All 5 Prompts' : 'Copy All 5 Prompts'}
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
