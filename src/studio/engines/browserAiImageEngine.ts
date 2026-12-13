export type BgRemovalMode = 'standard' | 'refine';

export interface BgRemovalResult {
  blob: Blob;
  filename: string;
  previewUrl: string;
  whiteBgBlob: Blob;
  whiteBgFilename: string;
  whiteBgPreviewUrl: string;
  originalUrl: string;
  width: number;
  height: number;
  modeUsed: BgRemovalMode;
  modelLabel: string;
  hairRefined: boolean;
  edgeTrimPercent: number;
  featherPx: number;
  confidence: number;
  lowConfidence: boolean;
  maskApplied: boolean;
  removedBgPercent: number;
  foregroundPercent: number;
  warning?: string;
  summary: string;
}

export interface UpscaleResult {
  blob: Blob;
  filename: string;
  previewUrl: string;
  originalUrl: string;
  originalWidth: number;
  originalHeight: number;
  upscaledWidth: number;
  upscaledHeight: number;
  summary: string;
}

export interface ColorSwatch {
  hex: string;
  name: string;
  percentage: number;
}

export interface ImagePromptResult {
  originalUrl: string;
  width: number;
  height: number;
  aspectRatioLabel: string;
  lighting: string;
  styleCue: string;
  mood: string;
  detectedObjects: string[];
  colors: ColorSwatch[];
  midjourneyPrompt: string;
  dallePrompt: string;
  stableDiffusionPrompt: string;
  negativePrompt: string;
  summary: string;
}

export type PassportSizePreset = '35x45mm' | '2x2in' | '51x51mm';

export interface PassportPhotoResult {
  singleBlob: Blob;
  singleUrl: string;
  singleFilename: string;
  sheetBlob: Blob;
  sheetUrl: string;
  sheetFilename: string;
  presetLabel: string;
  dimensionsLabel: string;
  confidence: number;
  lowConfidence: boolean;
  maskApplied: boolean;
  removedBgPercent: number;
  centeringWarning?: string;
  summary: string;
}

export type AvatarStyle =
  | 'cartoon'
  | 'sketch'
  | 'oil-painting'
  | 'black-white'
  | 'neon'
  | 'vintage';

export interface ProfilePicResult {
  blob: Blob;
  filename: string;
  previewUrl: string;
  originalUrl: string;
  style: AvatarStyle;
  summary: string;
}

async function loadImageFromFile(file: File): Promise<{ img: HTMLImageElement; url: string }> {
  const url = URL.createObjectURL(file);
  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const el = new Image();
    el.onload = () => resolve(el);
    el.onerror = () => reject(new Error(`Could not decode image "${file.name}". Please upload a valid JPG, PNG, or WebP file.`));
    el.src = url;
  });
  return { img, url };
}

function canvasToPngBlob(canvas: HTMLCanvasElement): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (!blob) reject(new Error('Failed to encode PNG output in browser canvas.'));
      else resolve(blob);
    }, 'image/png');
  });
}

function computeSobelEdges(gray: Float32Array, w: number, h: number): Float32Array {
  const edges = new Float32Array(w * h);
  for (let y = 1; y < h - 1; y++) {
    const row = y * w;
    for (let x = 1; x < w - 1; x++) {
      const gx =
        -gray[row - w + x - 1] +
        gray[row - w + x + 1] -
        2 * gray[row + x - 1] +
        2 * gray[row + x + 1] -
        gray[row + w + x - 1] +
        gray[row + w + x + 1];
      const gy =
        -gray[row - w + x - 1] -
        2 * gray[row - w + x] -
        gray[row - w + x + 1] +
        gray[row + w + x - 1] +
        2 * gray[row + w + x] +
        gray[row + w + x + 1];
      edges[row + x] = Math.min(255, Math.sqrt(gx * gx + gy * gy) * 0.5);
    }
  }
  return edges;
}

function blobToImage(blob: Blob): Promise<{ img: HTMLImageElement; url: string }> {
  const url = URL.createObjectURL(blob);
  return new Promise((resolve, reject) => {
    const el = new Image();
    el.onload = () => resolve({ img: el, url });
    el.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('Failed to decode AI segmentation mask image.'));
    };
    el.src = url;
  });
}

interface AiSegmentationMetrics {
  confidence: number;
  lowConfidence: boolean;
  maskApplied: boolean;
  removedBgPercent: number;
  foregroundPercent: number;
  modelUsed: 'isnet' | 'isnet_fp16';
  hairRefined: boolean;
  warning?: string;
  centeringWarning?: string;
  bbox: { minX: number; minY: number; maxX: number; maxY: number } | null;
}

let bgInitRetryNonce = 0;

interface CachedNeuralMask {
  key: string;
  modelUsed: 'isnet' | 'isnet_fp16';
  maskAlphaSmall: Uint8Array;
  maskW: number;
  maskH: number;
}

let lastNeuralMaskCache: CachedNeuralMask | null = null;

function parseRawImageMimeDimensions(mimeType: string, fallbackW: number, fallbackH: number): { w: number; h: number } {
  const wMatch = /width\s*=\s*(\d+)/i.exec(mimeType);
  const hMatch = /height\s*=\s*(\d+)/i.exec(mimeType);
  return {
    w: wMatch ? Math.max(1, parseInt(wMatch[1], 10)) : fallbackW,
    h: hMatch ? Math.max(1, parseInt(hMatch[1], 10)) : fallbackH,
  };
}

/**
 * Runs real neural person/foreground segmentation via @imgly/background-removal
 * in browser (WebAssembly/ONNX) preserving exact original output resolution,
 * then applies Hair-Region Color-Line Alpha Matting, Edge-Aware Bilateral smoothing,
 * 2-3px Gaussian feathering, white/color fringe decontamination, and post-mask verification.
 */
