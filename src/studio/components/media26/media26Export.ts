let lastDownloadUrl: string | null = null;

export function downloadBlobFile(filename: string, blob: Blob): void {
  if (lastDownloadUrl) {
    URL.revokeObjectURL(lastDownloadUrl);
    lastDownloadUrl = null;
  }
  const url = URL.createObjectURL(blob);
  lastDownloadUrl = url;
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

export function downloadTextFile(
  filename: string,
  content: string,
  mimeType = 'text/plain;charset=utf-8',
): void {
  const blob = new Blob([content], { type: mimeType });
  downloadBlobFile(filename, blob);
}

export function encodeWavFromBuffer(buffer: AudioBuffer): Blob {
  const numChannels = Math.max(1, buffer.numberOfChannels);
  const sampleRate = buffer.sampleRate;
  const numFrames = buffer.length;
  const bitsPerSample = 16;
  const blockAlign = numChannels * (bitsPerSample / 8);
  const byteRate = sampleRate * blockAlign;
  const dataSize = numFrames * blockAlign;
  const arrayBuffer = new ArrayBuffer(44 + dataSize);
  const view = new DataView(arrayBuffer);

  const writeString = (offset: number, str: string) => {
    for (let i = 0; i < str.length; i += 1) {
      view.setUint8(offset + i, str.charCodeAt(i));
    }
  };

  writeString(0, 'RIFF');
  view.setUint32(4, 36 + dataSize, true);
  writeString(8, 'WAVE');
  writeString(12, 'fmt ');
  view.setUint32(16, 16, true); // PCM chunk size
  view.setUint16(20, 1, true); // PCM format
  view.setUint16(22, numChannels, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, byteRate, true);
  view.setUint16(32, blockAlign, true);
  view.setUint16(34, bitsPerSample, true);
  writeString(36, 'data');
  view.setUint32(40, dataSize, true);

  const channels: Float32Array[] = [];
  for (let ch = 0; ch < numChannels; ch += 1) {
    channels.push(buffer.getChannelData(ch));
  }

  let offset = 44;
  for (let i = 0; i < numFrames; i += 1) {
    for (let ch = 0; ch < numChannels; ch += 1) {
      const sample = Math.max(-1, Math.min(1, channels[ch][i] ?? 0));
      const int16 = sample < 0 ? Math.round(sample * 0x8000) : Math.round(sample * 0x7fff);
      view.setInt16(offset, int16, true);
      offset += 2;
    }
  }

  return new Blob([arrayBuffer], { type: 'audio/wav' });
}

export function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 B';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function formatDuration(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return '00:00';
  const total = Math.floor(seconds);
  const mins = Math.floor(total / 60);
  const secs = total % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function formatDurationPrecise(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return '00:00.0';
  const mins = Math.floor(seconds / 60);
  const rem = seconds - mins * 60;
  return `${String(mins).padStart(2, '0')}:${rem.toFixed(1).padStart(4, '0')}`;
}

export function drawWaveformCanvas(
  canvas: HTMLCanvasElement | null,
  buffer: AudioBuffer,
  options?: {
    color?: string;
    dimColor?: string;
    bgColor?: string;
    highlightStartRatio?: number;
    highlightEndRatio?: number;
  },
): void {
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const width = canvas.width;
  const height = canvas.height;
  const bg = options?.bgColor ?? '#FAF8F3';
  const activeColor = options?.color ?? '#7C3AED';
  const dimColor = options?.dimColor ?? '#CBD5E1';
  const startRatio = options?.highlightStartRatio ?? 0;
  const endRatio = options?.highlightEndRatio ?? 1;

  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, width, height);

  // Subtle highlight region
  if (startRatio > 0 || endRatio < 1) {
    const sx = Math.floor(startRatio * width);
    const ex = Math.ceil(endRatio * width);
    ctx.fillStyle = 'rgba(124, 58, 237, 0.08)';
    ctx.fillRect(sx, 0, Math.max(0, ex - sx), height);
  }

  // Center line
  const midY = height / 2;
  ctx.strokeStyle = 'rgba(10, 22, 51, 0.12)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(0, midY);
  ctx.lineTo(width, midY);
  ctx.stroke();

  const data = buffer.getChannelData(0);
  const step = Math.max(1, Math.floor(data.length / width));

  for (let x = 0; x < width; x += 1) {
    const startIdx = x * step;
    const endIdx = Math.min(data.length, startIdx + step);
    let peak = 0;
    for (let i = startIdx; i < endIdx; i += 1) {
      const abs = Math.abs(data[i]);
      if (abs > peak) peak = abs;
    }
    const barH = Math.max(2, peak * (height - 12));
    const ratio = x / width;
    const inside = ratio >= startRatio && ratio <= endRatio;
    ctx.fillStyle = inside ? activeColor : dimColor;
    ctx.fillRect(x, midY - barH / 2, 1, barH);
  }
}

export function pickSupportedVideoMime(): string {
  if (typeof MediaRecorder === 'undefined' || typeof MediaRecorder.isTypeSupported !== 'function') {
    return '';
  }
  const candidates = [
    'video/webm;codecs=vp9',
    'video/webm;codecs=vp8',
    'video/webm',
  ];
  for (const mime of candidates) {
    if (MediaRecorder.isTypeSupported(mime)) return mime;
  }
  return '';
}

export function pickSupportedAudioMime(): string {
  if (typeof MediaRecorder === 'undefined' || typeof MediaRecorder.isTypeSupported !== 'function') {
    return '';
  }
  const candidates = [
    'audio/webm;codecs=opus',
    'audio/webm',
    'audio/ogg;codecs=opus',
  ];
  for (const mime of candidates) {
    if (MediaRecorder.isTypeSupported(mime)) return mime;
  }
  return '';
}
