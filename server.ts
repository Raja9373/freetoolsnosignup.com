import express from 'express';
import path from 'path';
import fs from 'fs';
import { createServer as createViteServer } from 'vite';
import dotenv from 'dotenv';
import { checkRateLimit, validateSubmission, sendContactEmail } from './src/server/emailService';

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: '1mb' }));
  app.use(express.urlencoded({ extended: true, limit: '1mb' }));

  app.use((req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    const host = req.headers.host || '';
    if (process.env.NODE_ENV === 'production' && !host.includes('run.app')) {
      res.setHeader('X-Frame-Options', 'SAMEORIGIN');
    }
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
  });

  const getClientIp = (req: express.Request): string => {
    const forwarded = req.headers['x-forwarded-for'];
    if (typeof forwarded === 'string') {
      return forwarded.split(',')[0].trim();
    }
    return req.socket?.remoteAddress || '127.0.0.1';
  };

  // 10 supported Day-1 languages mapped from IP country codes
  const SUPPORTED_LOCALES = ['en', 'hi', 'es', 'pt', 'fr', 'de', 'ar', 'id', 'ja', 'ru'];
  const COUNTRY_TO_LOCALE: Record<string, string> = {
    US: 'en', GB: 'en', CA: 'en', AU: 'en', NZ: 'en', IE: 'en', SG: 'en', ZA: 'en',
    IN: 'hi',
    ES: 'es', MX: 'es', AR: 'es', CO: 'es', CL: 'es', PE: 'es', VE: 'es', EC: 'es',
    BR: 'pt', PT: 'pt', AO: 'pt', MZ: 'pt',
    FR: 'fr', BE: 'fr', CH: 'fr', LU: 'fr', SN: 'fr', CI: 'fr',
    DE: 'de', AT: 'de',
    SA: 'ar', AE: 'ar', EG: 'ar', QA: 'ar', KW: 'ar', OM: 'ar', BH: 'ar', JO: 'ar', MA: 'ar', DZ: 'ar',
    ID: 'id',
    JP: 'ja',
    RU: 'ru', BY: 'ru', KZ: 'ru',
  };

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

    let detectedLocale = 'en';
    if (cookieLocale && SUPPORTED_LOCALES.includes(cookieLocale)) {
      detectedLocale = cookieLocale;
    } else if (country && COUNTRY_TO_LOCALE[country]) {
      detectedLocale = COUNTRY_TO_LOCALE[country];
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
      locale: detectedLocale,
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
    res.sendFile(fs.existsSync(file) ? file : path.join(process.cwd(), 'public', 'sitemap.xml'));
  });

  app.get('/sitemap-index.xml', (_req, res) => {
    const file = process.env.NODE_ENV === 'production'
      ? path.join(process.cwd(), 'dist', 'sitemap-index.xml')
      : path.join(process.cwd(), 'public', 'sitemap-index.xml');
    res.setHeader('Content-Type', 'application/xml; charset=utf-8');
    res.setHeader('Cache-Control', 'public, max-age=3600');
    res.sendFile(fs.existsSync(file) ? file : path.join(process.cwd(), 'public', 'sitemap-index.xml'));
  });

  app.get('/robots.txt', (_req, res) => {
    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    res.setHeader('Cache-Control', 'public, max-age=3600');
    res.send(`User-agent: *\nAllow: /\nDisallow: /api/\nSitemap: https://freetoolsnosignup.com/sitemap.xml\n`);
  });

  app.get('/ads.txt', (_req, res) => {
    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    res.setHeader('Cache-Control', 'public, max-age=3600');
    res.send('google.com, pub-9048615701580913, DIRECT, f08c47fec0942fa0\n');
  });

  app.get('/llms.txt', (_req, res) => {
    res.setHeader('Content-Type', 'text/markdown; charset=utf-8');
    res.setHeader('Cache-Control', 'public, max-age=86400');
    res.send(`# freetoolsnosignup.com

> Free Tools. No Signup. No Limits. 130 real browser-based tools across PDF Studio, Writing & SEO Studio, GIF & Video Studio, and Notion Studio.

## Studios & Guides
- [PDF Studio](https://freetoolsnosignup.com/pdf-studio): 35 browser-based PDF utilities.
- [Writing & SEO Studio](https://freetoolsnosignup.com/writing-studio): 61 writing, text, SEO, image-to-prompt, AI TTS, and social utilities.
- [GIF & Video Studio](https://freetoolsnosignup.com/gif-studio): 23 GIF, video, background remover, image upscaler, and avatar tools.
- [Notion Studio](https://freetoolsnosignup.com/notion-studio): 11 Notion templates, planners, covers, trackers, resumes, and passport photo tools.
- [Blog & How-To Guides](https://freetoolsnosignup.com/blog): 30 step-by-step tutorials and FAQs.

## Privacy
All files are processed locally in your browser and deleted after processing.
`);
  });

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath, { maxAge: '1y', index: false }));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`freetoolsnosignup.com running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