async function segmentWithBrowserAi(
  file: File,
  srcImg: HTMLImageElement,
  options: {
    edgeTrim?: number;
    sensitivity?: number;
    refineEdges: boolean;
    hairRefinement?: boolean;
    featherPx?: number;
    onProgress?: (stage: string, pct: number) => void;
  },
): Promise<{ canvas: HTMLCanvasElement; metrics: AiSegmentationMetrics }> {
  const w = srcImg.naturalWidth || 640;
  const h = srcImg.naturalHeight || 480;
  const hairRefined = options.hairRefinement ?? true;
  const edgeTrim = Math.max(
    0,
    Math.min(
      100,
      options.edgeTrim !== undefined
        ? options.edgeTrim
        : options.sensitivity !== undefined
          ? Math.round(((options.sensitivity - 20) / 60) * 100)
          : 20,
    ),
  );
  const preferredModel: 'isnet' | 'isnet_fp16' = options.refineEdges ? 'isnet' : 'isnet_fp16';

  options.onProgress?.('Preparing full-resolution pixels', 5);

  // Step 1: Draw EXACT original full resolution source image (NEVER downscale output)
  const srcCanvas = document.createElement('canvas');
  srcCanvas.width = w;
  srcCanvas.height = h;
  const sCtx = srcCanvas.getContext('2d');
  if (!sCtx) throw new Error('Segmentation Failed - Try Again (Canvas 2D context unavailable).');
  sCtx.imageSmoothingEnabled = true;
  sCtx.imageSmoothingQuality = 'high';
  sCtx.drawImage(srcImg, 0, 0, w, h);
  const srcPixels = sCtx.getImageData(0, 0, w, h).data;

  // HD mode processes up to 1600px directly; Standard FP16 caps input tensor at 1024px (ISNet internal resolution)
  const maxModelSide = options.refineEdges ? 1600 : 1024;
  const modelScale = Math.min(1, maxModelSide / Math.max(w, h));
  const modelW = Math.max(32, Math.round(w * modelScale));
  const modelH = Math.max(32, Math.round(h * modelScale));

  const cacheKey = `${file.name}:${file.size}:${file.lastModified}:${w}x${h}:${preferredModel}`;
  let maskAlphaSmall: Uint8Array;
  let maskW = modelW;
  let maskH = modelH;
  let usedModel: 'isnet' | 'isnet_fp16' = preferredModel;

  if (lastNeuralMaskCache && lastNeuralMaskCache.key === cacheKey) {
    options.onProgress?.('Re-applying cached HD neural mask', 84);
    maskAlphaSmall = lastNeuralMaskCache.maskAlphaSmall;
    maskW = lastNeuralMaskCache.maskW;
    maskH = lastNeuralMaskCache.maskH;
    usedModel = lastNeuralMaskCache.modelUsed;
  } else {
    let modelRgbaData: Uint8ClampedArray;
    if (modelW === w && modelH === h) {
      modelRgbaData = srcPixels;
    } else {
      const modelCanvas = document.createElement('canvas');
      modelCanvas.width = modelW;
      modelCanvas.height = modelH;
      const mCtx = modelCanvas.getContext('2d');
      if (!mCtx) throw new Error('Segmentation Failed - Try Again (Model canvas unavailable).');
      mCtx.imageSmoothingEnabled = true;
      mCtx.imageSmoothingQuality = 'high';
      mCtx.drawImage(srcCanvas, 0, 0, modelW, modelH);
      modelRgbaData = mCtx.getImageData(0, 0, modelW, modelH).data;
    }

    const inputRgbaBlob = new Blob([new Uint8Array(modelRgbaData)], {
      type: `image/x-rgba8;width=${modelW};height=${modelH}`,
    });

    // Step 2: Load @imgly/background-removal & run ISNet HD model
    options.onProgress?.('Loading ISNet HD segmentation engine', 10);
    const mod = await import('@imgly/background-removal');
    const removeBackgroundFn = mod.removeBackground;
    if (typeof removeBackgroundFn !== 'function') {
      throw new Error('Segmentation Failed - Try Again (ISNet module unavailable).');
    }

    const runSegmentation = async (
      chosenModel: 'isnet' | 'isnet_fp16',
      timeoutMs: number,
    ): Promise<Blob> => {
      const fetchArgs: RequestInit =
        bgInitRetryNonce % 2 === 0 ? { cache: 'force-cache' } : { cache: 'default' };

      return Promise.race<Blob>([
        removeBackgroundFn(inputRgbaBlob, {
          model: chosenModel,
          device: 'cpu',
          proxyToWorker: false,
          rescale: true,
          fetchArgs,
          output: { format: 'image/x-rgba8', quality: 1 },
          progress: (key: string, current: number, total: number) => {
            if (!options.onProgress) return;
            const ratio = total > 0 ? Math.max(0, Math.min(1, current / total)) : 0;
            if (key.includes('onnxruntime')) {
              options.onProgress('Loading WASM AI runtime', Math.round(12 + ratio * 18));
            } else if (key.includes('fetch:/models')) {
              const label =
                chosenModel === 'isnet' ? 'Downloading ISNet HD Full model' : 'Downloading ISNet FP16 model';
              options.onProgress(label, Math.round(30 + ratio * 42));
            } else if (key.includes('compute:inference')) {
              options.onProgress('Running ISNet HD neural segmentation', 78);
            } else if (key.includes('compute:mask') || key.includes('compute:encode')) {
              options.onProgress('Extracting raw HD alpha mask', 86);
            }
          },
        }),
        new Promise<never>((_, reject) =>
          setTimeout(
            () => reject(new Error('ISNet model timed out while initializing or segmenting.')),
            timeoutMs,
          ),
        ),
      ]);
    };

    let maskBlob: Blob;
    try {
      maskBlob = await runSegmentation(preferredModel, 120000);
    } catch (primaryErr) {
      bgInitRetryNonce++;
      if (preferredModel === 'isnet') {
        options.onProgress?.('Retrying with ISNet FP16 model', 25);
        usedModel = 'isnet_fp16';
        try {
          maskBlob = await runSegmentation('isnet_fp16', 95000);
        } catch (fallbackErr) {
          bgInitRetryNonce++;
          const msg = fallbackErr instanceof Error ? fallbackErr.message : 'ISNet runtime error';
          throw new Error(`Segmentation Failed - Try Again (${msg})`);
        }
      } else {
        const msg = primaryErr instanceof Error ? primaryErr.message : 'ISNet runtime error';
        throw new Error(`Segmentation Failed - Try Again (${msg})`);
      }
    }

    // Step 3: Extract raw alpha probabilities from image/x-rgba8
    if (maskBlob.type.startsWith('image/x-rgba8') || maskBlob.type.startsWith('image/x-alpha8')) {
      const parsed = parseRawImageMimeDimensions(maskBlob.type, modelW, modelH);
      maskW = parsed.w;
      maskH = parsed.h;
      const rawBytes = new Uint8Array(await maskBlob.arrayBuffer());
      const expectedRgbaLen = maskW * maskH * 4;
      const expectedAlphaLen = maskW * maskH;
      if (rawBytes.length >= expectedRgbaLen) {
        maskAlphaSmall = new Uint8Array(maskW * maskH);
        for (let i = 0; i < maskW * maskH; i++) {
          maskAlphaSmall[i] = rawBytes[i * 4 + 3];
        }
      } else if (rawBytes.length >= expectedAlphaLen) {
        maskAlphaSmall = rawBytes.subarray(0, expectedAlphaLen);
      } else {
        throw new Error('Segmentation Failed - Try Again (Corrupted alpha mask buffer).');
      }
    } else {
      const { img: aiMaskImg, url: aiMaskUrl } = await blobToImage(maskBlob);
      try {
        maskW = aiMaskImg.naturalWidth || modelW;
        maskH = aiMaskImg.naturalHeight || modelH;
        const tempCanvas = document.createElement('canvas');
        tempCanvas.width = maskW;
        tempCanvas.height = maskH;
        const tCtx = tempCanvas.getContext('2d');
        if (!tCtx) throw new Error('Segmentation Failed - Try Again (Mask canvas unavailable).');
        tCtx.drawImage(aiMaskImg, 0, 0, maskW, maskH);
        const tData = tCtx.getImageData(0, 0, maskW, maskH).data;
        maskAlphaSmall = new Uint8Array(maskW * maskH);
        for (let i = 0; i < maskW * maskH; i++) {
          maskAlphaSmall[i] = tData[i * 4 + 3];
        }
      } finally {
        URL.revokeObjectURL(aiMaskUrl);
      }
    }

    // Validate raw neural mask BEFORE any post-processing
    let rawBg = 0;
    let rawFg = 0;
    for (let i = 0; i < maskAlphaSmall.length; i++) {
      const a = maskAlphaSmall[i];
      if (a < 64) rawBg++;
      else if (a > 192) rawFg++;
    }
    if (rawBg < maskAlphaSmall.length * 0.005 || rawFg < maskAlphaSmall.length * 0.005) {
      throw new Error(
        'Segmentation Failed - Try Again (No clear subject vs background separation found by ISNet).',
      );
    }

    lastNeuralMaskCache = {
      key: cacheKey,
      modelUsed: usedModel,
      maskAlphaSmall,
      maskW,
      maskH,
    };
  }

  options.onProgress?.('Refining hair strands & smoothing full-res edges', 90);

  // Bilinearly upscale alpha mask from maskW x maskH -> FULL original w x h
  // Keep soft probabilities down to a > 4 so hair strands are NEVER prematurely clipped!
  const total = w * h;
  const rawAlpha = new Uint8ClampedArray(total);
  const scaleX = maskW > 1 && w > 1 ? (maskW - 1) / (w - 1) : 0;
  const scaleY = maskH > 1 && h > 1 ? (maskH - 1) / (h - 1) : 0;
  const lowMistFloor = edgeTrim === 0 ? 4 : Math.round(6 + (edgeTrim / 100) * 40);

  let roughMinX = w;
  let roughMinY = h;
  let roughMaxX = -1;
  let roughMaxY = -1;

  for (let y = 0; y < h; y++) {
    const fy = y * scaleY;
    const y0 = Math.floor(fy);
    const y1 = Math.min(maskH - 1, y0 + 1);
    const wy = fy - y0;
    const row0 = y0 * maskW;
    const row1 = y1 * maskW;
    const outRow = y * w;
    for (let x = 0; x < w; x++) {
      const fx = x * scaleX;
      const x0 = Math.floor(fx);
      const x1 = Math.min(maskW - 1, x0 + 1);
      const wx = fx - x0;

      const a00 = maskAlphaSmall[row0 + x0];
      const a10 = maskAlphaSmall[row0 + x1];
      const a01 = maskAlphaSmall[row1 + x0];
      const a11 = maskAlphaSmall[row1 + x1];
      const a =
        (a00 * (1 - wx) + a10 * wx) * (1 - wy) +
        (a01 * (1 - wx) + a11 * wx) * wy;

      let alphaVal: number;
      if (a <= lowMistFloor) {
        alphaVal = 0;
      } else if (a >= 250) {
        alphaVal = 255;
      } else {
        // Gentle edge contrast remap ONLY when edgeTrim > 20; at 0% keep 100% raw soft alpha
        const trimFactor = edgeTrim <= 20 ? 0 : (edgeTrim - 20) / 80;
        const adjusted = a - trimFactor * 52 * (1 - a / 255);
        alphaVal = Math.max(0, Math.min(255, Math.round(adjusted)));
      }
      rawAlpha[outRow + x] = alphaVal;
      if (alphaVal >= 110) {
        if (x < roughMinX) roughMinX = x;
        if (x > roughMaxX) roughMaxX = x;
        if (y < roughMinY) roughMinY = y;
        if (y > roughMaxY) roughMaxY = y;
      }
    }
  }

  // Optional inward contour tightening when Edge Trim slider > 25% (up to tight 2.5px trim at 100%)
  if (edgeTrim > 25) {
    const passes = edgeTrim >= 75 ? 2 : 1;
    const blend = Math.min(1, (edgeTrim - 25) / 55);
    const tmp = new Uint8ClampedArray(rawAlpha);
    for (let pass = 0; pass < passes; pass++) {
      const srcBuf = pass === 0 ? rawAlpha : tmp;
      const dstBuf = pass === 0 ? tmp : rawAlpha;
      for (let y = 1; y < h - 1; y++) {
        const row = y * w;
        for (let x = 1; x < w - 1; x++) {
          const idx = row + x;
          const cur = srcBuf[idx];
          if (cur === 0) {
            dstBuf[idx] = 0;
            continue;
          }
          const minN = Math.min(
            srcBuf[idx - 1],
            srcBuf[idx + 1],
            srcBuf[idx - w],
            srcBuf[idx + w],
          );
          if (minN < cur) {
            dstBuf[idx] = Math.round(cur * (1 - blend) + minN * blend);
          } else {
            dstBuf[idx] = cur;
          }
        }
      }
    }
    if (passes === 1) rawAlpha.set(tmp);
  }

  // Connected-component cleanup at finer resolution ONLY removes detached background blobs,
  // WITHOUT stair-stepping subject boundaries or breaking fine top hair wisps!
  const maxMaskDim = Math.min(640, Math.max(w, h));
  const ccScale = Math.min(1, maxMaskDim / Math.max(w, h));
  const mw = Math.max(16, Math.round(w * ccScale));
  const mh = Math.max(16, Math.round(h * ccScale));
  const mTotal = mw * mh;
  const fgGrid = new Uint8Array(mTotal);
  for (let my = 0; my < mh; my++) {
    const sy = Math.min(h - 1, Math.round((my / Math.max(1, mh - 1)) * (h - 1)));
    for (let mx = 0; mx < mw; mx++) {
      const sx = Math.min(w - 1, Math.round((mx / Math.max(1, mw - 1)) * (w - 1)));
      fgGrid[my * mw + mx] = rawAlpha[sy * w + sx] >= 80 ? 1 : 0;
    }
  }

  const compLabels = new Int32Array(mTotal);
  const compSizes: number[] = [0];
  const bfsQueue = new Int32Array(mTotal);
  let nextLabel = 1;
  let maxCompSize = 0;
  for (let i = 0; i < mTotal; i++) {
    if (fgGrid[i] === 1 && compLabels[i] === 0) {
      let head = 0;
      let tail = 0;
      bfsQueue[tail++] = i;
      compLabels[i] = nextLabel;
      while (head < tail) {
        const curr = bfsQueue[head++];
        const cx = curr % mw;
        const cy = (curr - cx) / mw;
        if (cx > 0 && fgGrid[curr - 1] === 1 && compLabels[curr - 1] === 0) {
          compLabels[curr - 1] = nextLabel;
          bfsQueue[tail++] = curr - 1;
        }
        if (cx < mw - 1 && fgGrid[curr + 1] === 1 && compLabels[curr + 1] === 0) {
          compLabels[curr + 1] = nextLabel;
          bfsQueue[tail++] = curr + 1;
        }
        if (cy > 0 && fgGrid[curr - mw] === 1 && compLabels[curr - mw] === 0) {
          compLabels[curr - mw] = nextLabel;
          bfsQueue[tail++] = curr - mw;
        }
        if (cy < mh - 1 && fgGrid[curr + mw] === 1 && compLabels[curr + mw] === 0) {
          compLabels[curr + mw] = nextLabel;
          bfsQueue[tail++] = curr + mw;
        }
      }
      compSizes.push(tail);
      if (tail > maxCompSize) maxCompSize = tail;
      nextLabel++;
    }
  }

  const keepLabel = new Uint8Array(nextLabel + 1);
  const minKeepSize = Math.max(12, Math.round(maxCompSize * 0.03));
  for (let lbl = 1; lbl < nextLabel; lbl++) {
    if (compSizes[lbl] >= minKeepSize) keepLabel[lbl] = 1;
  }

  // Only remove detached distant background islands (never touch soft strands near subject silhouette)
  if (maxCompSize > 0) {
    for (let y = 0; y < h; y++) {
      const my = Math.min(mh - 1, Math.round((y / Math.max(1, h - 1)) * (mh - 1)));
      const rowOffset = y * w;
      const mRowOffset = my * mw;
      for (let x = 0; x < w; x++) {
        const mx = Math.min(mw - 1, Math.round((x / Math.max(1, w - 1)) * (mw - 1)));
        const mIdx = mRowOffset + mx;
        const lbl = compLabels[mIdx];
        if (lbl > 0 && keepLabel[lbl] === 0) {
          rawAlpha[rowOffset + x] = 0;
        }
      }
    }
  }

  // Step 3D: Hair-Region Color-Line Alpha Matting (preserves fine hair strands & fixes broken top hair!)
  const mattedAlpha = new Uint8ClampedArray(rawAlpha);
  if (hairRefined && roughMaxX > roughMinX && roughMaxY > roughMinY) {
    const subjH = roughMaxY - roughMinY;
    const hairYMin = Math.max(2, roughMinY - Math.round(subjH * 0.04));
    const hairYMax = Math.min(h - 3, roughMinY + Math.round(subjH * 0.42));
    const hairXMin = Math.max(2, roughMinX - 18);
    const hairXMax = Math.min(w - 3, roughMaxX + 18);

    for (let y = hairYMin; y <= hairYMax; y++) {
      const row = y * w;
      for (let x = hairXMin; x <= hairXMax; x++) {
        const idx = row + x;
        const a0 = rawAlpha[idx];
        // Operate strictly on hair transition / flyaway edge band
        const nearHair =
          (a0 >= 2 && a0 <= 246) ||
          (a0 === 0 &&
            (rawAlpha[idx - 2] > 18 ||
              rawAlpha[idx + 2] > 18 ||
              rawAlpha[idx - w * 2] > 18 ||
              rawAlpha[idx + w * 2] > 18));
        if (!nearHair) continue;

        let fgR = 0, fgG = 0, fgB = 0, fgCnt = 0;
        let bgR = 0, bgG = 0, bgB = 0, bgCnt = 0;
        const yS = Math.max(0, y - 7);
        const yE = Math.min(h - 1, y + 7);
        const xS = Math.max(0, x - 7);
        const xE = Math.min(w - 1, x + 7);
        for (let ny = yS; ny <= yE; ny += 2) {
          const nRow = ny * w;
          for (let nx = xS; nx <= xE; nx += 2) {
            const nIdx = nRow + nx;
            const na = rawAlpha[nIdx];
            const np = nIdx * 4;
            if (na >= 215) {
              fgR += srcPixels[np];
              fgG += srcPixels[np + 1];
              fgB += srcPixels[np + 2];
              fgCnt++;
            } else if (na <= 12) {
              bgR += srcPixels[np];
              bgG += srcPixels[np + 1];
              bgB += srcPixels[np + 2];
              bgCnt++;
            }
          }
        }

        if (fgCnt >= 2 && bgCnt >= 2) {
          const fR = fgR / fgCnt;
          const fG = fgG / fgCnt;
          const fB = fgB / fgCnt;
          const bR = bgR / bgCnt;
          const bG = bgG / bgCnt;
          const bB = bgB / bgCnt;
          const dR = fR - bR;
          const dG = fG - bG;
          const dB = fB - bB;
          const distSq = dR * dR + dG * dG + dB * dB;
          if (distSq > 900) {
            const p = idx * 4;
            const cR = srcPixels[p];
            const cG = srcPixels[p + 1];
            const cB = srcPixels[p + 2];
            const proj = ((cR - bR) * dR + (cG - bG) * dG + (cB - bB) * dB) / distSq;
            const alphaMat = Math.max(0, Math.min(255, Math.round(proj * 255)));

            if (a0 === 0) {
              // Recover missed wispy outer hair strand ONLY if color matches hair significantly better than background
              const distToFgSq = (cR - fR) ** 2 + (cG - fG) ** 2 + (cB - fB) ** 2;
              const distToBgSq = (cR - bR) ** 2 + (cG - bG) ** 2 + (cB - bB) ** 2;
              if (alphaMat > 60 && distToFgSq < distToBgSq * 0.68) {
                mattedAlpha[idx] = Math.round(alphaMat * 0.65);
              }
            } else {
              mattedAlpha[idx] = Math.max(0, Math.min(255, Math.round(a0 * 0.58 + alphaMat * 0.42)));
            }
          }
        }
      }
    }
  }

  // Step 3E: Joint Bilateral Edge-Aware Smoothing across ALL boundaries (eliminates jagged hand/leg/arm steps!)
  const bilateralAlpha = new Uint8ClampedArray(mattedAlpha);
  const invSigmaColor = 1 / (2 * 30 * 30);
  const spatialKernel = [1, 4, 6, 4, 1];
  for (let y = 2; y < h - 2; y++) {
    const row = y * w;
    for (let x = 2; x < w - 2; x++) {
      const idx = row + x;
      const a0 = mattedAlpha[idx];
      // Fast-skip deep solid interior or clear exterior
      if (
        (a0 === 255 &&
          mattedAlpha[idx - 2] === 255 &&
          mattedAlpha[idx + 2] === 255 &&
          mattedAlpha[idx - w * 2] === 255 &&
          mattedAlpha[idx + w * 2] === 255) ||
        (a0 === 0 &&
          mattedAlpha[idx - 2] === 0 &&
          mattedAlpha[idx + 2] === 0 &&
          mattedAlpha[idx - w * 2] === 0 &&
          mattedAlpha[idx + w * 2] === 0)
      ) {
        continue;
      }

      const p0 = idx * 4;
      const r0 = srcPixels[p0];
      const g0 = srcPixels[p0 + 1];
      const b0 = srcPixels[p0 + 2];
      let wSum = 0;
      let aSum = 0;
      for (let ky = -2; ky <= 2; ky++) {
        const kRow = (y + ky) * w;
        const wy = spatialKernel[ky + 2];
        for (let kx = -2; kx <= 2; kx++) {
          const nIdx = kRow + x + kx;
          const np = nIdx * 4;
          const dr = srcPixels[np] - r0;
          const dg = srcPixels[np + 1] - g0;
          const db = srcPixels[np + 2] - b0;
          const colorWeight = Math.exp(-(dr * dr + dg * dg + db * db) * invSigmaColor);
          const wt = wy * spatialKernel[kx + 2] * colorWeight;
          wSum += wt;
          aSum += mattedAlpha[nIdx] * wt;
        }
      }
      if (wSum > 0) {
        bilateralAlpha[idx] = Math.max(0, Math.min(255, Math.round(aSum / wSum)));
      }
    }
  }

  // Step 3F: Separable 2-3px Gaussian Feathering cleanly on ALL contour edges (NO hard snapbacks!)
  const requestedFeather = options.featherPx ?? (options.refineEdges ? 3 : 2);
  const radius = requestedFeather <= 0 ? 0 : requestedFeather >= 3 ? 3 : 2;
  const kernel = radius === 3 ? [1, 4, 9, 14, 9, 4, 1] : radius === 2 ? [1, 4, 6, 4, 1] : [1];
  const kSum = kernel.reduce((acc, v) => acc + v, 0);

  const horiz = new Float32Array(total);
  for (let y = 0; y < h; y++) {
    const row = y * w;
    for (let x = 0; x < w; x++) {
      const a0 = bilateralAlpha[row + x];
      if (
        x > radius &&
        x < w - radius - 1 &&
        ((a0 === 255 && bilateralAlpha[row + x - radius] === 255 && bilateralAlpha[row + x + radius] === 255) ||
          (a0 === 0 && bilateralAlpha[row + x - radius] === 0 && bilateralAlpha[row + x + radius] === 0))
      ) {
        horiz[row + x] = a0;
        continue;
      }
      let acc = 0;
      for (let k = -radius; k <= radius; k++) {
        const xx = Math.max(0, Math.min(w - 1, x + k));
        acc += bilateralAlpha[row + xx] * kernel[k + radius];
      }
      horiz[row + x] = acc / kSum;
    }
  }

  const smoothedAlpha = new Uint8ClampedArray(total);
  for (let y = 0; y < h; y++) {
    const row = y * w;
    for (let x = 0; x < w; x++) {
      const idx = row + x;
      const a0 = bilateralAlpha[idx];
      if (
        y > radius &&
        y < h - radius - 1 &&
        ((a0 === 255 && horiz[(y - radius) * w + x] === 255 && horiz[(y + radius) * w + x] === 255) ||
          (a0 === 0 && horiz[(y - radius) * w + x] === 0 && horiz[(y + radius) * w + x] === 0))
      ) {
        smoothedAlpha[idx] = a0;
        continue;
      }
      let acc = 0;
      for (let k = -radius; k <= radius; k++) {
        const yy = Math.max(0, Math.min(h - 1, y + k));
        acc += horiz[yy * w + x] * kernel[k + radius];
      }
      const blurred = acc / kSum;
      if (blurred < 2) smoothedAlpha[idx] = 0;
      else if (blurred > 253) smoothedAlpha[idx] = 255;
      else smoothedAlpha[idx] = Math.max(0, Math.min(255, Math.round(blurred)));
    }
  }

  // Step 4: Apply alpha mask to full-res canvas + Background Spill / White-Halo Decontamination
  const outCanvas = document.createElement('canvas');
  outCanvas.width = w;
  outCanvas.height = h;
  const oCtx = outCanvas.getContext('2d');
  if (!oCtx) throw new Error('Segmentation Failed - Try Again (Output canvas unavailable).');
  const outImgData = oCtx.createImageData(w, h);
  const outData = outImgData.data;

  let uncertainCount = 0;
  let topSideBorderLeak = 0;
  let topSideBorderTotal = 0;
  let minX = w;
  let minY = h;
  let maxX = -1;
  let maxY = -1;

  for (let y = 0; y < h; y++) {
    const row = y * w;
    for (let x = 0; x < w; x++) {
      const idx = row + x;
      const p = idx * 4;
      const a = smoothedAlpha[idx];

      if (y < 2 || x < 2 || x >= w - 2) {
        topSideBorderTotal++;
        if (a > 128) topSideBorderLeak++;
      }
      if (a >= 128) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
      if (a > 24 && a < 220) {
        uncertainCount++;
      }

      if (a === 0) {
        outData[p] = 0;
        outData[p + 1] = 0;
        outData[p + 2] = 0;
        outData[p + 3] = 0;
      } else {
        // Also check outer solid rim (249..255) right adjacent to transition edge to strip white/green light wrap
        const nearEdge =
          a < 248 ||
          (x > 1 && x < w - 2 && y > 1 && y < h - 2 &&
            (smoothedAlpha[idx - 2] < 190 ||
              smoothedAlpha[idx + 2] < 190 ||
              smoothedAlpha[idx - w * 2] < 190 ||
              smoothedAlpha[idx + w * 2] < 190));

        if (!nearEdge) {
          outData[p] = srcPixels[p];
          outData[p + 1] = srcPixels[p + 1];
          outData[p + 2] = srcPixels[p + 2];
          outData[p + 3] = a;
        } else {
          let fgR = 0, fgG = 0, fgB = 0, fgW = 0;
          let bgR = 0, bgG = 0, bgB = 0, bgW = 0;
          const searchR = options.refineEdges ? 7 : 5;
          const yStart = Math.max(0, y - searchR);
          const yEnd = Math.min(h - 1, y + searchR);
          const xStart = Math.max(0, x - searchR);
          const xEnd = Math.min(w - 1, x + searchR);
          for (let ny = yStart; ny <= yEnd; ny += 2) {
            const nRow = ny * w;
            for (let nx = xStart; nx <= xEnd; nx += 2) {
              const nIdx = nRow + nx;
              const na = smoothedAlpha[nIdx];
              const np = nIdx * 4;
              if (na >= 232) {
                fgR += srcPixels[np];
                fgG += srcPixels[np + 1];
                fgB += srcPixels[np + 2];
                fgW++;
              } else if (na <= 12) {
                bgR += srcPixels[np];
                bgG += srcPixels[np + 1];
                bgB += srcPixels[np + 2];
                bgW++;
              }
            }
          }

          const sr = srcPixels[p];
          const sg = srcPixels[p + 1];
          const sb = srcPixels[p + 2];

          if (fgW > 0) {
            const fR = fgR / fgW;
            const fG = fgG / fgW;
            const fB = fgB / fgW;
            let cleanR = fR;
            let cleanG = fG;
            let cleanB = fB;

            if (bgW > 0 && a < 245) {
              const bR = bgR / bgW;
              const bG = bgG / bgW;
              const bB = bgB / bgW;
              const alphaNorm = Math.max(0.28, a / 255);
              const uR = Math.max(0, Math.min(255, (sr - (1 - alphaNorm) * bR) / alphaNorm));
              const uG = Math.max(0, Math.min(255, (sg - (1 - alphaNorm) * bG) / alphaNorm));
              const uB = Math.max(0, Math.min(255, (sb - (1 - alphaNorm) * bB) / alphaNorm));
              cleanR = uR * 0.5 + fR * 0.5;
              cleanG = uG * 0.5 + fG * 0.5;
              cleanB = uB * 0.5 + fB * 0.5;
            }

            const pull = a >= 245 ? 0.35 : Math.min(0.88, 0.38 + (1 - a / 255) * 0.65);
            outData[p] = Math.round(sr * (1 - pull) + cleanR * pull);
            outData[p + 1] = Math.round(sg * (1 - pull) + cleanG * pull);
            outData[p + 2] = Math.round(sb * (1 - pull) + cleanB * pull);
          } else {
            outData[p] = sr;
            outData[p + 1] = sg;
            outData[p + 2] = sb;
          }
          outData[p + 3] = a;
        }
      }
    }
  }

  oCtx.putImageData(outImgData, 0, 0);

  // Step 5: Audit ACTUAL output canvas pixel alpha channel — NEVER fake numbers!
  const verifiedPixels = oCtx.getImageData(0, 0, w, h).data;
  let transparentBgPixels = 0;
  let opaqueFgPixels = 0;
  for (let i = 0; i < total; i++) {
    const finalAlpha = verifiedPixels[i * 4 + 3];
    if (finalAlpha < 128) transparentBgPixels++;
    else opaqueFgPixels++;
  }

  const removedBgPercent = Number(((transparentBgPixels / Math.max(1, total)) * 100).toFixed(1));
  const foregroundPercent = Number(((opaqueFgPixels / Math.max(1, total)) * 100).toFixed(1));
  const maskApplied = transparentBgPixels >= total * 0.01 && opaqueFgPixels >= total * 0.01;

  if (!maskApplied) {
    throw new Error(
      `Segmentation Failed - Try Again (Mask Applied: NO, Background Pixels Removed: ${removedBgPercent}%).`,
    );
  }

  // Real confidence computed ONLY AFTER verified mask application succeeds
  const fgRatio = opaqueFgPixels / Math.max(1, total);
  const uncertainRatio = uncertainCount / Math.max(1, opaqueFgPixels + 1);
  const borderLeakRatio = topSideBorderLeak / Math.max(1, topSideBorderTotal);

  let score = usedModel === 'isnet' ? 96 : 94;
  if (fgRatio < 0.03) score -= 45;
  else if (fgRatio < 0.08) score -= 18;
  else if (fgRatio > 0.88) score -= 35;
  else if (fgRatio > 0.78) score -= 12;

  if (uncertainRatio > 0.35) score -= 32;
  else if (uncertainRatio > 0.2) score -= 16;
  else if (uncertainRatio > 0.1) score -= 6;

  if (borderLeakRatio > 0.45) score -= 24;
  else if (borderLeakRatio > 0.25) score -= 10;

  const confidence = Math.max(18, Math.min(99, Math.round(score)));
  const lowConfidence = confidence < 70;
  const warning = lowConfidence
    ? 'Low confidence — try a clearer photo with plain background and good lighting.'
    : undefined;

  const bbox = maxX >= minX && maxY >= minY ? { minX, minY, maxX, maxY } : null;
  let centeringWarning: string | undefined;
  if (!bbox || fgRatio < 0.04) {
    centeringWarning = 'Subject not clearly detected. Use a front-facing photo with clear lighting and plain background.';
  } else {
    const subjectH = Math.max(1, bbox.maxY - bbox.minY);
    const subjectW = Math.max(1, bbox.maxX - bbox.minX);
    const subjectCenterX = ((bbox.minX + bbox.maxX) / 2) / w;
    const subjectWidthRatio = subjectW / w;

    const headYStart = Math.min(h - 1, bbox.minY + Math.round(subjectH * 0.1));
    const headYEnd = Math.min(h - 1, bbox.minY + Math.round(subjectH * 0.34));
    let headLeftSum = 0;
    let headRightSum = 0;
    let headRowCount = 0;
    for (let y = headYStart; y <= headYEnd; y += 2) {
      const row = y * w;
      let lx = -1;
      let rx = -1;
      for (let x = bbox.minX; x <= bbox.maxX; x++) {
        if (smoothedAlpha[row + x] >= 128) {
          if (lx === -1) lx = x;
          rx = x;
        }
      }
      if (lx !== -1 && rx > lx) {
        headLeftSum += lx;
        headRightSum += rx;
        headRowCount++;
      }
    }

    const avgHeadLeft = headRowCount > 0 ? headLeftSum / headRowCount : bbox.minX;
    const avgHeadRight = headRowCount > 0 ? headRightSum / headRowCount : bbox.maxX;
    const headMidX = (avgHeadLeft + avgHeadRight) / 2;
    const shoulderMidX = (bbox.minX + bbox.maxX) / 2;
    const headShiftVsTorso = Math.abs(headMidX - shoulderMidX) / Math.max(1, subjectW);
    const leftHalf = headMidX - bbox.minX;
    const rightHalf = bbox.maxX - headMidX;
    const earSymmetryRatio = Math.min(leftHalf, rightHalf) / Math.max(1, Math.max(leftHalf, rightHalf));

    if (Math.abs(subjectCenterX - 0.5) > 0.13 || bbox.minX <= 2 || bbox.maxX >= w - 3 || bbox.minY <= 1) {
      centeringWarning = 'Face or ears appear off-center or cropped at the edge. Center your face straight ahead with both ears visible.';
    } else if (headShiftVsTorso > 0.14 || earSymmetryRatio < 0.62) {
      centeringWarning = 'Head looks turned or tilted (one ear may be hidden). Please face the camera straight-on so both ears are clearly visible.';
    } else if (subjectWidthRatio < 0.22) {
      centeringWarning = 'Subject is too far from the camera. Upload a closer front-facing headshot with face centered and both ears visible.';
    }
  }

  return {
    canvas: outCanvas,
    metrics: {
      confidence,
      lowConfidence,
      maskApplied,
      removedBgPercent,
      foregroundPercent,
      modelUsed: usedModel,
      hairRefined,
      warning,
      centeringWarning,
      bbox,
    },
  };
}

