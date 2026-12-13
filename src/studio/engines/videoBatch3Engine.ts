import { FFmpeg } from '@ffmpeg/ffmpeg';
import { fetchFile } from '@ffmpeg/util';

let ffmpegInstance: FFmpeg | null = null;
let ffmpegLoadPromise: Promise<FFmpeg> | null = null;
let jobQueue: Promise<unknown> = Promise.resolve();
let activeProgressCb: ((pct: number, status?: string) => void) | null = null;
let recentLogs: string[] = [];

export type ProgressCallback = (pct: number, status?: string) => void;

export function formatVideoBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 B';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function formatSeconds(sec: number): string {
  if (!Number.isFinite(sec) || sec < 0) return '00:00';
  const total = Math.max(0, sec);
  const mins = Math.floor(total / 60);
  const secs = total % 60;
  const wholeSecs = Math.floor(secs);
  const tenths = Math.floor((secs - wholeSecs) * 10);
  return `${String(mins).padStart(2, '0')}:${String(wholeSecs).padStart(2, '0')}.${tenths}`;
}

export function triggerVideoDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 20000);
}

function stripExt(name: string): string {
  return name.replace(/\.[^.]+$/, '') || 'video';
}

function getFileExt(name: string, fallback = 'mp4'): string {
  const m = name.toLowerCase().match(/\.([a-z0-9]+)$/);
  return m ? m[1] : fallback;
}

function toBlob(data: Uint8Array | string, mime: string): Blob {
  if (typeof data === 'string') {
    return new Blob([data], { type: mime });
  }
  const copy = new Uint8Array(data.byteLength);
  copy.set(data);
  return new Blob([copy], { type: mime });
}

function makeEven(n: number, minVal = 2): number {
  const rounded = Math.max(minVal, Math.round(n));
  return rounded % 2 === 0 ? rounded : Math.max(minVal, rounded - 1);
}

export interface VideoMetadata {
  duration: number;
  width: number;
  height: number;
  fileSize: number;
}

export async function probeVideoMetadata(file: File): Promise<VideoMetadata> {
  const url = URL.createObjectURL(file);
  try {
    return await new Promise<VideoMetadata>((resolve) => {
      const video = document.createElement('video');
      video.preload = 'metadata';
      video.muted = true;
      const done = (meta: VideoMetadata) => {
        video.removeAttribute('src');
        video.load();
        resolve(meta);
      };
      const timer = setTimeout(() => {
        done({ duration: 10, width: 1280, height: 720, fileSize: file.size });
      }, 6000);

      video.onloadedmetadata = () => {
        clearTimeout(timer);
        done({
          duration: Number.isFinite(video.duration) && video.duration > 0 ? video.duration : 10,
          width: video.videoWidth || 1280,
          height: video.videoHeight || 720,
          fileSize: file.size,
        });
      };
      video.onerror = () => {
        clearTimeout(timer);
        done({ duration: 10, width: 1280, height: 720, fileSize: file.size });
      };
      video.src = url;
    });
  } finally {
    URL.revokeObjectURL(url);
  }
}

export async function getFfmpeg(onProgress?: ProgressCallback): Promise<FFmpeg> {
  if (ffmpegInstance && ffmpegInstance.loaded) {
    return ffmpegInstance;
  }
  if (!ffmpegLoadPromise) {
    ffmpegLoadPromise = (async () => {
      onProgress?.(5, 'Loading FFmpeg WebAssembly engine...');
      const ffmpeg = new FFmpeg();
      ffmpeg.on('log', ({ message }) => {
        recentLogs.push(message);
        if (recentLogs.length > 80) recentLogs.shift();
      });
      ffmpeg.on('progress', ({ progress }) => {
        if (activeProgressCb && Number.isFinite(progress)) {
          const pct = Math.min(98, Math.max(8, Math.round(progress * 100)));
          activeProgressCb(pct);
        }
      });

      const origin = window.location.origin;
      await ffmpeg.load({
        classWorkerURL: `${origin}/ffmpeg/worker.js`,
        coreURL: `${origin}/ffmpeg/ffmpeg-core.js`,
        wasmURL: `${origin}/ffmpeg/ffmpeg-core.wasm`,
      });
      ffmpegInstance = ffmpeg;
      onProgress?.(12, 'FFmpeg ready');
      return ffmpeg;
    })().catch((err) => {
      ffmpegLoadPromise = null;
      throw err;
    });
  }
  return ffmpegLoadPromise;
}

function enqueueFfmpegJob<T>(
  onProgress: ProgressCallback | undefined,
  fn: (ffmpeg: FFmpeg) => Promise<T>,
): Promise<T> {
  const run = jobQueue.then(async () => {
    recentLogs = [];
    activeProgressCb = onProgress || null;
    try {
      const ffmpeg = await getFfmpeg(onProgress);
      return await fn(ffmpeg);
    } finally {
      activeProgressCb = null;
    }
  });
  jobQueue = run.catch(() => {});
  return run;
}

async function safeDelete(ffmpeg: FFmpeg, names: string[]): Promise<void> {
  for (const name of names) {
    try {
      await ffmpeg.deleteFile(name);
    } catch {
      // Ignore missing files
    }
  }
}

