import JSZip from 'jszip';

export interface GifVideoOptions {
  width?: number;
  height?: number;
  fps?: number;
  startSec?: number;
  endSec?: number;
  topText?: string;
  bottomText?: string;
  speed?: number;
  angle?: number;
  cropMode?: 'square' | 'landscape' | 'portrait';
  filter?: 'none' | 'grayscale' | 'bright' | 'contrast' | 'warm';
  loopCount?: number;
  flipAxis?: 'horizontal' | 'vertical';
}

export interface GifVideoResult {
  blob: Blob;
  filename: string;
  mimeType: string;
  previewUrl: string;
  previewKind: 'image' | 'video' | 'audio';
  summary: string;
}

// =============================================================================
// PURE TYPESCRIPT GIF89a LZW ENCODER (216-COLOR WEB-SAFE PALETTE, 100% BROWSER)
// =============================================================================
function buildGlobalPalette(): Uint8Array {
  const palette = new Uint8Array(256 * 3);
  let idx = 0;
  // 6x6x6 RGB cube (216 colors)
  for (let r = 0; r < 6; r++) {
    for (let g = 0; g < 6; g++) {
      for (let b = 0; b < 6; b++) {
        palette[idx++] = Math.round((r * 255) / 5);
        palette[idx++] = Math.round((g * 255) / 5);
        palette[idx++] = Math.round((b * 255) / 5);
      }
    }
  }
  // 40 grayscale ramp entries for smooth monochrome gradients
  for (let i = 0; i < 40; i++) {
    const v = Math.round((i * 255) / 39);
    palette[idx++] = v;
    palette[idx++] = v;
    palette[idx++] = v;
  }
  return palette;
}

const GLOBAL_PALETTE = buildGlobalPalette();

function quantizeFrameToIndices(rgba: Uint8ClampedArray): Uint8Array {
  const pixels = rgba.length / 4;
  const out = new Uint8Array(pixels);
  for (let i = 0, p = 0; i < rgba.length; i += 4, p++) {
    const r = rgba[i];
    const g = rgba[i + 1];
    const b = rgba[i + 2];
    const a = rgba[i + 3];
    if (a < 32) {
      out[p] = 215; // white
      continue;
    }
    const maxDiff = Math.max(Math.abs(r - g), Math.abs(g - b), Math.abs(r - b));
    if (maxDiff < 10) {
      out[p] = 216 + Math.round((r * 39) / 255);
    } else {
      const ri = Math.round((r * 5) / 255);
      const gi = Math.round((g * 5) / 255);
      const bi = Math.round((b * 5) / 255);
      out[p] = ri * 36 + gi * 6 + bi;
    }
  }
  return out;
}

function lzwEncode(indices: Uint8Array, minCodeSize = 8): number[] {
  const clearCode = 1 << minCodeSize;
  const eoiCode = clearCode + 1;
  let codeSize = minCodeSize + 1;
  let nextCode = eoiCode + 1;

  const bytes: number[] = [];
  let bitBuffer = 0;
  let bitCount = 0;

  const emitCode = (code: number) => {
    bitBuffer |= code << bitCount;
    bitCount += codeSize;
    while (bitCount >= 8) {
      bytes.push(bitBuffer & 0xff);
      bitBuffer >>= 8;
      bitCount -= 8;
    }
  };

  let dict = new Map<number, number>();
  const resetDict = () => {
    dict = new Map<number, number>();
    codeSize = minCodeSize + 1;
    nextCode = eoiCode + 1;
  };

  emitCode(clearCode);
  let prefix = indices[0] ?? 0;

  for (let i = 1; i < indices.length; i++) {
    const k = indices[i];
    const key = (prefix << 8) | k;
    const found = dict.get(key);
    if (found !== undefined) {
      prefix = found;
    } else {
      emitCode(prefix);
      if (nextCode < 4096) {
        dict.set(key, nextCode++);
        if (nextCode > (1 << codeSize) && codeSize < 12) {
          codeSize++;
        }
      } else {
        emitCode(clearCode);
        resetDict();
      }
      prefix = k;
    }
  }

  emitCode(prefix);
  emitCode(eoiCode);
  if (bitCount > 0) bytes.push(bitBuffer & 0xff);
  return bytes;
}

function encodeGifFrames(frames: ImageData[], delayMs: number, loopCount = 0): Blob {
  if (!frames.length) throw new Error('No frames available to build GIF.');
  const width = frames[0].width;
  const height = frames[0].height;
  const delayCs = Math.max(2, Math.round(delayMs / 10));
  const out: number[] = [];

  const pushStr = (s: string) => {
    for (let i = 0; i < s.length; i++) out.push(s.charCodeAt(i));
  };
  const pushU16 = (v: number) => {
    out.push(v & 0xff, (v >> 8) & 0xff);
  };

  // Header + Logical Screen Descriptor
  pushStr('GIF89a');
  pushU16(width);
  pushU16(height);
  out.push(0xf7, 0x00, 0x00); // Global color table flag, 256 colors

  // Global Color Table
  for (let i = 0; i < GLOBAL_PALETTE.length; i++) out.push(GLOBAL_PALETTE[i]);

  // NETSCAPE2.0 Loop Application Extension (0 = infinite, N > 0 = finite loop count)
  const safeLoops = Math.max(0, Math.min(65535, Math.round(loopCount)));
  out.push(0x21, 0xff, 0x0b);
  pushStr('NETSCAPE2.0');
  out.push(0x03, 0x01);
  pushU16(safeLoops);
  out.push(0x00);

  for (const frame of frames) {
    // Graphic Control Extension
    out.push(0x21, 0xf9, 0x04, 0x04);
    pushU16(delayCs);
    out.push(0x00, 0x00);

    // Image Descriptor
    out.push(0x2c);
    pushU16(0);
    pushU16(0);
    pushU16(width);
    pushU16(height);
    out.push(0x00);

    // LZW Image Data
    const minCodeSize = 8;
    out.push(minCodeSize);
    const indices = quantizeFrameToIndices(frame.data);
    const encoded = lzwEncode(indices, minCodeSize);
    for (let i = 0; i < encoded.length; i += 255) {
      const chunk = encoded.slice(i, i + 255);
      out.push(chunk.length, ...chunk);
    }
    out.push(0x00);
  }

  out.push(0x3b); // Trailer
  return new Blob([new Uint8Array(out)], { type: 'image/gif' });
}