// =============================================================================
// 1. BACKGROUND REMOVER (IMAGE STUDIO)
// =============================================================================
export async function removeBackgroundBrowser(
  file: File,
  options: {
    edgeTrim?: number;
    sensitivity?: number;
    mode?: BgRemovalMode;
    hairRefinement?: boolean;
    featherPx?: number;
    onProgress?: (stage: string, pct: number) => void;
  } = {},
): Promise<BgRemovalResult> {
  const { img, url: originalUrl } = await loadImageFromFile(file);
  const baseName = file.name.replace(/\.[^.]+$/, '') || 'photo';
  const w = img.naturalWidth || 640;
  const h = img.naturalHeight || 480;
  const edgeTrim = Math.max(0, Math.min(100, options.edgeTrim ?? 20));
  const modeUsed: BgRemovalMode = options.mode ?? 'refine';
  const refineEdges = modeUsed === 'refine';
  const hairRefinement = options.hairRefinement ?? true;
  const featherPx = options.featherPx ?? (refineEdges ? 3 : 2);

  try {
    const { canvas, metrics } = await segmentWithBrowserAi(file, img, {
      edgeTrim,
      sensitivity: options.sensitivity,
      refineEdges,
      hairRefinement,
      featherPx,
      onProgress: options.onProgress,
    });

    options.onProgress?.('Encoding Full HD PNG outputs', 96);
    const pngBlob = await canvasToPngBlob(canvas);
    const previewUrl = URL.createObjectURL(pngBlob);

    // Composite full-resolution White Studio Background PNG
    const whiteCanvas = document.createElement('canvas');
    whiteCanvas.width = w;
    whiteCanvas.height = h;
    const wCtx = whiteCanvas.getContext('2d');
    if (!wCtx) throw new Error('White background canvas unavailable.');
    wCtx.fillStyle = '#FFFFFF';
    wCtx.fillRect(0, 0, w, h);
    wCtx.drawImage(canvas, 0, 0);
    const whiteBgBlob = await canvasToPngBlob(whiteCanvas);
    const whiteBgPreviewUrl = URL.createObjectURL(whiteBgBlob);

    const modelLabel =
      metrics.modelUsed === 'isnet' ? 'ISNet HD Full + Hair' : 'ISNet FP16';

    const summary = metrics.lowConfidence
      ? `${modelLabel} (${metrics.confidence}% confidence): Removed ${metrics.removedBgPercent}% background at full ${w}×${h}px.`
      : `${modelLabel} (${metrics.confidence}% confidence): Mask Applied = YES, removed ${metrics.removedBgPercent}% background at full ${w}×${h}px with ${featherPx}px Gaussian feather${metrics.hairRefined ? ' & hair alpha matting' : ''}.`;

    return {
      blob: pngBlob,
      filename: `${baseName}-no-bg-hd.png`,
      previewUrl,
      whiteBgBlob,
      whiteBgFilename: `${baseName}-white-bg-hd.png`,
      whiteBgPreviewUrl,
      originalUrl,
      width: w,
      height: h,
      modeUsed,
      modelLabel,
      hairRefined: metrics.hairRefined,
      edgeTrimPercent: edgeTrim,
      featherPx,
      confidence: metrics.confidence,
      lowConfidence: metrics.lowConfidence,
      maskApplied: metrics.maskApplied,
      removedBgPercent: metrics.removedBgPercent,
      foregroundPercent: metrics.foregroundPercent,
      warning: metrics.warning,
      summary,
    };
  } catch (err) {
    URL.revokeObjectURL(originalUrl);
    throw err;
  }
}

