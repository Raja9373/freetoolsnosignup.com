import React, { useState } from 'react';
import { ArrowLeft, Send, CheckCircle2 } from 'lucide-react';
import { buildLocalizedPath, type LangCode, type UIStrings } from '../i18n';

interface InfoPageProps {
  page: 'about' | 'contact' | 'privacy' | 'terms';
  lang: LangCode;
  t: UIStrings;
  onNavigate: (path: string) => void;
}

export const InfoPages: React.FC<InfoPageProps> = ({ page, lang, t, onNavigate }) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');
  const [statusMessage, setStatusMessage] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus('sending');
    setStatusMessage('');
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          email,
          subject: 'freetoolsnosignup.com Contact Inquiry',
          message,
        }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setStatus('sent');
        setStatusMessage(data.message || 'Thank you! Your message has been received.');
        setName('');
        setEmail('');
        setMessage('');
      } else {
        setStatus('error');
        setStatusMessage(data.error || 'Could not send message. Please try again.');
      }
    } catch {
      setStatus('error');
      setStatusMessage('Connection error. Please email hello@freetoolsnosignup.com directly.');
    }
  };

  return (
    <main className="flex-1 max-w-3xl mx-auto px-4 sm:px-6 py-10 sm:py-14 w-full">
      <button
        type="button"
        onClick={() => onNavigate(buildLocalizedPath('/', lang))}
        className="inline-flex items-center gap-2 text-sm text-[#0A1633]/70 hover:text-[#0A1633] mb-6 cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>{t.backHome}</span>
      </button>

      <article className="bg-white rounded-2xl border border-[#0A1633]/12 p-7 sm:p-10 space-y-5 text-sm sm:text-base text-[#0A1633]/80 leading-relaxed">
        {page === 'about' && (
          <>
            <header className="border-b border-[#0A1633]/10 pb-4">
              <h1 className="font-display font-extrabold text-3xl text-[#0A1633]">
                About freetoolsnosignup.com
              </h1>
              <p className="mt-2 text-xs text-[#0A1633]/60">
                Last updated: December 2026 · Published by Alok Mohan Sharma &amp; the freetoolsnosignup.com Editorial Team
              </p>
            </header>
            <p>
              <strong>freetoolsnosignup.com</strong> is a free, privacy-first browser utility platform offering 820+ tools across 10 studios (PDF, Image, Video &amp; GIF, Audio, Writing &amp; SEO, Converter, Calculator, Developer, Business, and Fun) in 40 languages — with zero accounts, paywalls, or email prompts.
            </p>
            <h2 className="font-display font-bold text-lg text-[#0A1633] pt-2">
              Local Browser-Side Architecture
            </h2>
            <p>
              Core document, image, video, GIF, audio, and calculator utilities run directly inside your browser using HTML5 Canvas, WebAssembly, Web Audio, Web Crypto, and client-side PDF processing. Your files stay on your device memory and are released immediately when you finish or close the tab.
            </p>
            <h2 className="font-display font-bold text-lg text-[#0A1633] pt-2">
              Editorial Policy &amp; Accuracy Standards
            </h2>
            <p>
              Tool instructions, worked examples, and how-to guides are verified against actual browser tool behavior and standard mathematical formulas. Calculator, tax, SEO, and text-analysis outputs are provided as informational estimates rather than certified legal, financial, or medical advice.
            </p>
            <h2 className="font-display font-bold text-lg text-[#0A1633] pt-2">
              Transparent Monetization &amp; Contact
            </h2>
            <p>
              The platform remains free through clearly separated display advertising (Google AdSense). To report an issue or request a correction, email{' '}
              <a href="mailto:hello@freetoolsnosignup.com" className="text-[#1D4ED8] underline font-medium">
                hello@freetoolsnosignup.com
              </a>.
            </p>
          </>
        )}

        {page === 'privacy' && (
          <>
            <header className="border-b border-[#0A1633]/10 pb-4">
              <h1 className="font-display font-extrabold text-3xl text-[#0A1633]">
                Privacy Policy
              </h1>
              <p className="mt-2 text-xs text-[#0A1633]/60">
                Last updated: December 2026
              </p>
            </header>
            <p>
              <strong>We do not store files.</strong> Most PDF, image, video, GIF, audio, and text tools on freetoolsnosignup.com run directly inside your local browser memory. We never archive, inspect, sell, or retain user documents.
            </p>
            <p>
              <strong>Temporary memory cleared after use.</strong> Because local processing stays client-side in temporary browser memory, file buffers are discarded once you download your result or close the tab.
            </p>
            <p>
              <strong>Cookies &amp; Analytics.</strong> We use a minimal preference cookie (<code>FTNS_LOCALE</code>) and local storage to remember your language selection and shortcuts. Optional analytics are only activated when configured with a valid measurement ID to measure tool reliability in aggregate.
            </p>
            <p>
              <strong>Google AdSense Disclosure.</strong> Third-party vendors, including Google (Publisher ID <code>pub-9048615701580913</code>), use cookies to serve ads based on a user&apos;s prior visits to this website or other websites. Google&apos;s use of advertising cookies enables it and its partners to serve ads to users based on their visit to freetoolsnosignup.com and/or other sites on the Internet. Users may opt out of personalized advertising by visiting{' '}
              <a
                href="https://adssettings.google.com"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#1D4ED8] underline"
              >
                Google Ads Settings
              </a>{' '}
              or{' '}
              <a
                href="https://www.aboutads.info/choices/"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#1D4ED8] underline"
              >
                aboutads.info
              </a>.
            </p>
            <p>
              For GDPR, CCPA/CPRA, or privacy inquiries, email{' '}
              <a href="mailto:hello@freetoolsnosignup.com" className="text-[#1D4ED8] underline font-medium">
                hello@freetoolsnosignup.com
              </a>.
            </p>
          </>
        )}

        {page === 'terms' && (
          <>
            <header className="border-b border-[#0A1633]/10 pb-4">
              <h1 className="font-display font-extrabold text-3xl text-[#0A1633]">
                Terms of Service
              </h1>
              <p className="mt-2 text-xs text-[#0A1633]/60">
                Last updated: December 2026
              </p>
            </header>
            <p>
              All 820+ tools across our 10 studios (PDF, Image, Video &amp; GIF, Audio, Writing &amp; SEO, Converter, Calculator, Developer, Business, and Fun) on freetoolsnosignup.com are provided free of charge for personal, educational, and commercial workflows without signup.
            </p>
            <p>
              You retain full ownership and copyright of any files or text you process. Please ensure you have the legal right to edit, convert, or distribute any media processed with these tools. All utilities and calculator/SEO/AI heuristics are provided &ldquo;as is&rdquo; for informational purposes only without warranty.
            </p>
            <p>
              Automated abusive scraping, denial-of-service traffic, or unlawful use of synthetic test-data generators is prohibited. Questions may be sent to{' '}
              <a href="mailto:hello@freetoolsnosignup.com" className="text-[#1D4ED8] underline font-medium">
                hello@freetoolsnosignup.com
              </a>.
            </p>
          </>
        )}

        {page === 'contact' && (
          <>
            <header className="border-b border-[#0A1633]/10 pb-4">
              <h1 className="font-display font-extrabold text-3xl text-[#0A1633]">
                Contact Us
              </h1>
              <p className="mt-2 text-xs text-[#0A1633]/60">
                Last updated: December 2026
              </p>
            </header>
            <p>
              Have a tool suggestion, translation improvement, partnership inquiry, or bug report? Send us a message using the form below or email{' '}
              <a href="mailto:hello@freetoolsnosignup.com" className="text-[#1D4ED8] underline font-medium">
                hello@freetoolsnosignup.com
              </a>.
            </p>

            {status === 'sent' ? (
              <div className="p-5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 flex items-center gap-3">
                <CheckCircle2 className="w-5 h-5 shrink-0" />
                <span>{statusMessage}</span>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4 pt-2">
                <label className="block text-sm">
                  <span className="font-semibold text-[#0A1633]">Name</span>
                  <input
                    required
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="mt-1.5 w-full h-11 px-3.5 rounded-xl border border-[#0A1633]/20 bg-[#FAF8F3]/40 focus:bg-white text-sm"
                  />
                </label>
                <label className="block text-sm">
                  <span className="font-semibold text-[#0A1633]">Email</span>
                  <input
                    required
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="mt-1.5 w-full h-11 px-3.5 rounded-xl border border-[#0A1633]/20 bg-[#FAF8F3]/40 focus:bg-white text-sm"
                  />
                </label>
                <label className="block text-sm">
                  <span className="font-semibold text-[#0A1633]">Message</span>
                  <textarea
                    required
                    rows={4}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    className="mt-1.5 w-full p-3.5 rounded-xl border border-[#0A1633]/20 bg-[#FAF8F3]/40 focus:bg-white text-sm"
                  />
                </label>
                {status === 'error' && (
                  <p className="text-sm text-red-700">{statusMessage}</p>
                )}
                <button
                  type="submit"
                  disabled={status === 'sending'}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#0A1633] hover:bg-[#13254D] text-white font-semibold text-sm cursor-pointer disabled:opacity-60"
                >
                  <Send className="w-4 h-4" />
                  <span>{status === 'sending' ? 'Sending...' : 'Send Message'}</span>
                </button>
              </form>
            )}
          </>
        )}

        <nav aria-label="Trust and policy pages" className="pt-5 border-t border-[#0A1633]/10 flex flex-wrap gap-4 text-xs font-semibold text-[#1D4ED8]">
          <a href="/about" onClick={(e) => { e.preventDefault(); onNavigate('/about'); }}>About Us</a>
          <a href="/contact" onClick={(e) => { e.preventDefault(); onNavigate('/contact'); }}>Contact Us</a>
          <a href="/privacy" onClick={(e) => { e.preventDefault(); onNavigate('/privacy'); }}>Privacy Policy</a>
          <a href="/terms" onClick={(e) => { e.preventDefault(); onNavigate('/terms'); }}>Terms of Service</a>
          <a href={buildLocalizedPath('/blog', lang)} onClick={(e) => { e.preventDefault(); onNavigate(buildLocalizedPath('/blog', lang)); }}>How-To Guides</a>
        </nav>
      </article>
    </main>
  );
};