async function execOrThrow(ffmpeg: FFmpeg, args: string[], errorLabel: string): Promise<void> {
  recentLogs = [];
  const code = await ffmpeg.exec(args);
  if (code !== 0) {
    const tail = recentLogs.slice(-6).join(' | ');
    throw new Error(`${errorLabel} (FFmpeg exit ${code}). ${tail ? tail.slice(0, 180) : ''}`);
  }
}

/* ============================================================================
   1. VIDEO COMPRESSOR
   ============================================================================ */
export type VideoCompressQuality = 'high' | 'medium' | 'low';

export interface CompressVideoResult {
  blob: Blob;
  filename: string;
  beforeBytes: number;
  afterBytes: number;
  savedBytes: number;
  savedPct: number;
  duration: number;
}

export async function compressVideoReal(
  file: File,
  quality: VideoCompressQuality,
  onProgress?: ProgressCallback,
): Promise<CompressVideoResult> {
  const meta = await probeVideoMetadata(file);
  const ext = getFileExt(file.name, 'mp4');
  const inName = `comp_in_${Date.now()}.${ext}`;
  const outName = `comp_out_${Date.now()}.mp4`;
  const outTightName = `comp_tight_${Date.now()}.mp4`;

  return enqueueFfmpegJob(onProgress, async (ffmpeg) => {
    try {
      onProgress?.(12, 'Reading video file...');
      await ffmpeg.writeFile(inName, await fetchFile(file));

      const presets: Record<VideoCompressQuality, { crf: string; maxW: number; audioBr: string; targetRatio: number }> = {
        high: { crf: '27', maxW: 1280, audioBr: '128k', targetRatio: 0.72 },
        medium: { crf: '32', maxW: 854, audioBr: '96k', targetRatio: 0.5 },
        low: { crf: '37', maxW: 640, audioBr: '64k', targetRatio: 0.32 },
      };
      const p = presets[quality];
      const scaleFilter = `scale='min(${p.maxW},iw)':-2`;

      onProgress?.(22, 'Compressing video streams...');
      await execOrThrow(
        ffmpeg,
        [
          '-i',
          inName,
          '-map',
          '0:v:0',
          '-map',
          '0:a:0?',
          '-vf',
          scaleFilter,
          '-c:v',
          'libx264',
          '-preset',
          'ultrafast',
          '-crf',
          p.crf,
          '-pix_fmt',
          'yuv420p',
          '-c:a',
          'aac',
          '-b:a',
          p.audioBr,
          '-movflags',
          '+faststart',
          outName,
        ],
        'Video compression failed',
      );

      let outData = (await ffmpeg.readFile(outName)) as Uint8Array;

      // If input was already low-bitrate and CRF pass did not shrink it, run bitrate-capped pass
      if (outData.byteLength >= file.size * 0.96) {
        onProgress?.(72, 'Applying tighter bitrate optimization...');
        const origBitrateKbps = Math.max(80, Math.floor((file.size * 8) / Math.max(1, meta.duration) / 1000));
        const targetVideoKbps = Math.max(45, Math.floor(origBitrateKbps * p.targetRatio * 0.75));
        const targetAudioKbps = Math.max(32, Math.min(64, Math.floor(origBitrateKbps * 0.2)));
        const tightScale = `scale='min(${Math.min(p.maxW, 480)},iw)':-2`;

        await execOrThrow(
          ffmpeg,
          [
            '-i',
            inName,
            '-map',
            '0:v:0',
            '-map',
            '0:a:0?',
            '-vf',
            tightScale,
            '-c:v',
            'libx264',
            '-preset',
            'ultrafast',
            '-b:v',
            `${targetVideoKbps}k`,
            '-maxrate',
            `${Math.round(targetVideoKbps * 1.2)}k`,
            '-bufsize',
            `${Math.round(targetVideoKbps * 2)}k`,
            '-pix_fmt',
            'yuv420p',
            '-c:a',
            'aac',
            '-b:a',
            `${targetAudioKbps}k`,
            '-movflags',
            '+faststart',
            outTightName,
          ],
          'Bitrate compression pass failed',
        );

        const tightData = (await ffmpeg.readFile(outTightName)) as Uint8Array;
        if (tightData.byteLength < outData.byteLength) {
          outData = tightData;
        }
      }

      onProgress?.(100, 'Done');
      const beforeBytes = file.size;
      const afterBytes = outData.byteLength;
      const savedBytes = Math.max(0, beforeBytes - afterBytes);
      const savedPct = beforeBytes > 0 ? Math.round((savedBytes / beforeBytes) * 1000) / 10 : 0;

      return {
        blob: toBlob(outData, 'video/mp4'),
        filename: `${stripExt(file.name)}-compressed-${quality}.mp4`,
        beforeBytes,
        afterBytes,
        savedBytes,
        savedPct,
        duration: meta.duration,
      };
    } finally {
      await safeDelete(ffmpeg, [inName, outName, outTightName]);
    }
  });
}

/* ============================================================================
   2. VIDEO TRIMMER
   ============================================================================ */
export interface TrimVideoResult {
  blob: Blob;
  filename: string;
  startSec: number;
  endSec: number;
  durationSec: number;
  totalBytes: number;
}