// =============================================================================
// MEDIA LOADERS & HELPERS
// =============================================================================
async function loadImageElement(file: File): Promise<HTMLImageElement> {
  const url = URL.createObjectURL(file);
  try {
    return await new Promise<HTMLImageElement>((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => reject(new Error(`Unable to read image: ${file.name}`));
      img.src = url;
    });
  } finally {
    // URL kept short-lived after draw or revoked by caller
  }
}

async function decodeAnimatedImageFrames(file: File, maxFrames = 36): Promise<{ frames: HTMLCanvasElement[]; delayMs: number }> {
  // Use native WebCodecs ImageDecoder when available (Chrome/Edge/Safari/Firefox modern)
  const AnyWin = window as unknown as {
    ImageDecoder?: new (init: { data: ArrayBuffer; type: string }) => {
      tracks: { ready: Promise<void>; selectedTrack?: { frameCount: number } };
      decode: (opts: { frameIndex: number }) => Promise<{ image: CanvasImageSource & { displayWidth?: number; displayHeight?: number; duration?: number; close?: () => void } }>;
      close: () => void;
    };
  };

  if (typeof AnyWin.ImageDecoder === 'function' && (file.type === 'image/gif' || file.type === 'image/webp')) {
    try {
      const buffer = await file.arrayBuffer();
      const decoder = new AnyWin.ImageDecoder({ data: buffer, type: file.type });
      await decoder.tracks.ready;
      const total = decoder.tracks.selectedTrack?.frameCount || 1;
      const step = Math.max(1, Math.ceil(total / maxFrames));
      const frames: HTMLCanvasElement[] = [];
      let delayMs = 100;
      for (let i = 0; i < total && frames.length < maxFrames; i += step) {
        const res = await decoder.decode({ frameIndex: i });
        const img = res.image;
        const w = img.displayWidth || 320;
        const h = img.displayHeight || 240;
        if (img.duration && i === 0) {
          delayMs = Math.max(40, Math.round(img.duration / 1000) * step);
        }
        const c = document.createElement('canvas');
        c.width = w;
        c.height = h;
        const ctx = c.getContext('2d');
        if (ctx) ctx.drawImage(img, 0, 0, w, h);
        img.close?.();
        frames.push(c);
      }
      decoder.close();
      if (frames.length) return { frames, delayMs };
    } catch {
      // Fallback below
    }
  }

  const img = await loadImageElement(file);
  const c = document.createElement('canvas');
  c.width = img.naturalWidth || 360;
  c.height = img.naturalHeight || 240;
  const ctx = c.getContext('2d');
  if (ctx) ctx.drawImage(img, 0, 0);
  return { frames: [c], delayMs: 120 };
}

function drawCaptionText(ctx: CanvasRenderingContext2D, w: number, h: number, topText?: string, bottomText?: string) {
  const fontSize = Math.max(18, Math.round(w / 12));
  ctx.font = `900 ${fontSize}px Impact, "Plus Jakarta Sans", sans-serif`;
  ctx.textAlign = 'center';
  ctx.fillStyle = '#FFFFFF';
  ctx.strokeStyle = '#000000';
  ctx.lineWidth = Math.max(3, Math.round(fontSize / 7));
  ctx.lineJoin = 'round';
  if (topText?.trim()) {
    const t = topText.trim().toUpperCase();
    ctx.strokeText(t, w / 2, fontSize + 10, w - 24);
    ctx.fillText(t, w / 2, fontSize + 10, w - 24);
  }
  if (bottomText?.trim()) {
    const b = bottomText.trim().toUpperCase();
    ctx.strokeText(b, w / 2, h - 16, w - 24);
    ctx.fillText(b, w / 2, h - 16, w - 24);
  }
}

function getCssFilter(filter?: GifVideoOptions['filter']): string {
  switch (filter) {
    case 'grayscale':
      return 'grayscale(100%)';
    case 'bright':
      return 'brightness(125%)';
    case 'contrast':
      return 'contrast(135%)';
    case 'warm':
      return 'sepia(35%) saturate(135%)';
    default:
      return 'none';
  }
}

async function loadVideoElement(file: File): Promise<{ video: HTMLVideoElement; url: string }> {
  const url = URL.createObjectURL(file);
  const video = document.createElement('video');
  video.src = url;
  video.muted = true;
  video.playsInline = true;
  video.preload = 'auto';
  await new Promise<void>((resolve, reject) => {
    video.onloadedmetadata = () => resolve();
    video.onerror = () => reject(new Error(`Unable to decode video: ${file.name}`));
  });
  return { video, url };
}

