import React, { useRef, useState } from 'react';
import { Image as ImageIcon, Sparkles, Upload } from 'lucide-react';
import {
  createSampleDemoImage,
  loadImageFromFile,
  LoadedImageInfo,
} from '../../engines/imageBatch11Engine';

interface ImageDropzoneBarProps {
  loaded: LoadedImageInfo | null;
  onImageLoaded: (info: LoadedImageInfo) => void;
  onError: (msg: string | null) => void;
  extraMeta?: string;
}

export const ImageDropzoneBar: React.FC<ImageDropzoneBarProps> = ({
  loaded,
  onImageLoaded,
  onError,
  extraMeta,
}) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);

  const handleFile = async (file: File | undefined) => {
    if (!file) return;
    onError(null);
    try {
      const info = await loadImageFromFile(file);
      onImageLoaded(info);
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Failed to load image.');
    }
  };

  const handleLoadSample = async () => {
    onError(null);
    try {
      const info = await createSampleDemoImage();
      onImageLoaded(info);
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Failed to generate sample image.');
    }
  };

  if (loaded) {
    return (
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#0A1633]/10">
        <div className="flex items-center gap-3 text-xs sm:text-sm text-[#0A1633]">
          <ImageIcon className="w-4 h-4 text-[#7C3AED] shrink-0" />
          <span className="font-bold truncate max-w-[220px]">{loaded.name}</span>
          <span className="text-[#0A1633]/40">·</span>
          <span className="font-mono tabular-nums text-[#0A1633]/75">
            {loaded.width} × {loaded.height}px
          </span>
          {extraMeta && (
            <>
              <span className="text-[#0A1633]/40">·</span>
              <span className="font-mono tabular-nums font-semibold text-[#7C3AED]">{extraMeta}</span>
            </>
          )}
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#0A1633]/15 bg-[#FAF8F3] hover:bg-[#C9A227]/15 text-xs font-bold text-[#0A1633] cursor-pointer whitespace-nowrap"
          >
            <Upload className="w-3.5 h-3.5" />
            <span>Change Image</span>
          </button>
          <input
            ref={inputRef}
            data-testid="image-file-input"
            type="file"
            accept="image/png,image/jpeg,image/webp,image/gif,image/bmp"
            className="hidden"
            onChange={(e) => handleFile(e.target.files?.[0])}
          />
        </div>
      </div>
    );
  }

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        setDragging(true);
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={(e) => {
        e.preventDefault();
        setDragging(false);
        handleFile(e.dataTransfer.files?.[0]);
      }}
      className={`rounded-xl border-2 border-dashed p-8 sm:p-10 text-center space-y-4 transition-colors ${
        dragging
          ? 'border-[#7C3AED] bg-[#7C3AED]/5'
          : 'border-[#0A1633]/20 bg-[#FAF8F3]'
      }`}
    >
      <div className="mx-auto w-12 h-12 rounded-xl bg-[#0A1633] text-[#E5C158] flex items-center justify-center">
        <Upload className="w-6 h-6" />
      </div>
      <div className="space-y-1">
        <p className="text-sm sm:text-base font-bold text-[#0A1633]">
          Drop your photo here or click to browse
        </p>
        <p className="text-xs text-[#0A1633]/65">
          Supports PNG, JPG, and WebP — processed locally in your browser at full resolution
        </p>
      </div>
      <div className="flex flex-wrap items-center justify-center gap-2.5">
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0A1633] hover:bg-[#142554] text-white text-xs sm:text-sm font-bold cursor-pointer whitespace-nowrap"
        >
          <Upload className="w-4 h-4 text-[#E5C158]" />
          <span>Upload Image</span>
        </button>
        <button
          type="button"
          data-testid="load-sample-btn"
          onClick={handleLoadSample}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-[#0A1633]/20 bg-white hover:bg-[#C9A227]/15 text-[#0A1633] text-xs sm:text-sm font-bold cursor-pointer whitespace-nowrap"
        >
          <Sparkles className="w-4 h-4 text-[#7C3AED]" />
          <span>Try Sample Photo</span>
        </button>
      </div>
      <input
        ref={inputRef}
        data-testid="image-file-input"
        type="file"
        accept="image/png,image/jpeg,image/webp,image/gif,image/bmp"
        className="hidden"
        onChange={(e) => handleFile(e.target.files?.[0])}
      />
    </div>
  );
};