export async function trimVideoReal(
  file: File,
  startSec: number,
  endSec: number,
  onProgress?: ProgressCallback,
): Promise<TrimVideoResult> {
  if (endSec <= startSec + 0.1) {
    throw new Error('End time must be greater than Start time.');
  }
  const clipDuration = Math.max(0.2, endSec - startSec);
  const ext = getFileExt(file.name, 'mp4');
  const inName = `trim_in_${Date.now()}.${ext}`;
  const outName = `trim_out_${Date.now()}.mp4`;

  return enqueueFfmpegJob(onProgress, async (ffmpeg) => {
    try {
      onProgress?.(15, 'Loading video for frame-accurate trim...');
      await ffmpeg.writeFile(inName, await fetchFile(file));

      onProgress?.(25, 'Trimming clip...');
      await execOrThrow(
        ffmpeg,
        [
          '-ss',
          startSec.toFixed(2),
          '-i',
          inName,
          '-t',
          clipDuration.toFixed(2),
          '-map',
          '0:v:0',
          '-map',
          '0:a:0?',
          '-c:v',
          'libx264',
          '-preset',
          'ultrafast',
          '-crf',
          '23',
          '-pix_fmt',
          'yuv420p',
          '-c:a',
          'aac',
          '-b:a',
          '128k',
          '-movflags',
          '+faststart',
          outName,
        ],
        'Video trim failed',
      );

      const data = (await ffmpeg.readFile(outName)) as Uint8Array;
      onProgress?.(100, 'Trim complete');
      return {
        blob: toBlob(data, 'video/mp4'),
        filename: `${stripExt(file.name)}-trimmed-${startSec.toFixed(1)}s-${endSec.toFixed(1)}s.mp4`,
        startSec,
        endSec,
        durationSec: clipDuration,
        totalBytes: data.byteLength,
      };
    } finally {
      await safeDelete(ffmpeg, [inName, outName]);
    }
  });
}

/* ============================================================================
   3. VIDEO CONVERTER (MP4 / MOV / WEBM)
   ============================================================================ */
export type VideoTargetFormat = 'mp4' | 'mov' | 'webm';

export interface ConvertVideoResult {
  blob: Blob;
  filename: string;
  format: VideoTargetFormat;
  totalBytes: number;
}

export async function convertVideoReal(
  file: File,
  targetFormat: VideoTargetFormat,
  onProgress?: ProgressCallback,
): Promise<ConvertVideoResult> {
  const ext = getFileExt(file.name, 'mp4');
  const inName = `conv_in_${Date.now()}.${ext}`;
  const outName = `conv_out_${Date.now()}.${targetFormat}`;

  return enqueueFfmpegJob(onProgress, async (ffmpeg) => {
    try {
      onProgress?.(15, `Preparing conversion to ${targetFormat.toUpperCase()}...`);
      await ffmpeg.writeFile(inName, await fetchFile(file));

      onProgress?.(25, `Transcoding to ${targetFormat.toUpperCase()}...`);
      if (targetFormat === 'webm') {
        const code = await ffmpeg.exec([
          '-i',
          inName,
          '-map',
          '0:v:0',
          '-map',
          '0:a:0?',
          '-c:v',
          'libvpx',
          '-deadline',
          'realtime',
          '-cpu-used',
          '6',
          '-b:v',
          '900k',
          '-c:a',
          'libvorbis',
          '-b:a',
          '96k',
          outName,
        ]);
        if (code !== 0) {
          // Fallback to opus if vorbis unavailable
          await execOrThrow(
            ffmpeg,
            [
              '-i',
              inName,
              '-map',
              '0:v:0',
              '-map',
              '0:a:0?',
              '-c:v',
              'libvpx',
              '-deadline',
              'realtime',
              '-cpu-used',
              '6',
              '-b:v',
              '900k',
              '-c:a',
              'libopus',
              '-b:a',
              '96k',
              outName,
            ],
            'WebM conversion failed',
          );
        }
      } else {
        await execOrThrow(
          ffmpeg,
          [
            '-i',
            inName,
            '-map',
            '0:v:0',
            '-map',
            '0:a:0?',
            '-c:v',
            'libx264',
            '-preset',
            'ultrafast',
            '-crf',
            '23',
            '-pix_fmt',
            'yuv420p',
            '-c:a',
            'aac',
            '-b:a',
            '128k',
            '-movflags',
            '+faststart',
            outName,
          ],
          `${targetFormat.toUpperCase()} conversion failed`,
        );
      }

      const data = (await ffmpeg.readFile(outName)) as Uint8Array;
      const mime =
        targetFormat === 'webm'
          ? 'video/webm'
          : targetFormat === 'mov'
            ? 'video/quicktime'
            : 'video/mp4';

      onProgress?.(100, 'Conversion complete');
      return {
        blob: toBlob(data, mime),
        filename: `${stripExt(file.name)}.${targetFormat}`,
        format: targetFormat,
        totalBytes: data.byteLength,
      };
    } finally {
      await safeDelete(ffmpeg, [inName, outName]);
    }
  });
}

/* ============================================================================
   4. VIDEO TO MP3
   ============================================================================ */
export interface VideoToMp3Result {
  blob: Blob;
  filename: string;
  bitrateKbps: number;
  totalBytes: number;
  duration: number;
}

