import React, { useEffect, useMemo, useRef, useState } from 'react';
import QRCode from 'qrcode';
import { Check, Copy, Download, QrCode, AlertCircle } from 'lucide-react';

type QrMode = 'url' | 'text' | 'wifi' | 'email' | 'phone';
type ErrorCorrectionLevel = 'L' | 'M' | 'Q' | 'H';

export const QrCodeGeneratorTool: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [mode, setMode] = useState<QrMode>('url');
  const [textValue, setTextValue] = useState<string>('https://www.freetoolsnosignup.com');
  const [wifiSsid, setWifiSsid] = useState<string>('OfficeWiFi');
  const [wifiPass, setWifiPass] = useState<string>('SecurePass2026');
  const [wifiAuth, setWifiAuth] = useState<'WPA' | 'WEP' | 'nopass'>('WPA');
  const [emailTo, setEmailTo] = useState<string>('hello@example.com');
  const [emailSubject, setEmailSubject] = useState<string>('Quick Question');
  const [phoneNum, setPhoneNum] = useState<string>('+14155550199');

  const [sizePx, setSizePx] = useState<number>(512);
  const [ecc, setEcc] = useState<ErrorCorrectionLevel>('M');
  const [fgColor, setFgColor] = useState<string>('#0A1633');
  const [bgColor, setBgColor] = useState<string>('#FFFFFF');
  const [svgMarkup, setSvgMarkup] = useState<string>('');
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const payload = useMemo(() => {
    switch (mode) {
      case 'url':
      case 'text':
        return textValue.trim();
      case 'wifi':
        return `WIFI:T:${wifiAuth};S:${wifiSsid.replace(/([\\;,:"])/g, '\\$1')};P:${wifiPass.replace(/([\\;,:"])/g, '\\$1')};;`;
      case 'email':
        return `mailto:${emailTo.trim()}${emailSubject.trim() ? `?subject=${encodeURIComponent(emailSubject.trim())}` : ''}`;
      case 'phone':
        return `tel:${phoneNum.trim()}`;
    }
  }, [mode, textValue, wifiAuth, wifiSsid, wifiPass, emailTo, emailSubject, phoneNum]);

  useEffect(() => {
    let cancelled = false;
    const renderQr = async () => {
      if (!payload) {
        setError('Enter a URL or text above to generate a scannable QR code.');
        setSvgMarkup('');
        return;
      }
      setError(null);
      try {
        if (canvasRef.current) {
          await QRCode.toCanvas(canvasRef.current, payload, {
            width: sizePx,
            margin: 4, // Standard 4-module quiet zone required by ISO/IEC 18004 for reliable phone camera scan
            errorCorrectionLevel: ecc,
            color: {
              dark: fgColor,
              light: bgColor,
            },
          });
        }
        const svg = await QRCode.toString(payload, {
          type: 'svg',
          width: sizePx,
          margin: 4,
          errorCorrectionLevel: ecc,
          color: {
            dark: fgColor,
            light: bgColor,
          },
        });
        if (!cancelled) setSvgMarkup(svg);
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Unable to encode QR payload.');
        }
      }
    };
    renderQr();
    return () => {
      cancelled = true;
    };
  }, [payload, sizePx, ecc, fgColor, bgColor]);

  const handleDownloadPng = () => {
    const canvas = canvasRef.current;
    if (!canvas || !payload) return;
    canvas.toBlob((blob) => {
      if (!blob) return;
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `qrcode-${sizePx}px.png`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1500);
    }, 'image/png');
  };

  const handleDownloadSvg = () => {
    if (!svgMarkup) return;
    const blob = new Blob([svgMarkup], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `qrcode-${sizePx}px.svg`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
  };

  const handleCopyPayload = async () => {
    if (!payload) return;
    await navigator.clipboard.writeText(payload);
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };

  return (
    <div className="bg-white rounded-2xl border border-[#0A1633]/12 shadow-sm p-5 sm:p-7 space-y-6">
      {/* Mode Selector */}
      <div
        role="tablist"
        aria-label="QR Code content type"
        className="flex flex-wrap gap-1.5 p-1 rounded-xl bg-[#FAF8F3] border border-[#0A1633]/10"
      >
        {(
          [
            { id: 'url', label: 'Link / URL' },
            { id: 'text', label: 'Plain Text' },
            { id: 'wifi', label: 'Wi-Fi' },
            { id: 'email', label: 'Email' },
            { id: 'phone', label: 'Phone' },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={mode === tab.id}
            onClick={() => setMode(tab.id)}
            className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              mode === tab.id
                ? 'bg-[#0A1633] text-white'
                : 'text-[#0A1633]/75 hover:text-[#0A1633] hover:bg-white'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[1.2fr_1fr] gap-6 items-start">
        {/* Left: Input + Customization */}
        <div className="space-y-4">
          {(mode === 'url' || mode === 'text') && (
            <div className="space-y-1.5">
              <label htmlFor="qr-input" className="block text-xs font-semibold text-[#0A1633]/75">
                {mode === 'url' ? 'Website URL or Link' : 'Text Content to Encode'}
              </label>
              <textarea
                id="qr-input"
                rows={3}
                value={textValue}
                onChange={(e) => setTextValue(e.target.value)}
                placeholder={mode === 'url' ? 'https://example.com' : 'Type any text, coupon code, or note...'}
                className="w-full px-4 py-3 rounded-xl border border-[#0A1633]/15 bg-[#FAF8F3] text-sm font-mono text-[#0A1633] focus:outline-none focus:border-[#7C3AED] focus:bg-white"
              />
            </div>
          )}

          {mode === 'wifi' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="block text-xs font-semibold text-[#0A1633]/70">Network Name (SSID)</label>
                <input
                  type="text"
                  value={wifiSsid}
                  onChange={(e) => setWifiSsid(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#0A1633]/15 bg-[#FAF8F3] text-sm text-[#0A1633]"
                />
              </div>
              <div className="space-y-1">
                <label className="block text-xs font-semibold text-[#0A1633]/70">Password</label>
                <input
                  type="text"
                  value={wifiPass}
                  onChange={(e) => setWifiPass(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#0A1633]/15 bg-[#FAF8F3] text-sm font-mono text-[#0A1633]"
                />
              </div>
              <div className="space-y-1 sm:col-span-2">
                <label className="block text-xs font-semibold text-[#0A1633]/70">Security</label>
                <select
                  value={wifiAuth}
                  onChange={(e) => setWifiAuth(e.target.value as 'WPA' | 'WEP' | 'nopass')}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#0A1633]/15 bg-white text-sm font-semibold text-[#0A1633]"
                >
                  <option value="WPA">WPA / WPA2 / WPA3</option>
                  <option value="WEP">WEP</option>
                  <option value="nopass">Open (No Password)</option>
                </select>
              </div>
            </div>
          )}

          {mode === 'email' && (
            <div className="space-y-3">
              <div className="space-y-1">
                <label className="block text-xs font-semibold text-[#0A1633]/70">Recipient Email</label>
                <input
                  type="email"
                  value={emailTo}
                  onChange={(e) => setEmailTo(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#0A1633]/15 bg-[#FAF8F3] text-sm text-[#0A1633]"
                />
              </div>
              <div className="space-y-1">
                <label className="block text-xs font-semibold text-[#0A1633]/70">Subject</label>
                <input
                  type="text"
                  value={emailSubject}
                  onChange={(e) => setEmailSubject(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#0A1633]/15 bg-[#FAF8F3] text-sm text-[#0A1633]"
                />
              </div>
            </div>
          )}

          {mode === 'phone' && (
            <div className="space-y-1">
              <label className="block text-xs font-semibold text-[#0A1633]/70">Phone Number</label>
              <input
                type="tel"
                value={phoneNum}
                onChange={(e) => setPhoneNum(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#0A1633]/15 bg-[#FAF8F3] text-sm font-mono text-[#0A1633]"
              />
            </div>
          )}

          {/* Options Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
            <div className="space-y-1">
              <label htmlFor="qr-size" className="block text-xs font-semibold text-[#0A1633]/70">
                Resolution
              </label>
              <select
                id="qr-size"
                value={sizePx}
                onChange={(e) => setSizePx(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-xl border border-[#0A1633]/15 bg-white text-xs font-semibold text-[#0A1633]"
              >
                <option value={256}>256 × 256 px</option>
                <option value={512}>512 × 512 px</option>
                <option value={1024}>1024 × 1024 px</option>
              </select>
            </div>

            <div className="space-y-1">
              <label htmlFor="qr-ecc" className="block text-xs font-semibold text-[#0A1633]/70">
                Error Correction
              </label>
              <select
                id="qr-ecc"
                value={ecc}
                onChange={(e) => setEcc(e.target.value as ErrorCorrectionLevel)}
                className="w-full px-3 py-2 rounded-xl border border-[#0A1633]/15 bg-white text-xs font-semibold text-[#0A1633]"
              >
                <option value="L">L (7%)</option>
                <option value="M">M (15% Std)</option>
                <option value="Q">Q (25%)</option>
                <option value="H">H (30% Max)</option>
              </select>
            </div>

            <div className="space-y-1">
              <label htmlFor="qr-fg" className="block text-xs font-semibold text-[#0A1633]/70">
                QR Color
              </label>
              <input
                id="qr-fg"
                type="color"
                value={fgColor}
                onChange={(e) => setFgColor(e.target.value)}
                className="w-full h-9 rounded-xl border border-[#0A1633]/15 bg-white p-1 cursor-pointer"
              />
            </div>

            <div className="space-y-1">
              <label htmlFor="qr-bg" className="block text-xs font-semibold text-[#0A1633]/70">
                Background
              </label>
              <input
                id="qr-bg"
                type="color"
                value={bgColor}
                onChange={(e) => setBgColor(e.target.value)}
                className="w-full h-9 rounded-xl border border-[#0A1633]/15 bg-white p-1 cursor-pointer"
              />
            </div>
          </div>

          <div className="flex items-center justify-between pt-2 border-t border-[#0A1633]/10 text-xs text-[#0A1633]/65">
            <span>ISO/IEC 18004 standard · 4-module quiet zone · Scannable on iOS &amp; Android</span>
            <button
              type="button"
              onClick={handleCopyPayload}
              disabled={!payload}
              className="inline-flex items-center gap-1 font-semibold text-[#7C3AED] hover:text-[#6D28D9] cursor-pointer whitespace-nowrap shrink-0"
            >
              {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'Copied' : 'Copy Text'}</span>
            </button>
          </div>
        </div>

        {/* Right: Live Scannable QR Preview + Export */}
        <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-5 flex flex-col items-center gap-4">
          {error ? (
            <div className="flex items-center gap-2 text-xs font-medium text-red-700 py-12">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          ) : (
            <div className="p-3 bg-white rounded-xl border border-[#0A1633]/10 shadow-xs">
              <canvas
                ref={canvasRef}
                data-testid="qr-canvas"
                className="w-56 h-56 sm:w-64 sm:h-64 block"
              />
            </div>
          )}

          <div className="flex flex-wrap items-center justify-center gap-2.5 w-full">
            <button
              type="button"
              disabled={!payload || !!error}
              onClick={handleDownloadPng}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#0A1633] hover:bg-[#13244D] text-white text-xs sm:text-sm font-bold cursor-pointer disabled:opacity-50 whitespace-nowrap shrink-0"
            >
              <Download className="w-4 h-4 text-[#C9A227]" />
              <span>Download PNG</span>
            </button>
            <button
              type="button"
              disabled={!svgMarkup}
              onClick={handleDownloadSvg}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-[#0A1633]/15 hover:border-[#7C3AED] text-[#0A1633] text-xs sm:text-sm font-semibold cursor-pointer disabled:opacity-50 whitespace-nowrap shrink-0"
            >
              <QrCode className="w-4 h-4 text-[#7C3AED]" />
              <span>Download SVG</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
