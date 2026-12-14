export function downloadTextFile(filename: string, content: string): void {
  const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
  downloadBlobFile(filename, blob);
}

export function downloadBlobFile(filename: string, blob: Blob): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  queueMicrotask(() => URL.revokeObjectURL(url));
}

export function canvasToBlob(
  canvas: HTMLCanvasElement,
  mimeType = 'image/png',
  quality?: number,
): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob) {
          resolve(blob);
        } else {
          try {
            const dataUrl = canvas.toDataURL(mimeType, quality);
            const parts = dataUrl.split(',');
            const bin = atob(parts[1] || '');
            const arr = new Uint8Array(bin.length);
            for (let i = 0; i < bin.length; i += 1) arr[i] = bin.charCodeAt(i);
            resolve(new Blob([arr], { type: mimeType }));
          } catch (err) {
            reject(err);
          }
        }
      },
      mimeType,
      quality,
    );
  });
}

export function downloadCanvasPng(canvas: HTMLCanvasElement, filename: string): void {
  const safeName = filename.toLowerCase().endsWith('.png') ? filename : `${filename}.png`;
  canvas.toBlob((blob) => {
    if (blob) {
      downloadBlobFile(safeName, blob);
      return;
    }
    const url = canvas.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = url;
    a.download = safeName;
    document.body.appendChild(a);
    a.click();
    a.remove();
  }, 'image/png');
}

export function loadImageFromFile(
  file: File,
): Promise<{ img: HTMLImageElement; objectUrl: string }> {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => resolve({ img, objectUrl });
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error('Could not decode this image file. Upload a valid PNG, JPG, WebP, or GIF image.'));
    };
    img.src = objectUrl;
  });
}

export function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 B';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function gcd(a: number, b: number): number {
  let x = Math.abs(Math.round(a));
  let y = Math.abs(Math.round(b));
  while (y !== 0) {
    const t = y;
    y = x % y;
    x = t;
  }
  return x || 1;
}

export function rgbToHex(r: number, g: number, b: number): string {
  const clamp = (n: number) => Math.max(0, Math.min(255, Math.round(n)));
  return (
    '#' +
    [clamp(r), clamp(g), clamp(b)]
      .map((n) => n.toString(16).padStart(2, '0'))
      .join('')
      .toUpperCase()
  );
}

export function rgbToHsl(r: number, g: number, b: number): { h: number; s: number; l: number } {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const d = max - min;
  let h = 0;
  const l = (max + min) / 2;
  const s = d === 0 ? 0 : d / (1 - Math.abs(2 * l - 1));
  if (d !== 0) {
    if (max === rn) h = ((gn - bn) / d) % 6;
    else if (max === gn) h = (bn - rn) / d + 2;
    else h = (rn - gn) / d + 4;
    h *= 60;
    if (h < 0) h += 360;
  }
  return {
    h: Math.round(h),
    s: Math.round(s * 100),
    l: Math.round(l * 100),
  };
}

/**
 * Pure pixel-level separable box blur (3 passes approximate Gaussian blur).
 * No CSS filters or ctx.filter dependency — operates directly on ImageData RGBA bytes.
 */