export async function videoToMp3Real(
  file: File,
  bitrateKbps: 128 | 192 | 320,
  onProgress?: ProgressCallback,
): Promise<VideoToMp3Result> {
  const meta = await probeVideoMetadata(file);
  const ext = getFileExt(file.name, 'mp4');
  const inName = `mp3_in_${Date.now()}.${ext}`;
  const outName = `mp3_out_${Date.now()}.mp3`;

  return enqueueFfmpegJob(onProgress, async (ffmpeg) => {
    try {
      onProgress?.(15, 'Loading video...');
      await ffmpeg.writeFile(inName, await fetchFile(file));

      onProgress?.(30, `Extracting ${bitrateKbps} kbps MP3 audio...`);
      recentLogs = [];
      const code = await ffmpeg.exec([
        '-i',
        inName,
        '-vn',
        '-c:a',
        'libmp3lame',
        '-b:a',
        `${bitrateKbps}k`,
        '-ar',
        '44100',
        outName,
      ]);

      if (code !== 0) {
        const joined = recentLogs.join(' ').toLowerCase();
        if (joined.includes('does not contain any stream') || joined.includes('matches no streams')) {
          throw new Error('This video file does not contain an audio track to extract.');
        }
        throw new Error('Could not extract MP3 audio from this video.');
      }

      const data = (await ffmpeg.readFile(outName)) as Uint8Array;
      if (data.byteLength < 256) {
        throw new Error('No audio track was found inside this video file.');
      }

      onProgress?.(100, 'MP3 ready');
      return {
        blob: toBlob(data, 'audio/mpeg'),
        filename: `${stripExt(file.name)}-${bitrateKbps}kbps.mp3`,
        bitrateKbps,
        totalBytes: data.byteLength,
        duration: meta.duration,
      };
    } finally {
      await safeDelete(ffmpeg, [inName, outName]);
    }
  });
}

/* ============================================================================
   5. VIDEO RESIZER (YouTube 16:9 / Instagram 1:1 / Reels 9:16)
   ============================================================================ */
export type VideoResizePreset = 'youtube-16-9' | 'instagram-1-1' | 'reels-9-16';
export type VideoResizeFitMode = 'pad-dark' | 'crop-fill' | 'pad-blur';

export interface ResizeVideoResult {
  blob: Blob;
  filename: string;
  width: number;
  height: number;
  preset: VideoResizePreset;
  totalBytes: number;
}

export const RESIZE_PRESETS: Record<
  VideoResizePreset,
  { label: string; aspect: string; width: number; height: number }
> = {
  'youtube-16-9': { label: 'YouTube (16:9)', aspect: '16:9', width: 1280, height: 720 },
  'instagram-1-1': { label: 'Instagram Square (1:1)', aspect: '1:1', width: 720, height: 720 },
  'reels-9-16': { label: 'Reels / Shorts / TikTok (9:16)', aspect: '9:16', width: 720, height: 1280 },
};

export async function resizeVideoReal(
  file: File,
  preset: VideoResizePreset,
  fitMode: VideoResizeFitMode,
  onProgress?: ProgressCallback,
): Promise<ResizeVideoResult> {
  const spec = RESIZE_PRESETS[preset];
  const ext = getFileExt(file.name, 'mp4');
  const inName = `res_in_${Date.now()}.${ext}`;
  const outName = `res_out_${Date.now()}.mp4`;

  return enqueueFfmpegJob(onProgress, async (ffmpeg) => {
    try {
      onProgress?.(15, 'Preparing video resize...');
      await ffmpeg.writeFile(inName, await fetchFile(file));

      const w = spec.width;
      const h = spec.height;

      const args: string[] = ['-i', inName];
      if (fitMode === 'pad-blur') {
        args.push(
          '-filter_complex',
          `[0:v]scale=${w}:${h}:force_original_aspect_ratio=increase,crop=${w}:${h},boxblur=18:3,setsar=1[bg];[0:v]scale=${w}:${h}:force_original_aspect_ratio=decrease,setsar=1[fg];[bg][fg]overlay=(W-w)/2:(H-h)/2[vout]`,
          '-map',
          '[vout]',
          '-map',
          '0:a:0?',
        );
      } else if (fitMode === 'crop-fill') {
        args.push(
          '-map',
          '0:v:0',
          '-map',
          '0:a:0?',
          '-vf',
          `scale=${w}:${h}:force_original_aspect_ratio=increase,crop=${w}:${h},setsar=1`,
        );
      } else {
        args.push(
          '-map',
          '0:v:0',
          '-map',
          '0:a:0?',
          '-vf',
          `scale=${w}:${h}:force_original_aspect_ratio=decrease,pad=${w}:${h}:(ow-iw)/2:(oh-ih)/2:color=#0A1633,setsar=1`,
        );
      }

      args.push(
        '-c:v',
        'libx264',
        '-preset',
        'ultrafast',
        '-crf',
        '24',
        '-pix_fmt',
        'yuv420p',
        '-c:a',
        'aac',
        '-b:a',
        '128k',
        '-movflags',
        '+faststart',
        outName,
      );

      onProgress?.(25, `Resizing to ${w}×${h}...`);
      await execOrThrow(ffmpeg, args, 'Video resize failed');

      const data = (await ffmpeg.readFile(outName)) as Uint8Array;
      onProgress?.(100, 'Resize complete');
      return {
        blob: toBlob(data, 'video/mp4'),
        filename: `${stripExt(file.name)}-${preset}-${w}x${h}.mp4`,
        width: w,
        height: h,
        preset,
        totalBytes: data.byteLength,
      };
    } finally {
      await safeDelete(ffmpeg, [inName, outName]);
    }
  });
}

/* ============================================================================
   6. ADD SUBTITLES TO VIDEO (Real Burned-In Captions via PNG Overlays)
   ============================================================================ */