// =============================================================================
// 2. IMAGE UPSCALER 2X (GIF & VIDEO STUDIO)
// =============================================================================
export async function upscaleImage2xBrowser(
  file: File,
  sharpenPercent = 55,
): Promise<UpscaleResult> {
  const { img, url: originalUrl } = await loadImageFromFile(file);
  const baseName = file.name.replace(/\.[^.]+$/, '') || 'image';
  const origW = img.naturalWidth || 640;
  const origH = img.naturalHeight || 480;

  // Compute safe 2x dimensions (cap extreme 4K+ inputs at 3840px longest edge)
  const rawW = origW * 2;
  const rawH = origH * 2;
  const capRatio = Math.min(1, 3840 / Math.max(rawW, rawH));
  const outW = Math.max(2, Math.round(rawW * capRatio));
  const outH = Math.max(2, Math.round(rawH * capRatio));

  // Two-pass progressive resize improves bicubic smoothness
  const midCanvas = document.createElement('canvas');
  midCanvas.width = Math.round((origW + outW) / 2);
  midCanvas.height = Math.round((origH + outH) / 2);
  const mCtx = midCanvas.getContext('2d');
  if (!mCtx) throw new Error('Canvas unavailable.');
  mCtx.imageSmoothingEnabled = true;
  mCtx.imageSmoothingQuality = 'high';
  mCtx.drawImage(img, 0, 0, midCanvas.width, midCanvas.height);

  const outCanvas = document.createElement('canvas');
  outCanvas.width = outW;
  outCanvas.height = outH;
  const oCtx = outCanvas.getContext('2d');
  if (!oCtx) throw new Error('Output canvas unavailable.');
  oCtx.imageSmoothingEnabled = true;
  oCtx.imageSmoothingQuality = 'high';
  oCtx.drawImage(midCanvas, 0, 0, outW, outH);

  // Unsharp-mask 3x3 sharpening convolution
  const amount = Math.max(0, Math.min(1, sharpenPercent / 100)) * 0.75;
  if (amount > 0.02) {
    const imgData = oCtx.getImageData(0, 0, outW, outH);
    const src = imgData.data;
    const copy = new Uint8ClampedArray(src);
    const rowBytes = outW * 4;

    for (let y = 1; y < outH - 1; y++) {
      const yOff = y * rowBytes;
      for (let x = 1; x < outW - 1; x++) {
        const p = yOff + x * 4;
        for (let c = 0; c < 3; c++) {
          const center = copy[p + c];
          const blur =
            (copy[p - rowBytes + c] +
              copy[p + rowBytes + c] +
              copy[p - 4 + c] +
              copy[p + 4 + c]) *
            0.25;
          const sharpened = center + (center - blur) * (1 + amount * 1.4);
          src[p + c] = sharpened < 0 ? 0 : sharpened > 255 ? 255 : Math.round(sharpened);
        }
      }
    }
    oCtx.putImageData(imgData, 0, 0);
  }

  const blob = await canvasToPngBlob(outCanvas);
  const previewUrl = URL.createObjectURL(blob);
  return {
    blob,
    filename: `${baseName}-upscaled-2x.png`,
    previewUrl,
    originalUrl,
    originalWidth: origW,
    originalHeight: origH,
    upscaledWidth: outW,
    upscaledHeight: outH,
    summary: `Browser version (2x Canvas Upscaling + Unsharp Mask): Enhanced from ${origW}×${origH}px to ${outW}×${outH}px locally with zero cloud AI API.`,
  };
}

