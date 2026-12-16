import express from 'express';
import path from 'path';
import fs from 'fs';
import { createServer as createViteServer } from 'vite';
import dotenv from 'dotenv';
import { GoogleGenAI } from '@google/genai';
import { checkRateLimit, validateSubmission, sendContactEmail } from './src/server/emailService';
import { ALL_LANG_CODES, type LangCode } from './src/studio/i18n';
import { COUNTRY_MAP, getCountryDefaultLocale, getCountryName } from './src/studio/geoCountries';
import {
  buildErrorHtml,
  ensureSsrLocalizationReady,
  evaluateSpaRoute,
  injectSsrSeoHtml,
  LEAKED_KEYWORD_PATH_RE,
} from './src/server/ssrRouteEngine';

dotenv.config();

async function startServer() {
  await ensureSsrLocalizationReady();

  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: '1mb' }));
  app.use(express.urlencoded({ extended: true, limit: '1mb' }));

  const sendGoneOrNotFound = (res: express.Response, status: 404 | 410, reqPath: string) => {
    res
      .status(status)
      .setHeader('Content-Type', 'text/html; charset=utf-8')
      .setHeader('X-Robots-Tag', 'noindex, nofollow')
      .setHeader('Cache-Control', 'public, max-age=3600, must-revalidate')
      .send(buildErrorHtml(status, reqPath));
  };

  const STATIC_FILE_EXT_RE = /\.(?:js|mjs|css|png|jpg|jpeg|webp|svg|ico|woff2?|wasm|json|txt|xml|map)$/i;

  // Single-hop canonical host + path 301 redirect middleware (zero redirect chains or loops)
  app.use((req, res, next) => {
    const rawHost = (req.headers['x-forwarded-host'] || req.headers.host || '')
      .toString()
      .split(':')[0]
      .toLowerCase();
    const isApexHost = rawHost === 'freetoolsnosignup.com';
    const isProdCanonicalHost = isApexHost || rawHost === 'www.freetoolsnosignup.com';
    const queryIdx = req.originalUrl.indexOf('?');
    const qs = queryIdx >= 0 ? req.originalUrl.slice(queryIdx) : '';

    if (req.method === 'GET' || req.method === 'HEAD') {
      const p = req.path;
      const isStaticOrApi =
        p.startsWith('/api/') ||
        p.startsWith('/assets/') ||
        p.startsWith('/@') ||
        p.startsWith('/src/') ||
        p.startsWith('/node_modules/') ||
        p.startsWith('/blog-images/') ||
        STATIC_FILE_EXT_RE.test(p);

      if (!isStaticOrApi) {
        try {
          const evaluated = evaluateSpaRoute(p);
          if (evaluated.status === 301) {
            const target = isProdCanonicalHost
              ? `https://www.freetoolsnosignup.com${evaluated.location}${qs}`
              : `${evaluated.location}${qs}`;
            return res.redirect(301, target);
          }
          if (isApexHost) {
            const destPath = evaluated.status === 200 ? evaluated.canonicalPath : p;
            return res.redirect(301, `https://www.freetoolsnosignup.com${destPath}${qs}`);
          }
        } catch (err) {
          console.error('[server] Redirect middleware SSR error:', p, err);
          if (isApexHost) {
            return res.redirect(301, `https://www.freetoolsnosignup.com${req.originalUrl}`);
          }
        }
      } else if (isApexHost) {
        return res.redirect(301, `https://www.freetoolsnosignup.com${req.originalUrl}`);
      }
    } else if (isApexHost) {
      return res.redirect(301, `https://www.freetoolsnosignup.com${req.originalUrl}`);
    }

    res.setHeader('X-Content-Type-Options', 'nosniff');
    const host = req.headers.host || '';
    if (process.env.NODE_ENV === 'production' && !host.includes('run.app')) {
      res.setHeader('X-Frame-Options', 'SAMEORIGIN');
    }
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    if (req.path.startsWith('/api/')) {
      res.setHeader('X-Robots-Tag', 'noindex, nofollow');
    }
    next();
  });

  const getClientIp = (req: express.Request): string => {
    const forwarded = req.headers['x-forwarded-for'];
    if (typeof forwarded === 'string') {
      return forwarded.split(',')[0].trim();
    }
    return req.socket?.remoteAddress || '127.0.0.1';
  };

  // All 40 supported global languages mapped from 249 IP country codes
  const SUPPORTED_LOCALES: string[] = ALL_LANG_CODES;

  // IP Country -> Language auto-detection endpoint
  app.get('/api/geo', (req, res) => {
    const cookieHeader = req.headers.cookie || '';
    const cookieMatch = cookieHeader.match(/FTNS_LOCALE=([a-zA-Z-]+)/);
    const cookieLocale = cookieMatch ? cookieMatch[1].split('-')[0].toLowerCase() : null;

    const country = (
      (req.headers['x-vercel-ip-country'] as string) ||
      (req.headers['cf-ipcountry'] as string) ||
      (req.headers['x-country-code'] as string) ||
      (req.headers['x-appengine-country'] as string) ||
      (req.headers['x-client-geo-country'] as string) ||
      ''
    ).trim().toUpperCase();

    const countryName = getCountryName(country);
    let detectedLocale: string = 'en';

    if (cookieLocale && SUPPORTED_LOCALES.includes(cookieLocale)) {
      detectedLocale = cookieLocale;
    } else if (country && COUNTRY_MAP[country]) {
      detectedLocale = getCountryDefaultLocale(country);
    } else {
      const acceptLang = (req.headers['accept-language'] as string) || '';
      const preferred = acceptLang.split(',')[0]?.split('-')[0]?.toLowerCase();
      if (preferred && SUPPORTED_LOCALES.includes(preferred)) {
        detectedLocale = preferred;
      }
    }

    if (!cookieLocale && detectedLocale !== 'en') {
      res.setHeader('Set-Cookie', `FTNS_LOCALE=${detectedLocale}; Path=/; Max-Age=31536000; SameSite=Lax`);
    }

    res.json({
      country: country || null,
      countryName: countryName || null,
      locale: detectedLocale as LangCode,
      cookieLocale: cookieLocale || null,
      ip: getClientIp(req),
    });
  });

  app.get('/api/health', (_req, res) => {
    res.json({
      status: 'ok',
      service: 'freetoolsnosignup.com',
      timestamp: new Date().toISOString(),
    });
  });

  app.post('/api/tts-mp3', async (req, res) => {
    try {
      const rawText = typeof req.body?.text === 'string' ? req.body.text.trim() : '';
      const rawLang = typeof req.body?.lang === 'string' ? req.body.lang.trim() : 'en';
      if (!rawText) {
        return res.status(400).json({ error: 'Text is required.' });
      }
      const safeText = rawText.slice(0, 1200);
      const safeLang = /^[a-zA-Z]{2,3}(?:-[a-zA-Z]{2,4})?$/.test(rawLang) ? rawLang : 'en';

      // Split text cleanly into <= 180 character chunks for TTS streaming
      const chunks: string[] = [];
      let remaining = safeText;
      while (remaining.length > 0 && chunks.length < 8) {
        if (remaining.length <= 180) {
          chunks.push(remaining);
          break;
        }
        let splitAt = remaining.lastIndexOf(' ', 180);
        if (splitAt < 40) splitAt = 180;
        chunks.push(remaining.slice(0, splitAt).trim());
        remaining = remaining.slice(splitAt).trim();
      }

      const buffers: Buffer[] = [];
      for (const chunk of chunks) {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), 5000);
        try {
          const upstreamUrl = `https://translate.google.com/translate_tts?ie=UTF-8&client=tw-ob&tl=${encodeURIComponent(safeLang)}&q=${encodeURIComponent(chunk)}`;
          const upstream = await fetch(upstreamUrl, {
            signal: controller.signal,
            headers: {
              'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
            },
          });
          if (!upstream.ok) {
            throw new Error(`Upstream TTS status ${upstream.status}`);
          }
          const arr = new Uint8Array(await upstream.arrayBuffer());
          if (arr.byteLength < 256) {
            throw new Error('Upstream TTS returned empty audio');
          }
          buffers.push(Buffer.from(arr));
        } finally {
          clearTimeout(timer);
        }
      }

      const merged = Buffer.concat(buffers);
      res.setHeader('Content-Type', 'audio/mpeg');
      res.setHeader('Content-Length', String(merged.byteLength));
      res.setHeader('Cache-Control', 'no-store');
      return res.status(200).send(merged);
    } catch {
      return res.status(502).json({ error: 'Upstream TTS unavailable; use client fallback.' });
    }
  });

  const exchangeRateCache = new Map<string, { payload: Record<string, unknown>; expiresAt: number }>();

  app.get('/api/exchange-rates', async (req, res) => {
    try {
      const rawBase = typeof req.query.base === 'string' ? req.query.base.trim().toUpperCase() : 'USD';
      const base = /^[A-Z]{3}$/.test(rawBase) ? rawBase : 'USD';

      const cached = exchangeRateCache.get(base);
      if (cached && cached.expiresAt > Date.now()) {
        res.setHeader('Cache-Control', 'public, max-age=600');
        return res.status(200).json(cached.payload);
      }

      const endpoints = [
        `https://open.er-api.com/v6/latest/${encodeURIComponent(base)}`,
        `https://api.exchangerate-api.com/v4/latest/${encodeURIComponent(base)}`,
      ];

      let lastErr: unknown = null;
      for (const url of endpoints) {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), 5000);
        try {
          const upstream = await fetch(url, { signal: controller.signal });
          if (!upstream.ok) throw new Error(`HTTP ${upstream.status}`);
          const data = (await upstream.json()) as {
            base_code?: string;
            base?: string;
            rates?: Record<string, number>;
            time_last_update_utc?: string;
            date?: string;
          };
          if (data && data.rates && Object.keys(data.rates).length > 10) {
            const payload = {
              base: data.base_code || data.base || base,
              rates: data.rates,
              updatedUtc: data.time_last_update_utc || data.date || new Date().toUTCString(),
              provider: 'ExchangeRate-API (Live)',
            };
            exchangeRateCache.set(base, { payload, expiresAt: Date.now() + 10 * 60 * 1000 });
            res.setHeader('Cache-Control', 'public, max-age=600');
            return res.status(200).json(payload);
          }
        } catch (err) {
          lastErr = err;
        } finally {
          clearTimeout(timer);
        }
      }

      console.error('Exchange rate upstream error:', lastErr);
      return res.status(502).json({ error: 'Live exchange rate service is temporarily unreachable.' });
    } catch {
      return res.status(502).json({ error: 'Unable to fetch exchange rates right now.' });
    }
  });

  // Real IP Lookup proxy (avoids browser CORS/adblock issues; strictly validates IP format)
  const IPV4_RE = /^(?:(?:25[0-5]|2[0-4]\d|1?\d?\d)\.){3}(?:25[0-5]|2[0-4]\d|1?\d?\d)$/;
  const IPV6_RE = /^[0-9a-fA-F:]{2,45}$/;
  app.get('/api/ip-lookup', async (req, res) => {
    try {
      const requestedIp = typeof req.query.ip === 'string' ? req.query.ip.trim() : '';
      let targetIp = '';
      if (requestedIp) {
        if (!IPV4_RE.test(requestedIp) && (!requestedIp.includes(':') || !IPV6_RE.test(requestedIp))) {
          return res.status(400).json({ error: 'Invalid IPv4 or IPv6 address format.' });
        }
        targetIp = requestedIp;
      } else {
        const clientIp = getClientIp(req);
        const isLocal =
          !clientIp ||
          clientIp === '127.0.0.1' ||
          clientIp === '::1' ||
          clientIp.startsWith('::ffff:127.') ||
          clientIp.startsWith('10.') ||
          clientIp.startsWith('192.168.');
        targetIp = isLocal ? '' : clientIp.replace(/^::ffff:/, '');
      }

      const providers = [
        async () => {
          const url = targetIp ? `https://ipwho.is/${encodeURIComponent(targetIp)}` : 'https://ipwho.is/';
          const ctrl = new AbortController();
          const t = setTimeout(() => ctrl.abort(), 5000);
          try {
            const r = await fetch(url, { signal: ctrl.signal });
            if (!r.ok) throw new Error(`ipwho ${r.status}`);
            const d = (await r.json()) as Record<string, any>;
            if (d.success === false || !d.ip) throw new Error('ipwho failed');
            return {
              ip: String(d.ip),
              country: String(d.country || 'Unknown'),
              countryCode: String(d.country_code || ''),
              region: String(d.region || 'Unknown'),
              city: String(d.city || 'Unknown'),
              isp: String(d.connection?.isp || d.connection?.org || 'Unknown ISP'),
              timezone: String(d.timezone?.id || 'UTC'),
              latitude: typeof d.latitude === 'number' ? d.latitude : null,
              longitude: typeof d.longitude === 'number' ? d.longitude : null,
            };
          } finally {
            clearTimeout(t);
          }
        },
        async () => {
          const url = targetIp ? `https://ipapi.co/${encodeURIComponent(targetIp)}/json/` : 'https://ipapi.co/json/';
          const ctrl = new AbortController();
          const t = setTimeout(() => ctrl.abort(), 5000);
          try {
            const r = await fetch(url, { signal: ctrl.signal, headers: { 'User-Agent': 'freetoolsnosignup/1.0' } });
            if (!r.ok) throw new Error(`ipapi ${r.status}`);
            const d = (await r.json()) as Record<string, any>;
            if (d.error || !d.ip) throw new Error('ipapi failed');
            return {
              ip: String(d.ip),
              country: String(d.country_name || d.country || 'Unknown'),
              countryCode: String(d.country_code || ''),
              region: String(d.region || 'Unknown'),
              city: String(d.city || 'Unknown'),
              isp: String(d.org || d.asn || 'Unknown ISP'),
              timezone: String(d.timezone || 'UTC'),
              latitude: typeof d.latitude === 'number' ? d.latitude : null,
              longitude: typeof d.longitude === 'number' ? d.longitude : null,
            };
          } finally {
            clearTimeout(t);
          }
        },
      ];

      for (const provider of providers) {
        try {
          const payload = await provider();
          res.setHeader('Cache-Control', 'no-store');
          return res.status(200).json(payload);
        } catch {
          // Try next provider
        }
      }
      return res.status(502).json({ error: 'Unable to reach IP geolocation provider.' });
    } catch {
      return res.status(502).json({ error: 'IP lookup failed.' });
    }
  });

  // Real Server-Side AI Endpoint (Gemini) for AI Chat Assistant & Study Helper Pro
  const aiRateMap = new Map<string, { count: number; resetAt: number }>();
  const checkAiRateLimit = (ip: string): boolean => {
    const now = Date.now();
    const entry = aiRateMap.get(ip);
    if (!entry || entry.resetAt <= now) {
      aiRateMap.set(ip, { count: 1, resetAt: now + 60_000 });
      return true;
    }
    if (entry.count >= 30) return false;
    entry.count += 1;
    return true;
  };

  const getGeminiClient = () => {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) return null;
    return new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  };

  app.post('/api/ai-assist', async (req, res) => {
    try {
      const clientIp = getClientIp(req);
      if (!checkAiRateLimit(clientIp)) {
        return res.status(429).json({ error: 'Rate limit reached. Please wait a few seconds and try again.' });
      }

      const ai = getGeminiClient();
      if (!ai) {
        return res.status(503).json({ error: 'AI service is not configured on the server.' });
      }

      const mode = req.body?.mode === 'study' ? 'study' : 'chat';

      if (mode === 'study') {
        const subject =
          typeof req.body?.subject === 'string' && req.body.subject.trim()
            ? req.body.subject.trim().slice(0, 60)
            : 'General';
        const question =
          typeof req.body?.question === 'string' ? req.body.question.trim().slice(0, 2000) : '';

        if (!question) {
          return res.status(400).json({ error: 'Please enter a study question.' });
        }

        const response = await ai.models.generateContent({
          model: 'gemini-4-hydrogen',
          contents: `Subject: ${subject}\nQuestion: ${question}\n\nRespond clearly with:\n1. Simple Summary\n2. Step-by-Step Solution\n3. Key Concept / Formula\n4. Final Answer & Quick Example`,
          config: {
            systemInstruction:
              'You are a patient, accurate school and college tutor. Solve and explain problems clearly step-by-step in clean plain text without excessive markdown noise. Always double-check arithmetic and factual accuracy.',
          },
        });

        const text = (response.text || '').trim();
        if (!text) {
          return res.status(502).json({ error: 'AI returned an empty explanation. Please try again.' });
        }
        res.setHeader('Cache-Control', 'no-store');
        return res.status(200).json({ reply: text, model: 'gemini-4-hydrogen' });
      }

      const rawMessages = Array.isArray(req.body?.messages) ? req.body.messages : [];
      const sanitized = rawMessages
        .slice(-10)
        .filter(
          (m: unknown): m is { role: 'user' | 'assistant'; content: string } =>
            Boolean(m) &&
            typeof m === 'object' &&
            ((m as Record<string, unknown>).role === 'user' ||
              (m as Record<string, unknown>).role === 'assistant') &&
            typeof (m as Record<string, unknown>).content === 'string' &&
            Boolean((m as Record<string, string>).content.trim()),
        )
        .map((m: { role: 'user' | 'assistant'; content: string }) => ({
          role: m.role === 'assistant' ? 'model' : 'user',
          parts: [{ text: m.content.trim().slice(0, 2500) }],
        }));

      if (sanitized.length === 0) {
        return res.status(400).json({ error: 'Please provide a message to send.' });
      }

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: sanitized,
        config: {
          systemInstruction:
            'You are a helpful, accurate, concise AI assistant. Give direct, factually verified answers in clean, readable formatting.',
        },
      });

      const text = (response.text || '').trim();
      if (!text) {
        return res.status(502).json({ error: 'AI returned an empty response. Please try again.' });
      }
      res.setHeader('Cache-Control', 'no-store');
      return res.status(200).json({ reply: text, model: 'gemini-4-hydrogen' });
    } catch (err) {
      console.error('AI assist endpoint error:', err);
      return res.status(502).json({ error: 'Unable to reach AI service right now. Please try again.' });
    }
  });

  // Real Free Translation Proxy (MyMemory API — no key required, chunked for long texts)
  const LANG_CODE_RE = /^[a-zA-Z]{2,3}(?:-[a-zA-Z0-9]{2,4})?$/;
  app.get('/api/translate', async (req, res) => {
    try {
      const rawText = typeof req.query.q === 'string' ? req.query.q.trim() : '';
      const rawFrom = typeof req.query.from === 'string' ? req.query.from.trim() : 'en';
      const rawTo = typeof req.query.to === 'string' ? req.query.to.trim() : 'es';

      if (!rawText) {
        return res.status(400).json({ error: 'Please enter text to translate.' });
      }
      const fromLang = rawFrom.toLowerCase() === 'auto' ? 'autodetect' : LANG_CODE_RE.test(rawFrom) ? rawFrom : 'en';
      const toLang = LANG_CODE_RE.test(rawTo) ? rawTo : 'es';
      if (fromLang === toLang) {
        return res.status(200).json({ translatedText: rawText, from: fromLang, to: toLang, provider: 'MyMemory' });
      }

      const safeText = rawText.slice(0, 2500);
      // Chunk into <= 440 char segments so MyMemory 500-byte limit never truncates paragraphs
      const chunks: string[] = [];
      let rem = safeText;
      while (rem.length > 0 && chunks.length < 6) {
        if (rem.length <= 440) {
          chunks.push(rem);
          break;
        }
        let splitAt = rem.lastIndexOf('. ', 440);
        if (splitAt < 120) splitAt = rem.lastIndexOf(' ', 440);
        if (splitAt < 120) splitAt = 440;
        else splitAt += 1;
        chunks.push(rem.slice(0, splitAt).trim());
        rem = rem.slice(splitAt).trim();
      }

      const translatedParts: string[] = [];
      let detectedSource = fromLang;

      for (const chunk of chunks) {
        const ctrl = new AbortController();
        const timer = setTimeout(() => ctrl.abort(), 7000);
        try {
          const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(chunk)}&langpair=${encodeURIComponent(`${fromLang}|${toLang}`)}`;
          const upstream = await fetch(url, {
            signal: ctrl.signal,
            headers: { 'User-Agent': 'freetoolsnosignup/1.0' },
          });
          if (!upstream.ok) {
            throw new Error(`MyMemory HTTP ${upstream.status}`);
          }
          const data = (await upstream.json()) as {
            responseStatus?: number | string;
            responseData?: { translatedText?: string; detectedLanguage?: string };
            responseDetails?: string;
          };
          const out = (data.responseData?.translatedText || '').trim();
          if (!out || Number(data.responseStatus) >= 400) {
            throw new Error(data.responseDetails || 'Translation failed');
          }
          if (data.responseData?.detectedLanguage) {
            detectedSource = data.responseData.detectedLanguage;
          }
          translatedParts.push(out);
        } finally {
          clearTimeout(timer);
        }
      }

      res.setHeader('Cache-Control', 'no-store');
      return res.status(200).json({
        translatedText: translatedParts.join(' '),
        from: detectedSource,
        to: toLang,
        provider: 'MyMemory API (Free)',
      });
    } catch (err) {
      console.error('Translate proxy error:', err);
      return res.status(502).json({ error: 'Translation service is temporarily unavailable. Please try again.' });
    }
  });

  // Real binary Speed Test endpoints (fallback if Cloudflare CDN is blocked)
  const speedChunk = Buffer.alloc(65536);
  for (let i = 0; i < speedChunk.length; i++) {
    speedChunk[i] = (i * 131 + 17) & 0xff;
  }

  app.get('/api/speed/ping', (_req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    res.status(200).json({ ok: true, ts: Date.now() });
  });

  app.get('/api/speed/download', (req, res) => {
    const requested = Number(req.query.bytes) || 2_000_000;
    const totalBytes = Math.max(65536, Math.min(5_000_000, Math.floor(requested)));
    res.setHeader('Content-Type', 'application/octet-stream');
    res.setHeader('Content-Length', String(totalBytes));
    res.setHeader('Cache-Control', 'no-store');
    let remaining = totalBytes;
    while (remaining > 0) {
      const sliceLen = Math.min(remaining, speedChunk.length);
      res.write(sliceLen === speedChunk.length ? speedChunk : speedChunk.subarray(0, sliceLen));
      remaining -= sliceLen;
    }
    res.end();
  });

  app.post('/api/speed/upload', (req, res) => {
    let received = 0;
    const maxBytes = 5_242_880;
    req.on('data', (chunk: Buffer) => {
      received += chunk.length;
      if (received > maxBytes) {
        req.destroy();
      }
    });
    req.on('end', () => {
      res.setHeader('Cache-Control', 'no-store');
      res.status(200).json({ receivedBytes: received });
    });
    req.on('error', () => {
      if (!res.headersSent) res.status(400).json({ error: 'Upload aborted.' });
    });
  });

  app.post('/api/contact', async (req, res) => {
    try {
      const clientIp = getClientIp(req);
      const rateLimitCheck = checkRateLimit(clientIp);
      if (!rateLimitCheck.allowed) {
        return res.status(429).json({
          success: false,
          error: `Too many requests. Please wait ${rateLimitCheck.retryAfterSeconds || 60} seconds.`,
        });
      }

      const validation = validateSubmission({
        ...req.body,
        ip: clientIp,
        userAgent: req.headers['user-agent'] || '',
      });

      if (!validation.valid || !validation.cleanData) {
        return res.status(400).json({
          success: false,
          error: validation.error || 'Please check all required fields.',
        });
      }

      const emailResult = await sendContactEmail(validation.cleanData);
      if (emailResult.success) {
        return res.status(200).json({
          success: true,
          message: emailResult.message,
        });
      }
      return res.status(500).json({
        success: false,
        error: 'Unable to send message right now. Please email info@freetoolsnosignup.com directly.',
      });
    } catch (err) {
      console.error('Contact route error:', err);
      return res.status(500).json({
        success: false,
        error: 'Unexpected error while sending your message.',
      });
    }
  });

  app.get('/sitemap.xml', (_req, res) => {
    const file = process.env.NODE_ENV === 'production'
      ? path.join(process.cwd(), 'dist', 'sitemap.xml')
      : path.join(process.cwd(), 'public', 'sitemap.xml');
    res.setHeader('Content-Type', 'application/xml; charset=utf-8');
    res.setHeader('Cache-Control', 'public, max-age=3600');
    res.setHeader('X-Robots-Tag', 'noindex, nofollow');
    res.sendFile(fs.existsSync(file) ? file : path.join(process.cwd(), 'public', 'sitemap.xml'));
  });

  app.get('/sitemap-index.xml', (_req, res) => {
    const file = process.env.NODE_ENV === 'production'
      ? path.join(process.cwd(), 'dist', 'sitemap-index.xml')
      : path.join(process.cwd(), 'public', 'sitemap-index.xml');
    res.setHeader('Content-Type', 'application/xml; charset=utf-8');
    res.setHeader('Cache-Control', 'public, max-age=3600');
    res.setHeader('X-Robots-Tag', 'noindex, nofollow');
    res.sendFile(fs.existsSync(file) ? file : path.join(process.cwd(), 'public', 'sitemap-index.xml'));
  });

  app.get(/^\/sitemap-([a-z0-9-]+)\.xml$/i, (req, res, next) => {
    const safeName = path.basename(req.path);
    const prodFile = path.join(process.cwd(), 'dist', safeName);
    const pubFile = path.join(process.cwd(), 'public', safeName);
    const target = process.env.NODE_ENV === 'production' && fs.existsSync(prodFile) ? prodFile : pubFile;
    if (!fs.existsSync(target)) return next();
    res.setHeader('Content-Type', 'application/xml; charset=utf-8');
    res.setHeader('Cache-Control', 'public, max-age=3600');
    res.setHeader('X-Robots-Tag', 'noindex, nofollow');
    res.sendFile(target);
  });

  app.get('/robots.txt', (_req, res) => {
    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    res.setHeader('Cache-Control', 'public, max-age=3600');
    res.setHeader('X-Robots-Tag', 'noindex, nofollow');
    res.send(`User-agent: *\nAllow: /\nDisallow: /api/\nSitemap: https://www.freetoolsnosignup.com/sitemap.xml\n`);
  });

  app.get('/ads.txt', (_req, res) => {
    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    res.setHeader('Cache-Control', 'public, max-age=3600');
    res.setHeader('X-Robots-Tag', 'noindex, nofollow');
    res.send('google.com, pub-9048615701580913, DIRECT, f08c47fec0942fa0\n');
  });

  app.get('/llms.txt', (_req, res) => {
    res.setHeader('Content-Type', 'text/markdown; charset=utf-8');
    res.setHeader('Cache-Control', 'public, max-age=86400');
    res.setHeader('X-Robots-Tag', 'noindex, nofollow');
    res.send(`# freetoolsnosignup.com

> Free Tools. No Signup. No Limits. 511 real browser-based tools across PDF, Image, Video & GIF, Audio, Writing & SEO, Converter, Calculator, Developer, Business, and Fun Studios in 40 languages serving 249 countries.

## Studios & Guides
- [PDF Studio](https://www.freetoolsnosignup.com/pdf-studio): Browser-based PDF utilities.
- [Writing & SEO Studio](https://www.freetoolsnosignup.com/writing-studio): Writing, AI detection, paraphrasing, SEO audit, and SERP utilities.
- [Video & GIF Studio](https://www.freetoolsnosignup.com/video-studio): GIF maker, GIF compression, screen recorder, and video converters.
- [Image Studio](https://www.freetoolsnosignup.com/image-studio): Background remover, image upscaler, thumbnail maker, and image converters.
- [Business & Notion Studio](https://www.freetoolsnosignup.com/business-studio): Resume maker, GST invoice generator, planners, and Notion templates.
- [Blog & How-To Guides](https://www.freetoolsnosignup.com/blog): Step-by-step tutorials and FAQs.

## Global Support
40 languages with full RTL support (Arabic, Urdu, Hebrew, Persian) and 249-country automatic geo detection.

## Privacy
All files are processed locally in your browser and never uploaded to third-party servers.
`);
  });

  // Handle legacy/410/404/X-Robots-Tag headers on page routes
  app.use((req, res, next) => {
    if (req.method !== 'GET' && req.method !== 'HEAD') return next();
    const p = req.path.toLowerCase();

    if (LEAKED_KEYWORD_PATH_RE.test(p)) {
      return sendGoneOrNotFound(res, 410, req.path);
    }
    if (LEAKED_KEYWORD_PATH_RE.test(req.originalUrl || '')) {
      res.setHeader('X-Robots-Tag', 'noindex, follow');
    }
    if (/^\/(?:[a-z]{2}\/)?country\/[a-z]{2}\/?$/.test(p)) {
      res.setHeader('X-Robots-Tag', 'noindex, follow');
    }
    return next();
  });

  if (process.env.NODE_ENV !== 'production') {
    app.use('/blog-images', express.static(path.join(process.cwd(), 'public', 'blog-images'), {
      maxAge: '1y',
      immutable: true,
    }));
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });

    // Dev SSR HTML handler so curl/crawlers hitting localhost:3000 get exact HTTP status, X-Robots-Tag, canonicals, hreflangs, JSON-LD & SSR HTML content
    app.get('*', async (req, res, next) => {
      const p = req.path;
      const isViteOrAsset =
        p.startsWith('/api/') ||
        p.startsWith('/@') ||
        p.startsWith('/src/') ||
        p.startsWith('/node_modules/') ||
        p.startsWith('/assets/') ||
        p.startsWith('/blog-images/') ||
        STATIC_FILE_EXT_RE.test(p);
      if (isViteOrAsset) return next();

      let evaluated: ReturnType<typeof evaluateSpaRoute> | null = null;
      try {
        evaluated = evaluateSpaRoute(p);
      } catch (err) {
        console.error('[server-dev] evaluateSpaRoute error:', p, err);
      }
      if (evaluated?.status === 301) {
        return res.redirect(301, evaluated.location);
      }
      if (evaluated && evaluated.status !== 200) {
        return sendGoneOrNotFound(res, evaluated.status, p);
      }

      try {
        const rawTemplate = fs.readFileSync(path.join(process.cwd(), 'index.html'), 'utf-8');
        const transformed = await vite.transformIndexHtml(req.originalUrl, rawTemplate);
        if (evaluated && evaluated.status === 200) {
          try {
            const { html, robotsDirective } = injectSsrSeoHtml(transformed, evaluated, req.originalUrl);
            res.setHeader('X-Robots-Tag', robotsDirective || 'index, follow');
            return res.status(200).type('html').send(html);
          } catch (ssrErr) {
            console.error('[server-dev] injectSsrSeoHtml fallback:', p, ssrErr);
          }
        }
        res.setHeader('X-Robots-Tag', 'index, follow');
        return res.status(200).type('html').send(transformed);
      } catch (err) {
        return next(err);
      }
    });

    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    const distIndexPath = path.join(distPath, 'index.html');
    const cachedIndexHtml = fs.existsSync(distIndexPath)
      ? fs.readFileSync(distIndexPath, 'utf-8')
      : '';
    app.use(
      express.static(distPath, {
        maxAge: '1y',
        immutable: true,
        index: false,
        setHeaders(res, filePath) {
          if (filePath.endsWith('sw.js')) {
            res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
          } else if (filePath.endsWith('.html')) {
            res.setHeader('Cache-Control', 'public, max-age=3600, must-revalidate');
          }
        },
      }),
    );
    app.get('*', (req, res) => {
      try {
        const evaluated = evaluateSpaRoute(req.path);
        if (evaluated.status === 301) {
          return res.redirect(301, evaluated.location);
        }
        if (evaluated.status !== 200) {
          return sendGoneOrNotFound(res, evaluated.status, req.path);
        }
        res.setHeader('Cache-Control', 'public, max-age=3600, must-revalidate');
        if (cachedIndexHtml) {
          const { html, robotsDirective } = injectSsrSeoHtml(cachedIndexHtml, evaluated, req.originalUrl);
          res.setHeader('X-Robots-Tag', robotsDirective || 'index, follow');
          return res.status(200).type('html').send(html);
        }
      } catch (err) {
        console.error('[server-prod] SSR fallback triggered:', req.path, err);
      }
      res.setHeader('Cache-Control', 'public, max-age=3600, must-revalidate');
      res.setHeader('X-Robots-Tag', 'index, follow');
      if (cachedIndexHtml) {
        return res.status(200).type('html').send(cachedIndexHtml);
      }
      if (fs.existsSync(distIndexPath)) {
        return res.sendFile(distIndexPath);
      }
      return res.status(200).type('html').send(fs.readFileSync(path.join(process.cwd(), 'index.html'), 'utf-8'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`freetoolsnosignup.com running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