export interface SubtitleCue {
  id: string;
  startSec: number;
  endSec: number;
  text: string;
}

export interface SubtitleBurnResult {
  blob: Blob;
  filename: string;
  cueCount: number;
  totalBytes: number;
}

function parseSrtTimestamp(raw: string): number {
  const m = raw.trim().match(/^(\d+):(\d+):(\d+)[,.](\d+)$/);
  if (!m) {
    const num = parseFloat(raw.trim());
    return Number.isFinite(num) ? Math.max(0, num) : 0;
  }
  const hrs = parseInt(m[1], 10);
  const mins = parseInt(m[2], 10);
  const secs = parseInt(m[3], 10);
  const ms = parseInt(m[4].padEnd(3, '0').slice(0, 3), 10);
  return hrs * 3600 + mins * 60 + secs + ms / 1000;
}

export function parseSrtText(srtContent: string): SubtitleCue[] {
  const normalized = srtContent.replace(/\r\n/g, '\n').trim();
  if (!normalized) return [];
  const blocks = normalized.split(/\n{2,}/);
  const cues: SubtitleCue[] = [];

  for (let i = 0; i < blocks.length; i += 1) {
    const lines = blocks[i].split('\n').map((l) => l.trim()).filter(Boolean);
    if (lines.length === 0) continue;

    const timeLineIdx = lines.findIndex((l) => l.includes('-->'));
    if (timeLineIdx !== -1) {
      const [startRaw, endRaw] = lines[timeLineIdx].split('-->');
      const text = lines.slice(timeLineIdx + 1).join('\n').trim();
      if (text) {
        const startSec = parseSrtTimestamp(startRaw);
        const endSec = Math.max(startSec + 0.5, parseSrtTimestamp(endRaw));
        cues.push({ id: `srt-${i}-${Date.now()}`, startSec, endSec, text });
      }
    }
  }
  return cues;
}

async function renderSubtitleBannerPng(
  text: string,
  videoWidth: number,
  fontSize: number,
  bgOpacity: number,
): Promise<Uint8Array> {
  const w = Math.max(320, makeEven(videoWidth));
  const scaledFont = Math.max(16, Math.round((fontSize / 720) * Math.max(480, w)));
  const lineH = Math.round(scaledFont * 1.38);
  const maxTextW = Math.round(w * 0.86);

  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = 300;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas unavailable');
  ctx.font = `700 ${scaledFont}px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif`;

  // Word-wrap lines
  const lines: string[] = [];
  for (const rawLine of text.split('\n')) {
    const words = rawLine.trim().split(/\s+/).filter(Boolean);
    let curr = '';
    for (const word of words) {
      const cand = curr ? `${curr} ${word}` : word;
      if (ctx.measureText(cand).width > maxTextW && curr) {
        lines.push(curr);
        curr = word;
      } else {
        curr = cand;
      }
    }
    if (curr) lines.push(curr);
  }
  const finalLines = lines.slice(0, 3);
  const padX = Math.round(scaledFont * 0.75);
  const padY = Math.round(scaledFont * 0.45);
  const boxH = finalLines.length * lineH + padY * 2;
  const maxMeasured = Math.max(...finalLines.map((l) => ctx.measureText(l).width), scaledFont * 3);
  const boxW = Math.min(w - 24, Math.round(maxMeasured + padX * 2));

  canvas.width = w;
  canvas.height = makeEven(boxH + 24);
  const ctx2 = canvas.getContext('2d')!;
  ctx2.clearRect(0, 0, canvas.width, canvas.height);

  const bx = Math.round((w - boxW) / 2);
  const by = Math.round((canvas.height - boxH) / 2);
  const radius = Math.min(14, Math.round(scaledFont * 0.35));

  if (bgOpacity > 0) {
    ctx2.fillStyle = `rgba(10, 22, 51, ${Math.min(1, Math.max(0, bgOpacity))})`;
    ctx2.beginPath();
    ctx2.roundRect(bx, by, boxW, boxH, radius);
    ctx2.fill();
  }

  ctx2.font = `700 ${scaledFont}px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif`;
  ctx2.textAlign = 'center';
  ctx2.textBaseline = 'middle';
  ctx2.lineWidth = Math.max(2, Math.round(scaledFont * 0.1));
  ctx2.strokeStyle = 'rgba(0, 0, 0, 0.85)';
  ctx2.fillStyle = '#FFFFFF';

  finalLines.forEach((line, idx) => {
    const ly = by + padY + lineH * (idx + 0.5);
    ctx2.strokeText(line, w / 2, ly);
    ctx2.fillText(line, w / 2, ly);
  });

  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('Subtitle PNG render failed'))), 'image/png');
  });
  return new Uint8Array(await blob.arrayBuffer());
}