// =============================================================================
// 4. IMAGE TO PROMPTS (WRITING STUDIO)
// =============================================================================
function rgbToHex(r: number, g: number, b: number): string {
  return (
    '#' +
    [r, g, b]
      .map((n) => Math.max(0, Math.min(255, Math.round(n))).toString(16).padStart(2, '0'))
      .join('')
      .toUpperCase()
  );
}

function describeColorName(r: number, g: number, b: number): string {
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) / 2;
  const sat = max === min ? 0 : (max - min) / (l > 127 ? 510 - max - min : max + min);
  if (l < 42) return 'Deep Charcoal';
  if (l > 225 && sat < 0.16) return 'Soft Ivory White';
  if (sat < 0.14) return l > 145 ? 'Silver Gray' : 'Slate Gray';

  let hue = 0;
  if (max === r) hue = ((g - b) / (max - min)) * 60;
  else if (max === g) hue = (2 + (b - r) / (max - min)) * 60;
  else hue = (4 + (r - g) / (max - min)) * 60;
  if (hue < 0) hue += 360;

  const prefix = l > 175 ? 'Pastel ' : l < 85 ? 'Deep ' : 'Vibrant ';
  if (hue < 18 || hue >= 342) return `${prefix}Crimson Red`;
  if (hue < 42) return `${prefix}Amber Orange`;
  if (hue < 68) return `${prefix}Golden Yellow`;
  if (hue < 160) return `${prefix}Emerald Green`;
  if (hue < 195) return `${prefix}Teal Cyan`;
  if (hue < 252) return `${prefix}Cobalt Blue`;
  if (hue < 292) return `${prefix}Violet Purple`;
  return `${prefix}Magenta Rose`;
}