export function boxBlurImageData(source: ImageData, radius: number): ImageData {
  const r = Math.max(0, Math.min(50, Math.round(radius)));
  const { width, height } = source;
  const out = new ImageData(new Uint8ClampedArray(source.data), width, height);
  if (r === 0 || width <= 1 || height <= 1) return out;

  const tmp = new Uint8ClampedArray(out.data.length);
  const data = out.data;

  const passHorizontal = (src: Uint8ClampedArray, dst: Uint8ClampedArray, rad: number) => {
    const windowSize = rad * 2 + 1;
    for (let y = 0; y < height; y += 1) {
      const rowOffset = y * width * 4;
      let rSum = 0;
      let gSum = 0;
      let bSum = 0;
      let aSum = 0;

      for (let i = -rad; i <= rad; i += 1) {
        const cx = Math.max(0, Math.min(width - 1, i));
        const idx = rowOffset + cx * 4;
        rSum += src[idx];
        gSum += src[idx + 1];
        bSum += src[idx + 2];
        aSum += src[idx + 3];
      }

      for (let x = 0; x < width; x += 1) {
        const dstIdx = rowOffset + x * 4;
        dst[dstIdx] = Math.round(rSum / windowSize);
        dst[dstIdx + 1] = Math.round(gSum / windowSize);
        dst[dstIdx + 2] = Math.round(bSum / windowSize);
        dst[dstIdx + 3] = Math.round(aSum / windowSize);

        const removeX = Math.max(0, Math.min(width - 1, x - rad));
        const addX = Math.max(0, Math.min(width - 1, x + rad + 1));
        const rIdx = rowOffset + removeX * 4;
        const aIdx = rowOffset + addX * 4;
        rSum += src[aIdx] - src[rIdx];
        gSum += src[aIdx + 1] - src[rIdx + 1];
        bSum += src[aIdx + 2] - src[rIdx + 2];
        aSum += src[aIdx + 3] - src[rIdx + 3];
      }
    }
  };

  const passVertical = (src: Uint8ClampedArray, dst: Uint8ClampedArray, rad: number) => {
    const windowSize = rad * 2 + 1;
    for (let x = 0; x < width; x += 1) {
      let rSum = 0;
      let gSum = 0;
      let bSum = 0;
      let aSum = 0;

      for (let i = -rad; i <= rad; i += 1) {
        const cy = Math.max(0, Math.min(height - 1, i));
        const idx = (cy * width + x) * 4;
        rSum += src[idx];
        gSum += src[idx + 1];
        bSum += src[idx + 2];
        aSum += src[idx + 3];
      }

      for (let y = 0; y < height; y += 1) {
        const dstIdx = (y * width + x) * 4;
        dst[dstIdx] = Math.round(rSum / windowSize);
        dst[dstIdx + 1] = Math.round(gSum / windowSize);
        dst[dstIdx + 2] = Math.round(bSum / windowSize);
        dst[dstIdx + 3] = Math.round(aSum / windowSize);

        const removeY = Math.max(0, Math.min(height - 1, y - rad));
        const addY = Math.max(0, Math.min(height - 1, y + rad + 1));
        const rIdx = (removeY * width + x) * 4;
        const aIdx = (addY * width + x) * 4;
        rSum += src[aIdx] - src[rIdx];
        gSum += src[aIdx + 1] - src[rIdx + 1];
        bSum += src[aIdx + 2] - src[rIdx + 2];
        aSum += src[aIdx + 3] - src[rIdx + 3];
      }
    }
  };

  const passRad = Math.max(1, Math.round(r * 0.65));
  for (let p = 0; p < 3; p += 1) {
    passHorizontal(data, tmp, passRad);
    passVertical(tmp, data, passRad);
  }
  return out;
}

/**
 * Builds a valid multi-resolution Windows/browser ICO file wrapping PNG image frames.
 */
export function buildPngIcoBlob(
  frames: Array<{ size: number; bytes: Uint8Array }>,
): Blob {
  const count = frames.length;
  const headerSize = 6 + count * 16;
  const totalBytes = headerSize + frames.reduce((acc, f) => acc + f.bytes.length, 0);
  const buffer = new ArrayBuffer(totalBytes);
  const view = new DataView(buffer);
  const out = new Uint8Array(buffer);

  // ICONDIR header
  view.setUint16(0, 0, true); // reserved
  view.setUint16(2, 1, true); // type = 1 (ICO)
  view.setUint16(4, count, true);

  let offset = headerSize;
  for (let i = 0; i < count; i += 1) {
    const f = frames[i];
    const entryPos = 6 + i * 16;
    const dimByte = f.size >= 256 ? 0 : f.size;
    view.setUint8(entryPos + 0, dimByte); // width
    view.setUint8(entryPos + 1, dimByte); // height
    view.setUint8(entryPos + 2, 0); // color palette
    view.setUint8(entryPos + 3, 0); // reserved
    view.setUint16(entryPos + 4, 1, true); // color planes
    view.setUint16(entryPos + 6, 32, true); // bits per pixel
    view.setUint32(entryPos + 8, f.bytes.length, true); // image data size
    view.setUint32(entryPos + 12, offset, true); // image offset
    out.set(f.bytes, offset);
    offset += f.bytes.length;
  }

  return new Blob([buffer], { type: 'image/x-icon' });
}

export const CHECKERBOARD_BG_CLASS =
  'bg-[url("data:image/svg+xml,%3Csvg%20xmlns=%27http://www.w3.org/2000/svg%27%20width=%2716%27%20height=%2716%27%3E%3Crect%20width=%278%27%20height=%278%27%20fill=%27%23e5e7eb%27/%3E%3Crect%20x=%278%27%20y=%278%27%20width=%278%27%20height=%278%27%20fill=%27%23e5e7eb%27/%3E%3Crect%20x=%278%27%20width=%278%27%20height=%278%27%20fill=%27%23ffffff%27/%3E%3Crect%20y=%278%27%20width=%278%27%20height=%278%27%20fill=%27%23ffffff%27/%3E%3C/svg%3E")]';