export async function addSubtitlesToVideoReal(
  file: File,
  cues: SubtitleCue[],
  options: { fontSize: number; position: 'bottom' | 'center' | 'top'; bgOpacity: number },
  onProgress?: ProgressCallback,
): Promise<SubtitleBurnResult> {
  const validCues = cues.filter((c) => c.text.trim().length > 0 && c.endSec > c.startSec);
  if (validCues.length === 0) {
    throw new Error('Add at least one subtitle line with valid start and end timestamps.');
  }

  const meta = await probeVideoMetadata(file);
  const ext = getFileExt(file.name, 'mp4');
  const inName = `sub_in_${Date.now()}.${ext}`;
  const outName = `sub_out_${Date.now()}.mp4`;
  const pngNames: string[] = [];

  return enqueueFfmpegJob(onProgress, async (ffmpeg) => {
    try {
      onProgress?.(12, 'Loading video & rendering subtitle captions...');
      await ffmpeg.writeFile(inName, await fetchFile(file));

      const args: string[] = ['-i', inName];
      const maxCues = validCues.slice(0, 40);
      for (let i = 0; i < maxCues.length; i += 1) {
        const pngName = `sub_cue_${i}_${Date.now()}.png`;
        pngNames.push(pngName);
        const pngBytes = await renderSubtitleBannerPng(
          maxCues[i].text,
          meta.width,
          options.fontSize,
          options.bgOpacity,
        );
        await ffmpeg.writeFile(pngName, pngBytes);
        args.push('-i', pngName);
      }

      const yExpr =
        options.position === 'top'
          ? '24'
          : options.position === 'center'
            ? '(H-h)/2'
            : 'H-h-24';

      const filterParts: string[] = [];
      let prevLabel = '0:v';
      for (let i = 0; i < maxCues.length; i += 1) {
        const cue = maxCues[i];
        const nextLabel = i === maxCues.length - 1 ? 'vout' : `v${i + 1}`;
        filterParts.push(
          `[${prevLabel}][${i + 1}:v]overlay=0:${yExpr}:enable='between(t,${cue.startSec.toFixed(2)},${cue.endSec.toFixed(2)})'[${nextLabel}]`,
        );
        prevLabel = nextLabel;
      }

      args.push(
        '-filter_complex',
        filterParts.join(';'),
        '-map',
        '[vout]',
        '-map',
        '0:a:0?',
        '-c:v',
        'libx264',
        '-preset',
        'ultrafast',
        '-crf',
        '23',
        '-pix_fmt',
        'yuv420p',
        '-c:a',
        'aac',
        '-b:a',
        '128k',
        '-movflags',
        '+faststart',
        outName,
      );

      onProgress?.(30, `Burning ${maxCues.length} subtitle caption(s) into video...`);
      await execOrThrow(ffmpeg, args, 'Subtitle burn-in failed');

      const data = (await ffmpeg.readFile(outName)) as Uint8Array;
      onProgress?.(100, 'Subtitles burned cleanly');
      return {
        blob: toBlob(data, 'video/mp4'),
        filename: `${stripExt(file.name)}-subtitled.mp4`,
        cueCount: maxCues.length,
        totalBytes: data.byteLength,
      };
    } finally {
      await safeDelete(ffmpeg, [inName, outName, ...pngNames]);
    }
  });
}

/* ============================================================================
   7. VIDEO MERGER
   ============================================================================ */
export interface MergeVideosResult {
  blob: Blob;
  filename: string;
  clipCount: number;
  totalDuration: number;
  totalBytes: number;
}

export async function mergeVideosReal(
  files: File[],
  resolution: '720p' | '480p' | 'match-first',
  onProgress?: ProgressCallback,
): Promise<MergeVideosResult> {
  if (files.length < 2) {
    throw new Error('Please upload at least 2 videos to merge.');
  }

  const firstMeta = await probeVideoMetadata(files[0]);
  const targetW =
    resolution === '720p' ? 1280 : resolution === '480p' ? 854 : makeEven(Math.min(1280, firstMeta.width));
  const targetH =
    resolution === '720p' ? 720 : resolution === '480p' ? 480 : makeEven(Math.min(720, firstMeta.height));

  const tempFiles: string[] = [];
  const normFiles: string[] = [];
  const listFile = `merge_list_${Date.now()}.txt`;
  const outName = `merged_out_${Date.now()}.mp4`;

  return enqueueFfmpegJob(onProgress, async (ffmpeg) => {
    try {
      let totalDuration = 0;

      for (let i = 0; i < files.length; i += 1) {
        const f = files[i];
        const meta = await probeVideoMetadata(f);
        totalDuration += meta.duration;
        const ext = getFileExt(f.name, 'mp4');
        const inName = `m_in_${i}_${Date.now()}.${ext}`;
        const normName = `m_norm_${i}_${Date.now()}.mp4`;
        tempFiles.push(inName, normName);
        normFiles.push(normName);

        const stepBase = Math.round(10 + (i / files.length) * 65);
        onProgress?.(stepBase, `Normalizing clip ${i + 1} of ${files.length}...`);
        await ffmpeg.writeFile(inName, await fetchFile(f));

        // Try normalizing with clip's own audio first; if clip has no audio, synthesize silent stereo track
        const vf = `scale=${targetW}:${targetH}:force_original_aspect_ratio=decrease,pad=${targetW}:${targetH}:(ow-iw)/2:(oh-ih)/2:color=black,fps=30,setsar=1`;
        const codeWithAudio = await ffmpeg.exec([
          '-i',
          inName,
          '-map',
          '0:v:0',
          '-map',
          '0:a:0',
          '-vf',
          vf,
          '-c:v',
          'libx264',
          '-preset',
          'ultrafast',
          '-crf',
          '24',
          '-pix_fmt',
          'yuv420p',
          '-c:a',
          'aac',
          '-ar',
          '44100',
          '-ac',
          '2',
          '-b:a',
          '128k',
          normName,
        ]);

        if (codeWithAudio !== 0) {
          await execOrThrow(
            ffmpeg,
            [
              '-i',
              inName,
              '-f',
              'lavfi',
              '-i',
              'anullsrc=channel_layout=stereo:sample_rate=44100',
              '-map',
              '0:v:0',
              '-map',
              '1:a:0',
              '-shortest',
              '-vf',
              vf,
              '-c:v',
              'libx264',
              '-preset',
              'ultrafast',
              '-crf',
              '24',
              '-pix_fmt',
              'yuv420p',
              '-c:a',
              'aac',
              '-ar',
              '44100',
              '-ac',
              '2',
              '-b:a',
              '128k',
              normName,
            ],
            `Failed to normalize clip ${i + 1}`,
          );
        }
      }

      onProgress?.(82, 'Joining normalized clips seamlessly...');
      const listContent = normFiles.map((n) => `file '${n}'`).join('\n');
      await ffmpeg.writeFile(listFile, new TextEncoder().encode(listContent));
      tempFiles.push(listFile, outName);

      await execOrThrow(
        ffmpeg,
        ['-f', 'concat', '-safe', '0', '-i', listFile, '-c', 'copy', '-movflags', '+faststart', outName],
        'Video merge failed',
      );

      const data = (await ffmpeg.readFile(outName)) as Uint8Array;
      onProgress?.(100, 'Merged video ready');
      return {
        blob: toBlob(data, 'video/mp4'),
        filename: `${stripExt(files[0].name)}-merged-${files.length}clips.mp4`,
        clipCount: files.length,
        totalDuration,
        totalBytes: data.byteLength,
      };
    } finally {
      await safeDelete(ffmpeg, tempFiles);
    }
  });
}