function computeAspectRatioTag(w: number, h: number): string {
  const ratio = w / Math.max(1, h);
  if (Math.abs(ratio - 1) < 0.1) return '1:1';
  if (Math.abs(ratio - 16 / 9) < 0.16) return '16:9';
  if (Math.abs(ratio - 9 / 16) < 0.12) return '9:16';
  if (Math.abs(ratio - 4 / 3) < 0.12) return '4:3';
  if (Math.abs(ratio - 3 / 4) < 0.12) return '3:4';
  return ratio > 1 ? '3:2' : '2:3';
}

export async function analyzeImageToPromptsBrowser(file: File): Promise<ImagePromptResult> {
  const { img, url: originalUrl } = await loadImageFromFile(file);
  const w = img.naturalWidth || 640;
  const h = img.naturalHeight || 480;

  const sampleSize = 140;
  const canvas = document.createElement('canvas');
  canvas.width = sampleSize;
  canvas.height = sampleSize;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas unavailable.');
  ctx.drawImage(img, 0, 0, sampleSize, sampleSize);

  const imgData = ctx.getImageData(0, 0, sampleSize, sampleSize);
  const data = imgData.data;
  const total = sampleSize * sampleSize;
  const gray = new Float32Array(total);

  const buckets = new Map<string, { count: number; rSum: number; gSum: number; bSum: number }>();
  let lumSum = 0;
  let warmDiffSum = 0;
  let satSum = 0;
  let skyBluePixels = 0;
  let foliageGreenPixels = 0;
  let skinTonePixels = 0;

  for (let i = 0; i < total; i++) {
    const p = i * 4;
    const r = data[p];
    const g = data[p + 1];
    const b = data[p + 2];
    const y = Math.floor(i / sampleSize);

    const lum = 0.299 * r + 0.587 * g + 0.114 * b;
    gray[i] = lum;
    lumSum += lum;
    warmDiffSum += r - b;

    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    const sat = max === 0 ? 0 : (max - min) / max;
    satSum += sat;

    if (y < sampleSize * 0.42 && b > r + 18 && b > 105 && g > 75) skyBluePixels++;
    if (g > r + 12 && g > b + 10 && g > 65) foliageGreenPixels++;
    if (r > 95 && g > 45 && b > 25 && r > g && g > b && r - g > 14 && y > sampleSize * 0.15) {
      skinTonePixels++;
    }

    // Quantize into 24x24x24 bins for dominant color clustering
    const qr = r >> 5;
    const qg = g >> 5;
    const qb = b >> 5;
    const key = `${qr}-${qg}-${qb}`;
    const entry = buckets.get(key);
    if (entry) {
      entry.count++;
      entry.rSum += r;
      entry.gSum += g;
      entry.bSum += b;
    } else {
      buckets.set(key, { count: 1, rSum: r, gSum: g, bSum: b });
    }
  }

  const edges = computeSobelEdges(gray, sampleSize, sampleSize);
  let strongEdges = 0;
  let horizVertEdges = 0;
  for (let i = 0; i < total; i++) {
    if (edges[i] > 38) strongEdges++;
    if (edges[i] > 65) horizVertEdges++;
  }

  const sortedClusters = Array.from(buckets.values()).sort((a, b) => b.count - a.count);
  const colors: ColorSwatch[] = [];
  for (const c of sortedClusters) {
    const r = Math.round(c.rSum / c.count);
    const g = Math.round(c.gSum / c.count);
    const b = Math.round(c.bSum / c.count);
    const distinct = colors.every((existing) => {
      const er = parseInt(existing.hex.slice(1, 3), 16);
      const eg = parseInt(existing.hex.slice(3, 5), 16);
      const eb = parseInt(existing.hex.slice(5, 7), 16);
      return Math.hypot(r - er, g - eg, b - eb) > 48;
    });
    if (distinct) {
      colors.push({
        hex: rgbToHex(r, g, b),
        name: describeColorName(r, g, b),
        percentage: Math.max(1, Math.round((c.count / total) * 100)),
      });
    }
    if (colors.length >= 5) break;
  }

  const avgLum = lumSum / total;
  const avgSat = satSum / total;
  const avgWarm = warmDiffSum / total;
  const edgeRatio = strongEdges / total;

  const lighting =
    avgLum > 180
      ? 'High-key bright airy daylight'
      : avgLum > 120
      ? 'Balanced natural softbox lighting'
      : avgLum > 75
      ? 'Dramatic directional studio lighting'
      : 'Low-key moody chiaroscuro shadows';

  const mood =
    avgSat < 0.09
      ? 'Monochrome editorial timeless mood'
      : avgWarm > 18
      ? 'Warm golden-hour inviting atmosphere'
      : avgWarm < -14
      ? 'Cool crisp cinematic tone'
      : avgSat > 0.42
      ? 'Vibrant energetic high-chroma atmosphere'
      : 'Harmonious balanced organic palette';

  const styleCue =
    edgeRatio > 0.24
      ? 'Highly detailed intricate texture & crisp focus'
      : edgeRatio > 0.12
      ? 'Clean sharp editorial photography look'
      : 'Minimalist smooth gradient / clean graphic style';

  const detectedObjects: string[] = [];
  if (skinTonePixels / total > 0.08) detectedObjects.push('Portrait / Human Subject');
  if (skyBluePixels / (total * 0.42) > 0.18) detectedObjects.push('Open Sky / Horizon');
  if (foliageGreenPixels / total > 0.1) detectedObjects.push('Natural Foliage / Greenery');
  if (horizVertEdges / total > 0.1) detectedObjects.push('Architectural / Structured Geometry');
  if (avgSat < 0.08) detectedObjects.push('Monochrome Tone Study');
  if (!detectedObjects.length) detectedObjects.push('Centered Focal Subject & Clean Backdrop');

  const ar = computeAspectRatioTag(w, h);
  const aspectRatioLabel = `${w}×${h}px (--ar ${ar})`;
  const colorSummary = colors
    .slice(0, 3)
    .map((c) => `${c.name.toLowerCase()} (${c.hex})`)
    .join(', ');
  const subjectText = detectedObjects.slice(0, 3).join(', ').toLowerCase();

  const midjourneyPrompt = `${subjectText}, color palette of ${colorSummary}, ${lighting.toLowerCase()}, ${mood.toLowerCase()}, ${styleCue.toLowerCase()}, ultra crisp composition, depth of field --ar ${ar} --v 6.1 --style raw`;

  const dallePrompt = `Create a refined visual composition featuring ${subjectText}. Use a cohesive palette anchored by ${colorSummary}. Illuminate the scene with ${lighting.toLowerCase()} to evoke a ${mood.toLowerCase()}, rendered with ${styleCue.toLowerCase()} in clean ${ar} framing.`;

  const stableDiffusionPrompt = `(masterpiece, best quality:1.2), ${subjectText}, color palette [${colors.map((c) => c.name.toLowerCase()).join(', ')}], ${lighting.toLowerCase()}, ${mood.toLowerCase()}, ${styleCue.toLowerCase()}, crisp natural textures, balanced ${ar} composition`;

  const negativePrompt =
    'lowres, blurry, oversaturated artifacts, distorted geometry, watermark, signature, cluttered background, harsh clipping';

  return {
    originalUrl,
    width: w,
    height: h,
    aspectRatioLabel,
    lighting,
    styleCue,
    mood,
    detectedObjects,
    colors,
    midjourneyPrompt,
    dallePrompt,
    stableDiffusionPrompt,
    negativePrompt,
    summary: `Browser version (Canvas Visual Analysis): Extracted ${colors.length} dominant colors, ${detectedObjects.length} scene cues, lighting, and 3 ready prompts locally.`,
  };
}

