import React, { useState } from 'react';
import { AlertCircle, Check, Copy, Download, Loader2, RefreshCw, Sparkles } from 'lucide-react';

type ImageStyle = 'Realistic' | 'Cartoon' | 'Anime' | '3D' | 'Painting';
type ImageSizeOption = 'square' | 'portrait' | 'landscape';

const STYLE_MODIFIERS: Record<ImageStyle, string> = {
  Realistic: 'photorealistic, ultra detailed photography, natural studio lighting, sharp focus, 8k',
  Cartoon: 'vibrant cartoon illustration, clean bold outlines, expressive stylized colors, Pixar inspired',
  Anime: 'high quality anime artwork, clean cel shading, vivid cinematic sky lighting, studio anime style',
  '3D': '3D Octane render, volumetric soft lighting, smooth clay and glass materials, crisp 3D art',
  Painting: 'fine art oil painting on canvas, rich textured brushstrokes, dramatic gallery lighting',
};

const SIZE_DIMS: Record<ImageSizeOption, { label: string; width: number; height: number }> = {
  square: { label: 'Square (1024×1024)', width: 1024, height: 1024 },
  portrait: { label: 'Portrait (768×1024)', width: 768, height: 1024 },
  landscape: { label: 'Landscape (1280×720)', width: 1280, height: 720 },
};