/* ============================================================================
   8. GIF MAKER (MP4 -> Real Animated GIF with Custom Palette)
   ============================================================================ */
export interface VideoToGifResult {
  blob: Blob;
  filename: string;
  durationSec: number;
  fps: number;
  width: number;
  totalBytes: number;
}

export async function videoToGifReal(
  file: File,
  options: { startSec: number; durationSec: number; fps: number; width: number },
  onProgress?: ProgressCallback,
): Promise<VideoToGifResult> {
  const durationSec = Math.max(0.5, Math.min(20, options.durationSec));
  const fps = Math.max(5, Math.min(24, Math.round(options.fps)));
  const width = makeEven(Math.max(160, Math.min(720, options.width)));
  const ext = getFileExt(file.name, 'mp4');
  const inName = `gif_in_${Date.now()}.${ext}`;
  const outName = `gif_out_${Date.now()}.gif`;

  return enqueueFfmpegJob(onProgress, async (ffmpeg) => {
    try {
      onProgress?.(15, 'Loading video for GIF encoding...');
      await ffmpeg.writeFile(inName, await fetchFile(file));

      onProgress?.(28, 'Building 256-color palette & encoding GIF...');
      const vf = `fps=${fps},scale=${width}:-1:flags=lanczos,split[s0][s1];[s0]palettegen=max_colors=128:stats_mode=diff[p];[s1][p]paletteuse=dither=bayer:bayer_scale=3`;
      await execOrThrow(
        ffmpeg,
        [
          '-ss',
          Math.max(0, options.startSec).toFixed(2),
          '-t',
          durationSec.toFixed(2),
          '-i',
          inName,
          '-vf',
          vf,
          '-loop',
          '0',
          outName,
        ],
        'GIF creation failed',
      );

      const data = (await ffmpeg.readFile(outName)) as Uint8Array;
      onProgress?.(100, 'Animated GIF ready');
      return {
        blob: toBlob(data, 'image/gif'),
        filename: `${stripExt(file.name)}-${durationSec.toFixed(1)}s.gif`,
        durationSec,
        fps,
        width,
        totalBytes: data.byteLength,
      };
    } finally {
      await safeDelete(ffmpeg, [inName, outName]);
    }
  });
}

/* ============================================================================
   9. VIDEO SPEED CHANGER (0.5x / 1.5x / 2x etc.)
   ============================================================================ */
export interface ChangeVideoSpeedResult {
  blob: Blob;
  filename: string;
  speed: number;
  estimatedDuration: number;
  totalBytes: number;
}

function buildAtempoChain(speed: number): string {
  const filters: string[] = [];
  let rem = speed;
  while (rem > 2.0) {
    filters.push('atempo=2.0');
    rem /= 2.0;
  }
  while (rem < 0.5) {
    filters.push('atempo=0.5');
    rem /= 0.5;
  }
  filters.push(`atempo=${rem.toFixed(3)}`);
  return filters.join(',');
}