// =============================================================================
// 5. PASSPORT PHOTO MAKER (NOTION STUDIO)
// =============================================================================
const PASSPORT_SPECS: Record<
  PassportSizePreset,
  { widthPx: number; heightPx: number; label: string; mmLabel: string }
> = {
  '35x45mm': {
    widthPx: 413,
    heightPx: 531,
    label: '35 × 45 mm (EU / India / UK)',
    mmLabel: '35×45 mm @ 300 DPI',
  },
  '2x2in': {
    widthPx: 600,
    heightPx: 600,
    label: '2 × 2 inch (US Standard)',
    mmLabel: '2×2 inch (600×600 px) @ 300 DPI',
  },
  '51x51mm': {
    widthPx: 602,
    heightPx: 602,
    label: '51 × 51 mm (Visa Square)',
    mmLabel: '51×51 mm (602×602 px) @ 300 DPI',
  },
};

export async function generatePassportPhotosBrowser(
  file: File,
  options: {
    preset?: PassportSizePreset;
    whiteBackground?: boolean;
    verticalOffset?: number;
    sensitivity?: number;
    refineEdges?: boolean;
    featherPx?: number;
    onProgress?: (stage: string, pct: number) => void;
  } = {},
): Promise<PassportPhotoResult> {
  const { img, url: tempUrl } = await loadImageFromFile(file);
  try {
    const preset = options.preset || '35x45mm';
    const whiteBg = options.whiteBackground ?? true;
    const verticalOffset = Math.max(-35, Math.min(35, options.verticalOffset ?? 0));
    const spec = PASSPORT_SPECS[preset];
    const baseName = file.name.replace(/\.[^.]+$/, '') || 'passport';

    // Run shared AI person segmentation so white shirts/collars remain intact and hair/shoulders are cleanly separated
    const { canvas: cutCanvas, metrics } = await segmentWithBrowserAi(file, img, {
      edgeTrim: 20,
      sensitivity: options.sensitivity,
      refineEdges: Boolean(options.refineEdges),
      hairRefinement: true,
      featherPx: options.featherPx ?? 3,
      onProgress: options.onProgress,
    });

    let sourceCanvas: HTMLCanvasElement;
    if (whiteBg) {
      sourceCanvas = document.createElement('canvas');
      sourceCanvas.width = cutCanvas.width;
      sourceCanvas.height = cutCanvas.height;
      const sCtx = sourceCanvas.getContext('2d');
      if (!sCtx) throw new Error('Passport canvas unavailable.');
      sCtx.fillStyle = '#FFFFFF';
      sCtx.fillRect(0, 0, sourceCanvas.width, sourceCanvas.height);
      sCtx.drawImage(cutCanvas, 0, 0);
    } else {
      sourceCanvas = document.createElement('canvas');
      sourceCanvas.width = img.naturalWidth || 600;
      sourceCanvas.height = img.naturalHeight || 600;
      const sCtx = sourceCanvas.getContext('2d');
      if (!sCtx) throw new Error('Passport canvas unavailable.');
      sCtx.drawImage(img, 0, 0);
    }

    // Center-crop / cover into exact passport dimensions using detected subject bounding box for proper headroom
    const singleCanvas = document.createElement('canvas');
    singleCanvas.width = spec.widthPx;
    singleCanvas.height = spec.heightPx;
    const pCtx = singleCanvas.getContext('2d');
    if (!pCtx) throw new Error('Passport single canvas unavailable.');
    pCtx.fillStyle = '#FFFFFF';
    pCtx.fillRect(0, 0, spec.widthPx, spec.heightPx);

    const srcRatio = sourceCanvas.width / Math.max(1, sourceCanvas.height);
    const dstRatio = spec.widthPx / spec.heightPx;
    let sx = 0;
    let sy = 0;
    let sw = sourceCanvas.width;
    let sh = sourceCanvas.height;

    const bboxCenterX = metrics.bbox
      ? (metrics.bbox.minX + metrics.bbox.maxX) / 2
      : sourceCanvas.width / 2;

    if (srcRatio > dstRatio) {
      sw = Math.round(sourceCanvas.height * dstRatio);
      sx = Math.max(0, Math.min(sourceCanvas.width - sw, Math.round(bboxCenterX - sw / 2)));
      const shiftPx = Math.round((verticalOffset / 100) * sh);
      sy = Math.max(0, Math.min(sourceCanvas.height - sh, shiftPx));
    } else {
      sh = Math.round(sourceCanvas.width / dstRatio);
      const topAnchor = metrics.bbox
        ? Math.max(0, metrics.bbox.minY - Math.round(sh * 0.1))
        : Math.round((sourceCanvas.height - sh) * 0.22);
      const shiftPx = Math.round((verticalOffset / 100) * sh);
      sy = Math.max(0, Math.min(sourceCanvas.height - sh, topAnchor + shiftPx));
    }

    pCtx.imageSmoothingEnabled = true;
    pCtx.imageSmoothingQuality = 'high';
    pCtx.drawImage(sourceCanvas, sx, sy, sw, sh, 0, 0, spec.widthPx, spec.heightPx);

    const singleBlob = await canvasToPngBlob(singleCanvas);
    const singleUrl = URL.createObjectURL(singleBlob);

    // 4-Photo Printable Sheet (6x4 inch @ 300 DPI = 1800 x 1200 px, clean white sheet)
    const sheetW = 1800;
    const sheetH = 1200;
    const sheetCanvas = document.createElement('canvas');
    sheetCanvas.width = sheetW;
    sheetCanvas.height = sheetH;
    const shCtx = sheetCanvas.getContext('2d');
    if (!shCtx) throw new Error('Sheet canvas unavailable.');
    shCtx.fillStyle = '#FFFFFF';
    shCtx.fillRect(0, 0, sheetW, sheetH);

    // Scale 4 photos cleanly to fit 2x2 grid on 1800x1200 sheet preserving true proportions
    const maxSlotW = 720;
    const maxSlotH = 480;
    const slotScale = Math.min(1, maxSlotW / spec.widthPx, maxSlotH / spec.heightPx);
    const drawW = Math.round(spec.widthPx * slotScale);
    const drawH = Math.round(spec.heightPx * slotScale);
    const gapX = 96;
    const gapY = 72;
    const totalGridW = drawW * 2 + gapX;
    const totalGridH = drawH * 2 + gapY;
    const startX = Math.round((sheetW - totalGridW) / 2);
    const startY = Math.round((sheetH - totalGridH) / 2) - 18;

    shCtx.fillStyle = '#111111';
    shCtx.font = 'bold 26px "Plus Jakarta Sans", Arial, sans-serif';
    shCtx.textAlign = 'center';
    shCtx.fillText(`Passport Print Sheet (4 Photos) — ${spec.mmLabel}`, sheetW / 2, 54);

    for (let row = 0; row < 2; row++) {
      for (let col = 0; col < 2; col++) {
        const x = startX + col * (drawW + gapX);
        const y = startY + row * (drawH + gapY);
        shCtx.drawImage(singleCanvas, x, y, drawW, drawH);
        shCtx.strokeStyle = '#E5E7EB';
        shCtx.lineWidth = 1.5;
        shCtx.strokeRect(x, y, drawW, drawH);

        // Corner cut marks
        shCtx.strokeStyle = '#9CA3AF';
        shCtx.lineWidth = 2;
        const m = 18;
        shCtx.beginPath();
        shCtx.moveTo(x - m, y);
        shCtx.lineTo(x + 8, y);
        shCtx.moveTo(x, y - m);
        shCtx.lineTo(x, y + 8);
        shCtx.moveTo(x + drawW + m, y);
        shCtx.lineTo(x + drawW - 8, y);
        shCtx.moveTo(x + drawW, y - m);
        shCtx.lineTo(x + drawW, y + 8);
        shCtx.moveTo(x - m, y + drawH);
        shCtx.lineTo(x + 8, y + drawH);
        shCtx.moveTo(x, y + drawH + m);
        shCtx.lineTo(x, y + drawH - 8);
        shCtx.moveTo(x + drawW + m, y + drawH);
        shCtx.lineTo(x + drawW - 8, y + drawH);
        shCtx.moveTo(x + drawW, y + drawH + m);
        shCtx.lineTo(x + drawW, y + drawH - 8);
        shCtx.stroke();
      }
    }

    shCtx.fillStyle = '#6B7280';
    shCtx.font = '18px Arial, sans-serif';
    shCtx.fillText(
      'Print at 100% scale (4×6 in / A6) — freetoolsnosignup.com Image Studio',
      sheetW / 2,
      sheetH - 36,
    );

    const sheetBlob = await canvasToPngBlob(sheetCanvas);
    const sheetUrl = URL.createObjectURL(sheetBlob);

    const summary = metrics.lowConfidence
      ? `AI Passport Cutout (${metrics.confidence}% confidence): Low confidence — try photo with plain background, face clear, good light.`
      : `Created ${spec.label} passport cutout${whiteBg ? ' on pure white #FFFFFF studio background' : ''} (${metrics.confidence}% AI confidence) plus 4-photo printable layout sheet.`;

    return {
      singleBlob,
      singleUrl,
      singleFilename: `${baseName}-${preset}-passport.png`,
      sheetBlob,
      sheetUrl,
      sheetFilename: `${baseName}-${preset}-4photo-sheet.png`,
      presetLabel: spec.label,
      dimensionsLabel: `${spec.widthPx}×${spec.heightPx} px (${spec.mmLabel})`,
      confidence: metrics.confidence,
      lowConfidence: metrics.lowConfidence,
      maskApplied: metrics.maskApplied,
      removedBgPercent: metrics.removedBgPercent,
      centeringWarning: metrics.centeringWarning || metrics.warning,
      summary,
    };
  } finally {
    URL.revokeObjectURL(tempUrl);
  }
}