export const AiImageGeneratorTool: React.FC = () => {
  const [prompt, setPrompt] = useState('A cute astronaut cat floating in space with golden stars');
  const [style, setStyle] = useState<ImageStyle>('Realistic');
  const [size, setSize] = useState<ImageSizeOption>('square');

  const [isGenerating, setIsGenerating] = useState(false);
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [generatedBlob, setGeneratedBlob] = useState<Blob | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [copiedPrompt, setCopiedPrompt] = useState(false);

  const generateImage = async () => {
    const trimmed = prompt.trim();
    if (!trimmed) {
      setError('Please enter a text prompt first.');
      return;
    }

    setError(null);
    setIsGenerating(true);
    const dims = SIZE_DIMS[size];
    const seed = Math.floor(Math.random() * 1_000_000);
    const fullPrompt = `${trimmed}, ${STYLE_MODIFIERS[style]}`;
    const apiUrl = `https://image.pollinations.ai/prompt/${encodeURIComponent(fullPrompt)}?width=${dims.width}&height=${dims.height}&seed=${seed}&nologo=true`;

    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 45000);
    try {
      const response = await fetch(apiUrl, { signal: controller.signal });
      if (!response.ok) {
        throw new Error(`Image service returned HTTP ${response.status}`);
      }
      const rawBlob = await response.blob();
      if (!rawBlob.type.startsWith('image/')) {
        throw new Error('Unexpected response format from Pollinations AI');
      }

      // Convert cleanly into a verified JPG blob via canvas when supported
      const tempObjUrl = URL.createObjectURL(rawBlob);
      try {
        const img = await new Promise<HTMLImageElement>((resolve, reject) => {
          const el = new Image();
          el.onload = () => resolve(el);
          el.onerror = () => reject(new Error('Failed to decode generated image'));
          el.src = tempObjUrl;
        });

        const canvas = document.createElement('canvas');
        canvas.width = img.naturalWidth || dims.width;
        canvas.height = img.naturalHeight || dims.height;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.fillStyle = '#FFFFFF';
          ctx.fillRect(0, 0, canvas.width, canvas.height);
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          const jpgBlob = await new Promise<Blob | null>((res) =>
            canvas.toBlob((b) => res(b), 'image/jpeg', 0.94),
          );
          if (jpgBlob) {
            if (imageUrl) URL.revokeObjectURL(imageUrl);
            const finalUrl = URL.createObjectURL(jpgBlob);
            setGeneratedBlob(jpgBlob);
            setImageUrl(finalUrl);
            return;
          }
        }
        if (imageUrl) URL.revokeObjectURL(imageUrl);
        setGeneratedBlob(rawBlob);
        setImageUrl(URL.createObjectURL(rawBlob));
      } finally {
        URL.revokeObjectURL(tempObjUrl);
      }
    } catch {
      setError('Try again — Pollinations AI could not reach or finish this image request right now.');
    } finally {
      window.clearTimeout(timer);
      setIsGenerating(false);
    }
  };

  const handleDownloadJpg = () => {
    if (!generatedBlob) return;
    const url = URL.createObjectURL(generatedBlob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ai-image-${style.toLowerCase()}-${size}.jpg`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const handleCopyPrompt = async () => {
    const fullText = `${prompt.trim()}, ${STYLE_MODIFIERS[style]}`;
    await navigator.clipboard.writeText(fullText);
    setCopiedPrompt(true);
    setTimeout(() => setCopiedPrompt(false), 1600);
  };

  return (
    <div className="bg-white rounded-2xl border border-[#0A1633]/12 shadow-sm p-5 sm:p-8 space-y-6">
      <div className="space-y-4">
        <label className="block text-sm">
          <span className="font-semibold text-[#0A1633]">Describe Your Image Prompt</span>
          <textarea
            rows={3}
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="e.g. A cute cat in space, cinematic neon colors..."
            className="mt-1.5 w-full p-3.5 rounded-xl border border-[#0A1633]/20 bg-[#FAF8F3]/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#7C3AED] text-sm text-[#0A1633]"
          />
        </label>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-[#FAF8F3] p-4 rounded-xl border border-[#0A1633]/10">
          <div>
            <span className="block text-xs font-bold uppercase tracking-wider text-[#0A1633]/70 mb-2">
              Art Style
            </span>
            <div className="flex flex-wrap gap-1.5">
              {(['Realistic', 'Cartoon', 'Anime', '3D', 'Painting'] as const).map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setStyle(s)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer transition-colors ${
                    style === s
                      ? 'bg-[#7C3AED] text-white border-[#7C3AED]'
                      : 'bg-white text-[#0A1633] border-[#0A1633]/15'
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          <label className="block text-sm">
            <span className="block text-xs font-bold uppercase tracking-wider text-[#0A1633]/70 mb-2">
              Image Size
            </span>
            <select
              value={size}
              onChange={(e) => setSize(e.target.value as ImageSizeOption)}
              className="w-full h-10 px-3 rounded-lg border border-[#0A1633]/20 bg-white text-sm"
            >
              {(Object.keys(SIZE_DIMS) as ImageSizeOption[]).map((key) => (
                <option key={key} value={key}>
                  {SIZE_DIMS[key].label}
                </option>
              ))}
            </select>
          </label>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          disabled={isGenerating}
          onClick={generateImage}
          className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#0A1633] hover:bg-[#13254D] text-white font-semibold text-sm cursor-pointer disabled:opacity-60"
        >
          {isGenerating ? (
            <Loader2 className="w-4 h-4 animate-spin text-[#E5C158]" />
          ) : (
            <Sparkles className="w-4 h-4 text-[#E5C158]" />
          )}
          <span>{isGenerating ? 'Generating AI Image...' : 'Generate Image'}</span>
        </button>

        <button
          type="button"
          onClick={handleCopyPrompt}
          className="inline-flex items-center gap-1.5 px-4 py-3 rounded-xl border border-[#0A1633]/20 text-xs sm:text-sm font-semibold text-[#0A1633] cursor-pointer"
        >
          {copiedPrompt ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
          <span>{copiedPrompt ? 'Prompt Copied' : 'Copy Prompt'}</span>
        </button>
      </div>

      {error && (
        <div className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-xl bg-red-50 border border-red-200 text-sm text-red-800">
          <div className="flex items-start gap-2">
            <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
            <span>{error}</span>
          </div>
          <button
            type="button"
            onClick={generateImage}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-red-600 text-white text-xs font-semibold cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Retry</span>
          </button>
        </div>
      )}

      {imageUrl && (
        <div className="pt-5 border-t border-[#0A1633]/10 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-[#7C3AED]/10 text-[#6D28D9] text-xs font-bold">
              <Sparkles className="w-3.5 h-3.5" /> AI Generated - Free ({SIZE_DIMS[size].label})
            </span>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                disabled={isGenerating}
                onClick={generateImage}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-[#0A1633]/20 text-xs font-semibold text-[#0A1633] cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Generate Again</span>
              </button>
              <button
                type="button"
                onClick={handleDownloadJpg}
                className="inline-flex items-center gap-2 px-5 py-2 rounded-xl bg-[#C9A227] hover:bg-[#B28E1D] text-[#0A1633] text-xs sm:text-sm font-bold cursor-pointer"
              >
                <Download className="w-4 h-4" />
                <span>Download JPG</span>
              </button>
            </div>
          </div>

          <div className="rounded-xl bg-[#FAF8F3] border border-[#0A1633]/12 p-4 flex justify-center">
            <img
              src={imageUrl}
              alt={prompt}
              className="max-h-[480px] rounded-xl object-contain shadow-sm"
            />
          </div>
        </div>
      )}
    </div>
  );
};
