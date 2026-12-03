import React, { useState } from 'react';
import { ArrowLeft, Send, CheckCircle2 } from 'lucide-react';
import type { UIStrings } from '../i18n';

interface InfoPageProps {
  page: 'about' | 'contact' | 'privacy' | 'terms';
  t: UIStrings;
  onNavigate: (path: string) => void;
}

export const InfoPages: React.FC<InfoPageProps> = ({ page, t, onNavigate }) => {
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
        onClick={() => onNavigate('/')}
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
              <strong>freetoolsnosignup.com</strong> is a fast, 3-in-1 global utility platform built for anyone who needs dependable PDF, Writing & SEO, and GIF & Video tools without accounts, paywalls, or email prompts.
            </p>
            <p>
              All 60 tools run directly inside your browser using modern Web APIs, HTML5 Canvas, Web Audio, Web Crypto, and client-side PDF processing. Your files stay on your device and are cleared immediately after processing.
            </p>
          </>
        )}

        {page === 'privacy' && (
          <>
            <h1 className="font-display font-extrabold text-3xl text-[#0A1633]">
              Privacy Policy
            </h1>
            <p>
              <strong>Your files are deleted after processing.</strong> Every PDF, image, video, GIF, and text tool on freetoolsnosignup.com runs directly in your local browser memory. We do not store uploaded documents on remote servers.
            </p>
            <p>
              We use a minimal preference cookie (<code>FTNS_LOCALE</code>) and browser local storage solely to remember your chosen interface language. No user accounts, login profiles, or personal file archives exist on this platform.
            </p>
          </>
        )}

        {page === 'terms' && (
          <>
            <h1 className="font-display font-extrabold text-3xl text-[#0A1633]">
              Terms of Use
            </h1>
            <p>
              All tools on freetoolsnosignup.com are provided free of charge for personal, educational, and commercial workflows without registration.
            </p>
            <p>
              You retain full ownership of any files or text you process. Please ensure you have the legal right to edit, convert, or distribute any media processed with these tools. All utilities are provided &ldquo;as is&rdquo; without warranty.
            </p>
          </>
        )}

        {page === 'contact' && (
          <>
            <h1 className="font-display font-extrabold text-3xl text-[#0A1633]">
              Contact Us
            </h1>
            <p>
              Have a tool suggestion, translation improvement, or bug report? Send us a note below or email{' '}
              <a href="mailto:hello@freetoolsnosignup.com" className="text-[#1D4ED8] underline">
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
      </article>
    </main>
  );
};