// =============================================================================
// 6. AI PROFILE PICTURE MAKER (GIF & VIDEO STUDIO)
// =============================================================================
export async function stylizeProfilePictureBrowser(
  file: File,
  style: AvatarStyle = 'cartoon',
): Promise<ProfilePicResult> {
  const { img, url: originalUrl } = await loadImageFromFile(file);
  const baseName = file.name.replace(/\.[^.]+$/, '') || 'avatar';

  // Square portrait canvas (800x800 max for crisp avatar & fast pixel filter speed)
  const size = Math.min(800, Math.max(480, Math.min(img.naturalWidth || 640, img.naturalHeight || 640)));
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas unavailable.');

  const natW = img.naturalWidth || size;
  const natH = img.naturalHeight || size;
  const cropSide = Math.min(natW, natH);
  const sx = Math.round((natW - cropSide) / 2);
  const sy = Math.round((natH - cropSide) * 0.25);

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(img, sx, sy, cropSide, cropSide, 0, 0, size, size);

  const imgData = ctx.getImageData(0, 0, size, size);
  const data = imgData.data;
  const total = size * size;
  const copy = new Uint8ClampedArray(data);

  if (style === 'cartoon') {
    // Cel-shading quantization + Sobel dark ink contour outlines
    const gray = new Float32Array(total);
    for (let i = 0; i < total; i++) {
      const p = i * 4;
      gray[i] = 0.299 * copy[p] + 0.587 * copy[p + 1] + 0.114 * copy[p + 2];
    }
    const edges = computeSobelEdges(gray, size, size);

    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const idx = y * size + x;
        const p = idx * 4;
        // 3x3 gentle smoothing before quantization
        let sr = 0,
          sg = 0,
          sb = 0;
        for (let ky = -1; ky <= 1; ky++) {
          for (let kx = -1; kx <= 1; kx++) {
            const np = ((y + ky) * size + (x + kx)) * 4;
            sr += copy[np];
            sg += copy[np + 1];
            sb += copy[np + 2];
          }
        }
        const quant = (v: number) => Math.round((v / 9) / 36) * 36;
        let r = Math.min(255, quant(sr) + 10);
        let g = Math.min(255, quant(sg) + 6);
        let b = Math.min(255, quant(sb) + 4);
        if (edges[idx] > 48) {
          const ink = Math.max(0.12, 1 - (edges[idx] - 48) / 80);
          r = Math.round(r * ink);
          g = Math.round(g * ink);
          b = Math.round(b * ink);
        }
        data[p] = r;
        data[p + 1] = g;
        data[p + 2] = b;
      }
    }
  } else if (style === 'sketch') {
    // Graphite pencil sketch: grayscale + inverted box blur + Color Dodge
    const gray = new Uint8ClampedArray(total);
    for (let i = 0; i < total; i++) {
      const p = i * 4;
      gray[i] = Math.round(0.299 * copy[p] + 0.587 * copy[p + 1] + 0.114 * copy[p + 2]);
    }
    const radius = 5;
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const idx = y * size + x;
        let invSum = 0;
        let count = 0;
        for (let ky = -radius; ky <= radius; ky += 2) {
          const yy = Math.max(0, Math.min(size - 1, y + ky));
          for (let kx = -radius; kx <= radius; kx += 2) {
            const xx = Math.max(0, Math.min(size - 1, x + kx));
            invSum += 255 - gray[yy * size + xx];
            count++;
          }
        }
        const blurInv = invSum / count;
        const base = gray[idx];
        const dodged = blurInv >= 254 ? 255 : Math.min(255, Math.round((base * 255) / (255 - blurInv)));
        // Contrast paper curve
        const toned = Math.max(18, Math.min(255, Math.round((dodged - 12) * 1.06)));
        const p = idx * 4;
        data[p] = toned;
        data[p + 1] = Math.max(15, toned - 3);
        data[p + 2] = Math.max(12, toned - 7);
      }
    }
  } else if (style === 'oil-painting') {
    // Painterly intensity-bin mode filter (radius 3, 16 bins)
    const radius = 3;
    const levels = 16;
    const intensityCount = new Int32Array(levels);
    const sumR = new Int32Array(levels);
    const sumG = new Int32Array(levels);
    const sumB = new Int32Array(levels);

    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        intensityCount.fill(0);
        sumR.fill(0);
        sumG.fill(0);
        sumB.fill(0);

        for (let ky = -radius; ky <= radius; ky++) {
          const yy = y + ky;
          if (yy < 0 || yy >= size) continue;
          for (let kx = -radius; kx <= radius; kx++) {
            const xx = x + kx;
            if (xx < 0 || xx >= size) continue;
            const np = (yy * size + xx) * 4;
            const r = copy[np];
            const g = copy[np + 1];
            const b = copy[np + 2];
            const bin = Math.min(levels - 1, Math.floor((((r + g + b) / 3) * levels) / 256));
            intensityCount[bin]++;
            sumR[bin] += r;
            sumG[bin] += g;
            sumB[bin] += b;
          }
        }

        let bestBin = 0;
        let maxCount = 0;
        for (let bIdx = 0; bIdx < levels; bIdx++) {
          if (intensityCount[bIdx] > maxCount) {
            maxCount = intensityCount[bIdx];
            bestBin = bIdx;
          }
        }
        const p = (y * size + x) * 4;
        data[p] = Math.min(255, Math.round((sumR[bestBin] / Math.max(1, maxCount)) * 1.05));
        data[p + 1] = Math.min(255, Math.round((sumG[bestBin] / Math.max(1, maxCount)) * 1.02));
        data[p + 2] = Math.round(sumB[bestBin] / Math.max(1, maxCount));
      }
    }
  } else if (style === 'black-white') {
    for (let i = 0; i < total; i++) {
      const p = i * 4;
      const lum = 0.299 * copy[p] + 0.587 * copy[p + 1] + 0.114 * copy[p + 2];
      // S-curve contrast for crisp editorial monochrome portrait
      const norm = lum / 255;
      const curved = norm < 0.5 ? 2 * norm * norm : 1 - Math.pow(-2 * norm + 2, 2) / 2;
      const val = Math.round(curved * 255);
      data[p] = val;
      data[p + 1] = val;
      data[p + 2] = val;
    }
  } else if (style === 'neon') {
    const gray = new Float32Array(total);
    for (let i = 0; i < total; i++) {
      const p = i * 4;
      gray[i] = 0.299 * copy[p] + 0.587 * copy[p + 1] + 0.114 * copy[p + 2];
    }
    const edges = computeSobelEdges(gray, size, size);
    for (let y = 0; y < size; y++) {
      const tGrad = y / size; // vertical gradient cyan -> violet -> magenta
      for (let x = 0; x < size; x++) {
        const idx = y * size + x;
        const p = idx * 4;
        const glow = Math.min(1, Math.pow(edges[idx] / 72, 1.15));
        const baseR = copy[p] * 0.22 + 10;
        const baseG = copy[p + 1] * 0.18 + 16;
        const baseB = copy[p + 2] * 0.42 + 38;
        const neonR = 34 + tGrad * 205;
        const neonG = 211 - tGrad * 140;
        const neonB = 248;
        data[p] = Math.min(255, Math.round(baseR * (1 - glow) + neonR * glow));
        data[p + 1] = Math.min(255, Math.round(baseG * (1 - glow) + neonG * glow));
        data[p + 2] = Math.min(255, Math.round(baseB * (1 - glow) + neonB * glow));
      }
    }
  } else {
    // vintage: warm golden highlights, lifted faded shadows, radial vignette
    const half = size / 2;
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const idx = y * size + x;
        const p = idx * 4;
        const r = copy[p];
        const g = copy[p + 1];
        const b = copy[p + 2];
        const sr = Math.min(255, r * 0.62 + g * 0.38 + 26);
        const sg = Math.min(255, r * 0.26 + g * 0.64 + b * 0.08 + 18);
        const sb = Math.min(255, r * 0.14 + g * 0.3 + b * 0.44 + 22);
        const dist = Math.hypot(x - half, y - half) / half;
        const vig = Math.max(0.58, 1 - Math.max(0, dist - 0.52) * 0.72);
        data[p] = Math.round(sr * vig);
        data[p + 1] = Math.round(sg * vig);
        data[p + 2] = Math.round(sb * vig);
      }
    }
  }

  ctx.putImageData(imgData, 0, 0);
  const blob = await canvasToPngBlob(canvas);
  const previewUrl = URL.createObjectURL(blob);

  const labelMap: Record<AvatarStyle, string> = {
    cartoon: 'Cartoon Cel-Shaded',
    sketch: 'Pencil Sketch',
    'oil-painting': 'Oil Painting',
    'black-white': 'Black & White Editorial',
    neon: 'Neon Glow Contours',
    vintage: 'Warm Vintage Film',
  };

  return {
    blob,
    filename: `${baseName}-${style}-profile.png`,
    previewUrl,
    originalUrl,
    style,
    summary: `Browser version (${labelMap[style]}): Generated crisp ${size}×${size}px avatar locally on HTML5 Canvas.`,
  };
}