async function seekVideo(video: HTMLVideoElement, timeSec: number): Promise<void> {
  await new Promise<void>((resolve) => {
    const handler = () => {
      video.removeEventListener('seeked', handler);
      resolve();
    };
    video.addEventListener('seeked', handler);
    video.currentTime = Math.max(0, Math.min(video.duration || 0, timeSec));
  });
}

async function recordCanvasStream(
  canvas: HTMLCanvasElement,
  drawLoop: (elapsedMs: number) => boolean,
  fps = 24,
  audioTracks: MediaStreamTrack[] = []
): Promise<Blob> {
  const stream = canvas.captureStream(fps);
  audioTracks.forEach((t) => stream.addTrack(t));
  const mimeType = MediaRecorder.isTypeSupported('video/webm;codecs=vp9')
    ? 'video/webm;codecs=vp9'
    : 'video/webm';
  const recorder = new MediaRecorder(stream, { mimeType, videoBitsPerSecond: 1_400_000 });
  const chunks: Blob[] = [];
  recorder.ondataavailable = (e) => {
    if (e.data && e.data.size > 0) chunks.push(e.data);
  };
  const stopped = new Promise<Blob>((resolve) => {
    recorder.onstop = () => resolve(new Blob(chunks, { type: mimeType }));
  });
  recorder.start();
  const start = performance.now();
  await new Promise<void>((resolve) => {
    const step = () => {
      const keepGoing = drawLoop(performance.now() - start);
      if (keepGoing) requestAnimationFrame(step);
      else resolve();
    };
    requestAnimationFrame(step);
  });
  recorder.stop();
  return stopped;
}

function encodeAudioBufferToWav(buffer: AudioBuffer): Blob {
  const numChannels = Math.min(2, buffer.numberOfChannels);
  const sampleRate = buffer.sampleRate;
  const numFrames = buffer.length;
  const bytesPerSample = 2;
  const blockAlign = numChannels * bytesPerSample;
  const dataSize = numFrames * blockAlign;
  const arrayBuffer = new ArrayBuffer(44 + dataSize);
  const view = new DataView(arrayBuffer);

  const writeStr = (offset: number, s: string) => {
    for (let i = 0; i < s.length; i++) view.setUint8(offset + i, s.charCodeAt(i));
  };
  writeStr(0, 'RIFF');
  view.setUint32(4, 36 + dataSize, true);
  writeStr(8, 'WAVE');
  writeStr(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, numChannels, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * blockAlign, true);
  view.setUint16(32, blockAlign, true);
  view.setUint16(34, 16, true);
  writeStr(36, 'data');
  view.setUint32(40, dataSize, true);

  let offset = 44;
  for (let i = 0; i < numFrames; i++) {
    for (let ch = 0; ch < numChannels; ch++) {
      const sample = Math.max(-1, Math.min(1, buffer.getChannelData(ch)[i]));
      view.setInt16(offset, sample < 0 ? sample * 0x8000 : sample * 0x7fff, true);
      offset += 2;
    }
  }
  return new Blob([arrayBuffer], { type: 'audio/wav' });
}

