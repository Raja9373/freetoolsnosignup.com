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
      setStatusMessage('Connection error. Please email info@freetoolsnosignup.com directly.');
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
            <h1 className="font-display font-extrabold text-3xl text-[#0A1633]">
              About freetoolsnosignup.com
            </h1>
            <p>
              <strong>freetoolsnosignup.com</strong> is a fast, 3-in-1 global utility platform built for anyone who needs dependable PDF, Writing &amp; SEO, and GIF &amp; Video tools without accounts, paywalls, or email prompts.
            </p>
            <p>
              All 115 tools run directly inside your browser using modern Web APIs, HTML5 Canvas, Web Audio, Web Crypto, and client-side PDF processing. Your files stay on your device and are cleared immediately after processing.
            </p>
          </>
        )}

        {page === 'privacy' && (
          <>
            <h1 className="font-display font-extrabold text-3xl text-[#0A1633]">
              Privacy Policy
            </h1>
            <p>
              <strong>We do not store files.</strong> Every PDF, image, video, GIF, and text tool on freetoolsnosignup.com runs directly inside your local browser memory. We never archive, inspect, sell, or retain user documents.
            </p>
            <p>
              <strong>Files are deleted after processing.</strong> Because all processing stays client-side in temporary browser memory, any temporary file buffers are discarded immediately once you download your result or close the tab.
            </p>
            <p>
              <strong>Cookies &amp; Analytics.</strong> We use a minimal preference cookie (<code>FTNS_LOCALE</code>) and local storage to remember your language selection, as well as standard analytics (Google Analytics 4) to measure tool reliability and aggregate traffic without personally identifying your files.
            </p>
            <p>
              <strong>Google AdSense Disclosure.</strong> We use cookies for ads. Third-party vendors, including Google, use cookies to serve ads based on a user&apos;s prior visits to this website or other websites. Google&apos;s use of advertising cookies enables it and its partners to serve ads to users based on their visit to freetoolsnosignup.com and/or other sites on the Internet. Users may opt out of personalized advertising by visiting{' '}
              <a
                href="https://www.google.com/settings/ads"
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
          </>
        )}

        {page === 'terms' && (
          <>
            <h1 className="font-display font-extrabold text-3xl text-[#0A1633]">
              Terms of Use
            </h1>
            <p>
              All 115 tools across PDF Studio, Writing &amp; SEO Studio, and GIF &amp; Video Studio on freetoolsnosignup.com are provided 100% free of charge for personal, educational, and commercial workflows without signup.
            </p>
            <p>
              You retain full ownership and copyright of any files or text you process. Please ensure you have the legal right to edit, convert, or distribute any media processed with these tools. All utilities are provided &ldquo;as is&rdquo; without warranty.
            </p>
          </>
        )}

        {page === 'contact' && (
          <>
            <h1 className="font-display font-extrabold text-3xl text-[#0A1633]">
              Contact Us
            </h1>
            <p>
              Have a tool suggestion, translation improvement, partnership inquiry, or bug report? Send us a message using the form below or email{' '}
              <a href="mailto:info@freetoolsnosignup.com" className="text-[#1D4ED8] underline font-medium">
                info@freetoolsnosignup.com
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
      </article>
    </main>
  );
};