export async function changeVideoSpeedReal(
  file: File,
  speed: number,
  keepAudio: boolean,
  onProgress?: ProgressCallback,
): Promise<ChangeVideoSpeedResult> {
  const clamped = Math.max(0.25, Math.min(4.0, speed));
  const meta = await probeVideoMetadata(file);
  const ext = getFileExt(file.name, 'mp4');
  const inName = `spd_in_${Date.now()}.${ext}`;
  const outName = `spd_out_${Date.now()}.mp4`;

  return enqueueFfmpegJob(onProgress, async (ffmpeg) => {
    try {
      onProgress?.(15, 'Loading video...');
      await ffmpeg.writeFile(inName, await fetchFile(file));

      const ptsFactor = (1 / clamped).toFixed(4);
      onProgress?.(28, `Changing playback speed to ${clamped}x...`);

      let succeeded = false;
      if (keepAudio) {
        const atempo = buildAtempoChain(clamped);
        const code = await ffmpeg.exec([
          '-i',
          inName,
          '-filter_complex',
          `[0:v]setpts=${ptsFactor}*PTS[v];[0:a]${atempo}[a]`,
          '-map',
          '[v]',
          '-map',
          '[a]',
          '-c:v',
          'libx264',
          '-preset',
          'ultrafast',
          '-crf',
          '23',
          '-pix_fmt',
          'yuv420p',
          '-c:a',
          'aac',
          '-b:a',
          '128k',
          '-movflags',
          '+faststart',
          outName,
        ]);
        succeeded = code === 0;
      }

      if (!succeeded) {
        // Silent video or audio muted by user
        await execOrThrow(
          ffmpeg,
          [
            '-i',
            inName,
            '-vf',
            `setpts=${ptsFactor}*PTS`,
            '-an',
            '-c:v',
            'libx264',
            '-preset',
            'ultrafast',
            '-crf',
            '23',
            '-pix_fmt',
            'yuv420p',
            '-movflags',
            '+faststart',
            outName,
          ],
          'Video speed change failed',
        );
      }

      const data = (await ffmpeg.readFile(outName)) as Uint8Array;
      onProgress?.(100, 'Speed adjusted');
      return {
        blob: toBlob(data, 'video/mp4'),
        filename: `${stripExt(file.name)}-${clamped}x.mp4`,
        speed: clamped,
        estimatedDuration: meta.duration / clamped,
        totalBytes: data.byteLength,
      };
    } finally {
      await safeDelete(ffmpeg, [inName, outName]);
    }
  });
}

/* ============================================================================
   10. VIDEO WATERMARK REMOVER (Crop Clean Region OR Blur Watermark Box)
   ============================================================================ */
export interface WatermarkRemovalOptions {
  mode: 'crop' | 'blur';
  /** For 'crop': percentage margins to keep (xPct, yPct, wPct, hPct of clean kept frame).
      For 'blur': percentage box covering the watermark logo to blur out. */
  xPct: number;
  yPct: number;
  wPct: number;
  hPct: number;
}

export interface RemoveWatermarkResult {
  blob: Blob;
  filename: string;
  mode: 'crop' | 'blur';
  outputWidth: number;
  outputHeight: number;
  totalBytes: number;
}

export async function removeVideoWatermarkReal(
  file: File,
  options: WatermarkRemovalOptions,
  onProgress?: ProgressCallback,
): Promise<RemoveWatermarkResult> {
  const meta = await probeVideoMetadata(file);
  const ext = getFileExt(file.name, 'mp4');
  const inName = `wm_in_${Date.now()}.${ext}`;
  const outName = `wm_out_${Date.now()}.mp4`;

  const srcW = Math.max(64, meta.width);
  const srcH = Math.max(64, meta.height);

  const rawX = Math.max(0, Math.min(srcW - 16, Math.round((options.xPct / 100) * srcW)));
  const rawY = Math.max(0, Math.min(srcH - 16, Math.round((options.yPct / 100) * srcH)));
  const boxW = makeEven(Math.min(srcW - rawX, Math.max(16, (options.wPct / 100) * srcW)), 16);
  const boxH = makeEven(Math.min(srcH - rawY, Math.max(16, (options.hPct / 100) * srcH)), 16);

  return enqueueFfmpegJob(onProgress, async (ffmpeg) => {
    try {
      onProgress?.(15, 'Loading video...');
      await ffmpeg.writeFile(inName, await fetchFile(file));

      onProgress?.(28, options.mode === 'crop' ? 'Cropping out watermark area...' : 'Blurring watermark region...');
      const args: string[] = ['-i', inName];
      let outW = srcW;
      let outH = srcH;

      if (options.mode === 'crop') {
        outW = boxW;
        outH = boxH;
        args.push(
          '-map',
          '0:v:0',
          '-map',
          '0:a:0?',
          '-vf',
          `crop=${boxW}:${boxH}:${rawX}:${rawY},setsar=1`,
        );
      } else {
        args.push(
          '-filter_complex',
          `[0:v]split[base][wm];[wm]crop=${boxW}:${boxH}:${rawX}:${rawY},boxblur=10:2[blurred];[base][blurred]overlay=${rawX}:${rawY}[vout]`,
          '-map',
          '[vout]',
          '-map',
          '0:a:0?',
        );
      }

      args.push(
        '-c:v',
        'libx264',
        '-preset',
        'ultrafast',
        '-crf',
        '23',
        '-pix_fmt',
        'yuv420p',
        '-c:a',
        'aac',
        '-b:a',
        '128k',
        '-movflags',
        '+faststart',
        outName,
      );

      await execOrThrow(ffmpeg, args, 'Watermark removal failed');

      const data = (await ffmpeg.readFile(outName)) as Uint8Array;
      onProgress?.(100, 'Clean video ready');
      return {
        blob: toBlob(data, 'video/mp4'),
        filename: `${stripExt(file.name)}-clean.mp4`,
        mode: options.mode,
        outputWidth: outW,
        outputHeight: outH,
        totalBytes: data.byteLength,
      };
    } finally {
      await safeDelete(ffmpeg, [inName, outName]);
    }
  });
}