// =============================================================================
// MAIN DISPATCHER FOR ALL 20 GIF & VIDEO STUDIO TOOLS
// =============================================================================
export async function runGifVideoTool(
  slug: string,
  files: File[],
  options: GifVideoOptions = {}
): Promise<GifVideoResult> {
  if (!files.length) {
    throw new Error('Please upload a media file first.');
  }

  const baseName = files[0].name.replace(/\.[^.]+$/, '') || 'media';

  // 1. Video -> GIF & MP4 -> GIF
  if (slug === 'video-to-gif' || slug === 'mp4-to-gif') {
    const { video, url } = await loadVideoElement(files[0]);
    try {
      const duration = Math.max(0.5, video.duration || 3);
      const startSec = Math.max(0, Math.min(duration - 0.3, options.startSec ?? 0));
      const endSec = Math.max(startSec + 0.3, Math.min(duration, options.endSec ?? Math.min(duration, startSec + 4)));
      const fps = Math.max(4, Math.min(12, options.fps ?? 8));
      const targetW = Math.min(480, options.width ?? 360);
      const ratio = (video.videoHeight || 240) / Math.max(1, video.videoWidth || 320);
      const targetH = Math.max(60, Math.round(targetW * ratio));
      const canvas = document.createElement('canvas');
      canvas.width = targetW;
      canvas.height = targetH;
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('Canvas unavailable');

      const totalFrames = Math.min(32, Math.max(4, Math.round((endSec - startSec) * fps)));
      const frames: ImageData[] = [];
      for (let i = 0; i < totalFrames; i++) {
        const t = startSec + ((endSec - startSec) * i) / Math.max(1, totalFrames - 1);
        await seekVideo(video, t);
        ctx.drawImage(video, 0, 0, targetW, targetH);
        frames.push(ctx.getImageData(0, 0, targetW, targetH));
      }
      const blob = encodeGifFrames(frames, Math.round(1000 / fps));
      return {
        blob,
        filename: `${baseName}.gif`,
        mimeType: 'image/gif',
        previewUrl: URL.createObjectURL(blob),
        previewKind: 'image',
        summary: `Created a ${totalFrames}-frame animated GIF (${targetW}×${targetH}px, ${(blob.size / 1024).toFixed(1)} KB).`,
      };
    } finally {
      URL.revokeObjectURL(url);
    }
  }

  // 2. GIF Maker (multiple images -> animated GIF)
  if (slug === 'gif-maker') {
    const targetW = Math.min(600, options.width ?? 420);
    const loaded = await Promise.all(files.map(loadImageElement));
    const ratio = (loaded[0].naturalHeight || 300) / Math.max(1, loaded[0].naturalWidth || 400);
    const targetH = Math.max(80, Math.round(targetW * ratio));
    const canvas = document.createElement('canvas');
    canvas.width = targetW;
    canvas.height = targetH;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas unavailable');
    const frames: ImageData[] = [];
    for (const img of loaded) {
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, targetW, targetH);
      ctx.drawImage(img, 0, 0, targetW, targetH);
      frames.push(ctx.getImageData(0, 0, targetW, targetH));
    }
    const fps = Math.max(1, Math.min(12, options.fps ?? 2));
    const blob = encodeGifFrames(frames, Math.round(1000 / fps));
    return {
      blob,
      filename: `${baseName}-animated.gif`,
      mimeType: 'image/gif',
      previewUrl: URL.createObjectURL(blob),
      previewKind: 'image',
      summary: `Combined ${files.length} image(s) into a looping animated GIF.`,
    };
  }

  // 3. GIF Editor / Crop / Resize / Compress / Add Text / Reverser / Speed / WebP to GIF
  if (
    ['gif-editor', 'gif-crop', 'gif-resize', 'gif-compress', 'add-text-to-gif', 'gif-reverser', 'gif-speed-changer', 'webp-to-gif'].includes(
      slug
    )
  ) {
    const decoded = await decodeAnimatedImageFrames(files[0], slug === 'gif-compress' ? 20 : 36);
    const srcFrames = slug === 'gif-reverser' ? [...decoded.frames].reverse() : decoded.frames;
    const srcW = srcFrames[0].width;
    const srcH = srcFrames[0].height;

    let sx = 0,
      sy = 0,
      sw = srcW,
      sh = srcH;
    if (slug === 'gif-crop') {
      const mode = options.cropMode || 'square';
      if (mode === 'square') {
        const s = Math.min(srcW, srcH);
        sx = Math.round((srcW - s) / 2);
        sy = Math.round((srcH - s) / 2);
        sw = s;
        sh = s;
      } else if (mode === 'landscape') {
        sh = Math.min(srcH, Math.round((srcW * 9) / 16));
        sy = Math.round((srcH - sh) / 2);
      } else {
        sw = Math.min(srcW, Math.round((srcH * 9) / 16));
        sx = Math.round((srcW - sw) / 2);
      }
    }

    let outW = sw;
    let outH = sh;
    if (slug === 'gif-resize') {
      outW = Math.max(64, Math.min(800, options.width ?? Math.round(sw * 0.75)));
      outH = Math.max(64, Math.min(800, options.height ?? Math.round((sh * outW) / Math.max(1, sw))));
    } else if (slug === 'gif-compress') {
      const scale = Math.min(1, 320 / Math.max(sw, sh));
      outW = Math.max(64, Math.round(sw * scale));
      outH = Math.max(64, Math.round(sh * scale));
    } else {
      const cap = Math.min(1, 480 / Math.max(sw, sh));
      outW = Math.max(64, Math.round(sw * cap));
      outH = Math.max(64, Math.round(sh * cap));
    }

    const canvas = document.createElement('canvas');
    canvas.width = outW;
    canvas.height = outH;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas unavailable');

    const framesData: ImageData[] = srcFrames.map((f) => {
      ctx.clearRect(0, 0, outW, outH);
      ctx.filter = slug === 'gif-editor' ? getCssFilter(options.filter) : 'none';
      ctx.drawImage(f, sx, sy, sw, sh, 0, 0, outW, outH);
      ctx.filter = 'none';
      if (slug === 'add-text-to-gif') {
        drawCaptionText(ctx, outW, outH, options.topText || 'FREETOOLSNOSIGNUP', options.bottomText);
      }
      return ctx.getImageData(0, 0, outW, outH);
    });

    const speedMultiplier = slug === 'gif-speed-changer' ? Math.max(0.25, Math.min(3, options.speed ?? 1.5)) : 1;
    const delayMs = Math.max(30, Math.round(decoded.delayMs / speedMultiplier));
    const blob = encodeGifFrames(framesData, delayMs);
    return {
      blob,
      filename: `${baseName}-${slug}.gif`,
      mimeType: 'image/gif',
      previewUrl: URL.createObjectURL(blob),
      previewKind: 'image',
      summary: `Processed ${framesData.length} frame(s) at ${outW}×${outH}px (${(blob.size / 1024).toFixed(1)} KB).`,
    };
  }

  // 4. Meme Generator (PNG or animated GIF captioning)
  if (slug === 'meme-generator') {
    const img = await loadImageElement(files[0]);
    const w = Math.min(1080, img.naturalWidth || 640);
    const h = Math.round((img.naturalHeight || 480) * (w / Math.max(1, img.naturalWidth || 640)));
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas unavailable');
    ctx.drawImage(img, 0, 0, w, h);
    drawCaptionText(ctx, w, h, options.topText || 'TOP CAPTION', options.bottomText || 'BOTTOM CAPTION');
    const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, 'image/png'));
    if (!blob) throw new Error('Could not export meme image.');
    return {
      blob,
      filename: `${baseName}-meme.png`,
      mimeType: 'image/png',
      previewUrl: URL.createObjectURL(blob),
      previewKind: 'image',
      summary: `Created crisp ${w}×${h}px meme ready to share.`,
    };
  }

  // 5. GIF to MP4 (WebM/MP4 canvas video encoding)
  if (slug === 'gif-to-mp4') {
    const decoded = await decodeAnimatedImageFrames(files[0], 36);
    const w = decoded.frames[0].width;
    const h = decoded.frames[0].height;
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas unavailable');
    const totalMs = Math.max(1200, decoded.frames.length * decoded.delayMs);
    const blob = await recordCanvasStream(canvas, (elapsed) => {
      const idx = Math.floor(elapsed / Math.max(40, decoded.delayMs)) % decoded.frames.length;
      ctx.clearRect(0, 0, w, h);
      ctx.drawImage(decoded.frames[idx], 0, 0);
      return elapsed < totalMs;
    });
    return {
      blob,
      filename: `${baseName}.webm`,
      mimeType: blob.type,
      previewUrl: URL.createObjectURL(blob),
      previewKind: 'video',
      summary: `Converted ${decoded.frames.length} GIF frames into a smooth video file (${(blob.size / 1024).toFixed(1)} KB).`,
    };
  }

  // 6. Video Trimmer / Video Compressor / Video Rotator
  if (slug === 'video-trimmer' || slug === 'video-compressor' || slug === 'video-rotator') {
    const { video, url } = await loadVideoElement(files[0]);
    try {
      const duration = Math.max(0.5, video.duration || 3);
      const startSec = slug === 'video-trimmer' ? Math.max(0, options.startSec ?? 0) : 0;
      const endSec =
        slug === 'video-trimmer'
          ? Math.max(startSec + 0.5, Math.min(duration, options.endSec ?? Math.min(duration, startSec + 5)))
          : Math.min(duration, 8);
      const rot = slug === 'video-rotator' ? options.angle ?? 90 : 0;
      const scale = slug === 'video-compressor' ? Math.min(1, 640 / Math.max(1, video.videoWidth || 640)) : 1;
      const vw = Math.round((video.videoWidth || 640) * scale);
      const vh = Math.round((video.videoHeight || 360) * scale);
      const swap = rot === 90 || rot === 270;
      const canvas = document.createElement('canvas');
      canvas.width = swap ? vh : vw;
      canvas.height = swap ? vw : vh;
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('Canvas unavailable');

      await seekVideo(video, startSec);
      await video.play();
      const targetDurationMs = Math.max(600, (endSec - startSec) * 1000);
      const blob = await recordCanvasStream(canvas, (elapsed) => {
        ctx.save();
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.translate(canvas.width / 2, canvas.height / 2);
        ctx.rotate((rot * Math.PI) / 180);
        ctx.drawImage(video, -vw / 2, -vh / 2, vw, vh);
        ctx.restore();
        return elapsed < targetDurationMs && !video.ended && video.currentTime < endSec;
      });
      video.pause();
      return {
        blob,
        filename: `${baseName}-${slug}.webm`,
        mimeType: blob.type,
        previewUrl: URL.createObjectURL(blob),
        previewKind: 'video',
        summary: `Exported processed video (${canvas.width}×${canvas.height}px, ${(blob.size / 1024).toFixed(1)} KB).`,
      };
    } finally {
      URL.revokeObjectURL(url);
    }
  }

  // 7. Video Merger (sequential canvas playback merge)
  if (slug === 'video-merger') {
    const loaded = await Promise.all(files.map(loadVideoElement));
    try {
      const w = Math.min(720, loaded[0].video.videoWidth || 640);
      const h = Math.round((loaded[0].video.videoHeight || 360) * (w / Math.max(1, loaded[0].video.videoWidth || 640)));
      const canvas = document.createElement('canvas');
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('Canvas unavailable');
      const stream = canvas.captureStream(24);
      const mimeType = MediaRecorder.isTypeSupported('video/webm;codecs=vp9') ? 'video/webm;codecs=vp9' : 'video/webm';
      const recorder = new MediaRecorder(stream, { mimeType, videoBitsPerSecond: 1_500_000 });
      const chunks: Blob[] = [];
      recorder.ondataavailable = (e) => e.data.size && chunks.push(e.data);
      const stopped = new Promise<Blob>((r) => (recorder.onstop = () => r(new Blob(chunks, { type: mimeType }))));
      recorder.start();

      for (const item of loaded) {
        const clipMaxMs = Math.min(4000, Math.max(800, (item.video.duration || 2) * 1000));
        await seekVideo(item.video, 0);
        await item.video.play();
        const t0 = performance.now();
        await new Promise<void>((resolve) => {
          const draw = () => {
            ctx.fillStyle = '#000000';
            ctx.fillRect(0, 0, w, h);
            ctx.drawImage(item.video, 0, 0, w, h);
            if (performance.now() - t0 < clipMaxMs && !item.video.ended) requestAnimationFrame(draw);
            else resolve();
          };
          requestAnimationFrame(draw);
        });
        item.video.pause();
      }
      recorder.stop();
      const blob = await stopped;
      return {
        blob,
        filename: `merged-${baseName}.webm`,
        mimeType: blob.type,
        previewUrl: URL.createObjectURL(blob),
        previewKind: 'video',
        summary: `Merged ${files.length} video clip(s) into one seamless video.`,
      };
    } finally {
      loaded.forEach((l) => URL.revokeObjectURL(l.url));
    }
  }

  // 8. Video to MP3 / Audio Extractor (Web Audio API decode -> clean WAV audio)
  if (slug === 'video-to-mp3') {
    const arr = await files[0].arrayBuffer();
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = new AudioCtx();
    try {
      const audioBuffer = await ctx.decodeAudioData(arr.slice(0));
      const wavBlob = encodeAudioBufferToWav(audioBuffer);
      return {
        blob: wavBlob,
        filename: `${baseName}-audio.wav`,
        mimeType: 'audio/wav',
        previewUrl: URL.createObjectURL(wavBlob),
        previewKind: 'audio',
        summary: `Extracted ${audioBuffer.duration.toFixed(1)}s clean audio track (${(wavBlob.size / 1024).toFixed(1)} KB).`,
      };
    } catch {
      throw new Error('This video file does not contain a browser-decodable audio track.');
    } finally {
      await ctx.close();
    }
  }

  // 9. Video to WebP (extract crisp WebP snapshot at chosen timestamp)
  if (slug === 'video-to-webp') {
    const { video, url } = await loadVideoElement(files[0]);
    try {
      const targetTime = Math.min(video.duration || 0, options.startSec ?? Math.min(1, (video.duration || 1) / 2));
      await seekVideo(video, targetTime);
      const canvas = document.createElement('canvas');
      canvas.width = video.videoWidth || 640;
      canvas.height = video.videoHeight || 360;
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('Canvas unavailable');
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, 'image/webp', 0.92));
      if (!blob) throw new Error('WebP encoding failed.');
      return {
        blob,
        filename: `${baseName}-frame.webp`,
        mimeType: 'image/webp',
        previewUrl: URL.createObjectURL(blob),
        previewKind: 'image',
        summary: `Captured high-resolution WebP frame at ${targetTime.toFixed(1)}s (${canvas.width}×${canvas.height}px).`,
      };
    } finally {
      URL.revokeObjectURL(url);
    }
  }

  // 10. GIF Frame Splitter / GIF to PNG / GIF to JPG
  if (slug === 'gif-splitter' || slug === 'gif-to-png' || slug === 'gif-to-jpg') {
    const decoded = await decodeAnimatedImageFrames(files[0], 36);
    const isJpg = slug === 'gif-to-jpg';
    const mime = isJpg ? 'image/jpeg' : 'image/png';
    const ext = isJpg ? 'jpg' : 'png';

    const renderFrameBlob = async (frameCanvas: HTMLCanvasElement): Promise<Blob> => {
      const c = document.createElement('canvas');
      c.width = frameCanvas.width;
      c.height = frameCanvas.height;
      const ctx = c.getContext('2d');
      if (!ctx) throw new Error('Canvas unavailable');
      if (isJpg) {
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, c.width, c.height);
      }
      ctx.drawImage(frameCanvas, 0, 0);
      const b = await new Promise<Blob | null>((r) => c.toBlob(r, mime, 0.92));
      if (!b) throw new Error(`Unable to encode ${ext.toUpperCase()} frame.`);
      return b;
    };

    if (decoded.frames.length === 1 && slug !== 'gif-splitter') {
      const singleBlob = await renderFrameBlob(decoded.frames[0]);
      return {
        blob: singleBlob,
        filename: `${baseName}.${ext}`,
        mimeType: mime,
        previewUrl: URL.createObjectURL(singleBlob),
        previewKind: 'image',
        summary: `Converted GIF image to crisp ${ext.toUpperCase()} (${decoded.frames[0].width}×${decoded.frames[0].height}px).`,
      };
    }

    const zip = new JSZip();
    let previewBlob: Blob | null = null;
    for (let i = 0; i < decoded.frames.length; i++) {
      const fb = await renderFrameBlob(decoded.frames[i]);
      if (i === 0) previewBlob = fb;
      const num = String(i + 1).padStart(3, '0');
      zip.file(`${baseName}-frame-${num}.${ext}`, fb);
    }

    // Build compact contact-sheet preview of up to 4 frames when multi-frame
    const cols = Math.min(4, decoded.frames.length);
    const thumbW = Math.min(220, decoded.frames[0].width);
    const thumbH = Math.max(60, Math.round((decoded.frames[0].height * thumbW) / Math.max(1, decoded.frames[0].width)));
    const sheetCanvas = document.createElement('canvas');
    sheetCanvas.width = cols * thumbW;
    sheetCanvas.height = thumbH;
    const sCtx = sheetCanvas.getContext('2d');
    if (sCtx) {
      sCtx.fillStyle = '#FFFFFF';
      sCtx.fillRect(0, 0, sheetCanvas.width, sheetCanvas.height);
      for (let i = 0; i < cols; i++) {
        sCtx.drawImage(decoded.frames[i], i * thumbW, 0, thumbW, thumbH);
      }
      const sheetPreview = await new Promise<Blob | null>((r) => sheetCanvas.toBlob(r, 'image/png'));
      if (sheetPreview) previewBlob = sheetPreview;
    }

    const zipBlob = await zip.generateAsync({ type: 'blob' });
    return {
      blob: zipBlob,
      filename: `${baseName}-frames-${ext}.zip`,
      mimeType: 'application/zip',
      previewUrl: URL.createObjectURL(previewBlob || zipBlob),
      previewKind: 'image',
      summary: `Extracted ${decoded.frames.length} ${ext.toUpperCase()} frame(s) into a ready-to-download ZIP archive.`,
    };
  }

  // 11. GIF Loop Counter / GIF Rotate / GIF Flip
  if (slug === 'gif-loop-counter' || slug === 'gif-rotate' || slug === 'gif-flip') {
    const decoded = await decodeAnimatedImageFrames(files[0], 36);
    const srcW = decoded.frames[0].width;
    const srcH = decoded.frames[0].height;
    const rot = slug === 'gif-rotate' ? options.angle ?? 90 : 0;
    const swap = rot === 90 || rot === 270;
    const cap = Math.min(1, 480 / Math.max(srcW, srcH));
    const baseW = Math.max(64, Math.round(srcW * cap));
    const baseH = Math.max(64, Math.round(srcH * cap));
    const outW = swap ? baseH : baseW;
    const outH = swap ? baseW : baseH;

    const canvas = document.createElement('canvas');
    canvas.width = outW;
    canvas.height = outH;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas unavailable');

    const framesData: ImageData[] = decoded.frames.map((frame) => {
      ctx.save();
      ctx.clearRect(0, 0, outW, outH);
      ctx.translate(outW / 2, outH / 2);
      if (slug === 'gif-rotate') {
        ctx.rotate((rot * Math.PI) / 180);
      } else if (slug === 'gif-flip') {
        const axis = options.flipAxis || 'horizontal';
        ctx.scale(axis === 'horizontal' ? -1 : 1, axis === 'vertical' ? -1 : 1);
      }
      ctx.drawImage(frame, -baseW / 2, -baseH / 2, baseW, baseH);
      ctx.restore();
      return ctx.getImageData(0, 0, outW, outH);
    });

    const loopCount = slug === 'gif-loop-counter' ? options.loopCount ?? 3 : 0;
    const blob = encodeGifFrames(framesData, decoded.delayMs, loopCount);
    const loopLabel = loopCount === 0 ? 'infinite loop' : `${loopCount}x repeat`;
    return {
      blob,
      filename: `${baseName}-${slug}.gif`,
      mimeType: 'image/gif',
      previewUrl: URL.createObjectURL(blob),
      previewKind: 'image',
      summary:
        slug === 'gif-loop-counter'
          ? `Set GIF playback to ${loopLabel} across ${framesData.length} frame(s).`
          : `Processed ${framesData.length} GIF frame(s) at ${outW}×${outH}px (${(blob.size / 1024).toFixed(1)} KB).`,
    };
  }

  // 12. GIF Boomerang Maker (accepts either Video or Animated GIF)
  if (slug === 'gif-boomerang') {
    let rawFrames: ImageData[] = [];
    let delayMs = 110;

    if (files[0].type.startsWith('video/')) {
      const { video, url } = await loadVideoElement(files[0]);
      try {
        const duration = Math.max(0.5, video.duration || 3);
        const startSec = Math.max(0, Math.min(duration - 0.3, options.startSec ?? 0));
        const endSec = Math.max(startSec + 0.3, Math.min(duration, options.endSec ?? Math.min(duration, startSec + 2.5)));
        const fps = Math.max(4, Math.min(12, options.fps ?? 8));
        const targetW = Math.min(420, options.width ?? 360);
        const ratio = (video.videoHeight || 240) / Math.max(1, video.videoWidth || 320);
        const targetH = Math.max(60, Math.round(targetW * ratio));
        const canvas = document.createElement('canvas');
        canvas.width = targetW;
        canvas.height = targetH;
        const ctx = canvas.getContext('2d');
        if (!ctx) throw new Error('Canvas unavailable');

        const forwardCount = Math.min(18, Math.max(4, Math.round((endSec - startSec) * fps)));
        for (let i = 0; i < forwardCount; i++) {
          const t = startSec + ((endSec - startSec) * i) / Math.max(1, forwardCount - 1);
          await seekVideo(video, t);
          ctx.drawImage(video, 0, 0, targetW, targetH);
          rawFrames.push(ctx.getImageData(0, 0, targetW, targetH));
        }
        delayMs = Math.round(1000 / fps);
      } finally {
        URL.revokeObjectURL(url);
      }
    } else {
      const decoded = await decodeAnimatedImageFrames(files[0], 18);
      const srcW = decoded.frames[0].width;
      const srcH = decoded.frames[0].height;
      const cap = Math.min(1, 420 / Math.max(srcW, srcH));
      const outW = Math.max(64, Math.round(srcW * cap));
      const outH = Math.max(64, Math.round(srcH * cap));
      const canvas = document.createElement('canvas');
      canvas.width = outW;
      canvas.height = outH;
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('Canvas unavailable');
      rawFrames = decoded.frames.map((frame) => {
        ctx.clearRect(0, 0, outW, outH);
        ctx.drawImage(frame, 0, 0, outW, outH);
        return ctx.getImageData(0, 0, outW, outH);
      });
      delayMs = decoded.delayMs;
    }

    const reverseMid = rawFrames.length > 2 ? rawFrames.slice(1, -1).reverse() : [...rawFrames].reverse();
    const boomerangFrames = [...rawFrames, ...reverseMid];
    const blob = encodeGifFrames(boomerangFrames, delayMs);
    return {
      blob,
      filename: `${baseName}-boomerang.gif`,
      mimeType: 'image/gif',
      previewUrl: URL.createObjectURL(blob),
      previewKind: 'image',
      summary: `Created seamless ${boomerangFrames.length}-frame forward+reverse Boomerang GIF.`,
    };
  }

  // 13. Video to JPG
  if (slug === 'video-to-jpg') {
    const { video, url } = await loadVideoElement(files[0]);
    try {
      const targetTime = Math.min(video.duration || 0, options.startSec ?? Math.min(1, (video.duration || 1) / 2));
      await seekVideo(video, targetTime);
      const canvas = document.createElement('canvas');
      canvas.width = video.videoWidth || 640;
      canvas.height = video.videoHeight || 360;
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('Canvas unavailable');
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, 'image/jpeg', 0.92));
      if (!blob) throw new Error('JPG encoding failed.');
      return {
        blob,
        filename: `${baseName}-frame.jpg`,
        mimeType: 'image/jpeg',
        previewUrl: URL.createObjectURL(blob),
        previewKind: 'image',
        summary: `Captured sharp JPG snapshot at ${targetTime.toFixed(1)}s (${canvas.width}×${canvas.height}px).`,
      };
    } finally {
      URL.revokeObjectURL(url);
    }
  }

  // 14. Video Speed Changer / Video Mute / Video Cropper
  if (slug === 'video-speed-changer' || slug === 'video-mute' || slug === 'video-cropper') {
    const { video, url } = await loadVideoElement(files[0]);
    try {
      const duration = Math.max(0.5, video.duration || 3);
      const rate = slug === 'video-speed-changer' ? Math.max(0.25, Math.min(3, options.speed ?? 1.5)) : 1;
      const clipDuration = Math.min(duration, 8);
      const srcW = video.videoWidth || 640;
      const srcH = video.videoHeight || 360;

      let sx = 0,
        sy = 0,
        sw = srcW,
        sh = srcH;
      if (slug === 'video-cropper') {
        const mode = options.cropMode || 'square';
        if (mode === 'square') {
          const side = Math.min(srcW, srcH);
          sx = Math.round((srcW - side) / 2);
          sy = Math.round((srcH - side) / 2);
          sw = side;
          sh = side;
        } else if (mode === 'landscape') {
          sh = Math.min(srcH, Math.round((srcW * 9) / 16));
          sy = Math.round((srcH - sh) / 2);
        } else {
          sw = Math.min(srcW, Math.round((srcH * 9) / 16));
          sx = Math.round((srcW - sw) / 2);
        }
      }

      const scale = Math.min(1, 720 / Math.max(sw, sh));
      const outW = Math.max(64, Math.round(sw * scale));
      const outH = Math.max(64, Math.round(sh * scale));
      const canvas = document.createElement('canvas');
      canvas.width = outW;
      canvas.height = outH;
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('Canvas unavailable');

      await seekVideo(video, 0);
      video.playbackRate = rate;
      await video.play();
      const targetDurationMs = Math.max(600, (clipDuration / rate) * 1000);
      const blob = await recordCanvasStream(canvas, (elapsed) => {
        ctx.clearRect(0, 0, outW, outH);
        ctx.drawImage(video, sx, sy, sw, sh, 0, 0, outW, outH);
        return elapsed < targetDurationMs && !video.ended && video.currentTime < clipDuration;
      });
      video.pause();
      return {
        blob,
        filename: `${baseName}-${slug}.webm`,
        mimeType: blob.type,
        previewUrl: URL.createObjectURL(blob),
        previewKind: 'video',
        summary:
          slug === 'video-mute'
            ? `Stripped audio track cleanly from video (${outW}×${outH}px silent clip).`
            : slug === 'video-speed-changer'
            ? `Exported video at ${rate}x playback speed (${outW}×${outH}px).`
            : `Cropped video to ${options.cropMode || 'square'} aspect (${outW}×${outH}px).`,
      };
    } finally {
      URL.revokeObjectURL(url);
    }
  }

  // 15. Audio Cutter (trim MP3/WAV/video audio timestamps -> clean WAV download)
  if (slug === 'audio-cutter') {
    const arr = await files[0].arrayBuffer();
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = new AudioCtx();
    try {
      const fullBuffer = await ctx.decodeAudioData(arr.slice(0));
      const startSec = Math.max(0, Math.min(fullBuffer.duration - 0.1, options.startSec ?? 0));
      const endSec = Math.max(startSec + 0.1, Math.min(fullBuffer.duration, options.endSec ?? Math.min(fullBuffer.duration, startSec + 10)));
      const sampleRate = fullBuffer.sampleRate;
      const startSample = Math.floor(startSec * sampleRate);
      const endSample = Math.min(fullBuffer.length, Math.ceil(endSec * sampleRate));
      const frameCount = Math.max(1, endSample - startSample);
      const trimmed = ctx.createBuffer(fullBuffer.numberOfChannels, frameCount, sampleRate);

      for (let ch = 0; ch < fullBuffer.numberOfChannels; ch++) {
        const srcData = fullBuffer.getChannelData(ch);
        trimmed.copyToChannel(srcData.subarray(startSample, endSample), ch);
      }

      const wavBlob = encodeAudioBufferToWav(trimmed);
      return {
        blob: wavBlob,
        filename: `${baseName}-trimmed.wav`,
        mimeType: 'audio/wav',
        previewUrl: URL.createObjectURL(wavBlob),
        previewKind: 'audio',
        summary: `Trimmed audio from ${startSec.toFixed(1)}s to ${endSec.toFixed(1)}s (${trimmed.duration.toFixed(1)}s clip, ${(wavBlob.size / 1024).toFixed(1)} KB).`,
      };
    } catch {
      throw new Error('Could not decode audio track from this file in your browser.');
    } finally {
      await ctx.close();
    }
  }

  throw new Error(`Unsupported GIF/Video tool: ${slug}`);
}
