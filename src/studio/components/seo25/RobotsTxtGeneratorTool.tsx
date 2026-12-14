import React, { useEffect, useMemo, useState } from 'react';
import { Check, Copy, Download, Plus, Trash2 } from 'lucide-react';
import { downloadTextFile } from './seo25Export';

interface PathRule {
  id: number;
  directive: 'Allow' | 'Disallow';
  path: string;
}

const DEFAULT_RULES: PathRule[] = [
  { id: 1, directive: 'Disallow', path: '/admin/' },
  { id: 2, directive: 'Disallow', path: '/private/' },
  { id: 3, directive: 'Allow', path: '/' },
];

export const RobotsTxtGeneratorTool: React.FC = () => {
  const [userAgent, setUserAgent] = useState('*');
  const [rules, setRules] = useState<PathRule[]>(DEFAULT_RULES);
  const [sitemapUrl, setSitemapUrl] = useState('https://www.freetoolsnosignup.com/sitemap.xml');
  const [crawlDelay, setCrawlDelay] = useState('');
  const [copied, setCopied] = useState(false);

  const robotsOutput = useMemo(() => {
    const lines: string[] = [];
    lines.push(`User-agent: ${userAgent.trim() || '*'}`);

    for (const rule of rules) {
      const cleanedPath = rule.path.trim();
      if (cleanedPath) {
        lines.push(`${rule.directive}: ${cleanedPath.startsWith('/') ? cleanedPath : `/${cleanedPath}`}`);
      }
    }

    const delayNum = Number(crawlDelay.trim());
    if (crawlDelay.trim() !== '' && Number.isFinite(delayNum) && delayNum > 0) {
      lines.push(`Crawl-delay: ${Math.round(delayNum)}`);
    }

    const cleanedSitemap = sitemapUrl.trim();
    if (cleanedSitemap) {
      lines.push('');
      lines.push(`Sitemap: ${cleanedSitemap}`);
    }

    return lines.join('\n') + '\n';
  }, [userAgent, rules, sitemapUrl, crawlDelay]);

  useEffect(() => {
    setCopied(false);
  }, [robotsOutput]);

  const addRule = () => {
    const nextId = rules.reduce((max, r) => Math.max(max, r.id), 0) + 1;
    setRules([...rules, { id: nextId, directive: 'Disallow', path: '/tmp/' }]);
  };

  const updateRule = (id: number, patch: Partial<PathRule>) => {
    setRules(rules.map((r) => (r.id === id ? { ...r, ...patch } : r)));
  };

  const removeRule = (id: number) => {
    setRules(rules.filter((r) => r.id !== id));
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(robotsOutput);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };

  const handleDownload = () => {
    downloadTextFile('robots.txt', robotsOutput, 'text/plain;charset=utf-8');
  };

  return (
    <div className="bg-white rounded-2xl border border-[#0A1633]/12 shadow-sm p-6 sm:p-8 space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="block space-y-1.5">
              <span className="text-xs font-bold text-[#0A1633]">User-agent</span>
              <select
                aria-label="User-agent"
                value={userAgent}
                onChange={(e) => setUserAgent(e.target.value)}
                className="w-full h-10 px-3 rounded-xl border border-[#0A1633]/20 bg-[#FAF8F3] text-xs font-bold text-[#0A1633]"
              >
                <option value="*">All Bots (*)</option>
                <option value="Googlebot">Googlebot</option>
                <option value="Bingbot">Bingbot</option>
                <option value="Googlebot-Image">Googlebot-Image</option>
                <option value="GPTBot">GPTBot</option>
              </select>
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-bold text-[#0A1633]">Crawl-delay (optional seconds)</span>
              <input
                type="number"
                min={0}
                max={120}
                aria-label="Crawl-delay"
                value={crawlDelay}
                onChange={(e) => setCrawlDelay(e.target.value)}
                placeholder="None (recommended)"
                className="w-full h-10 px-3 rounded-xl border border-[#0A1633]/20 bg-[#FAF8F3] focus:bg-white text-xs font-mono text-[#0A1633]"
              />
            </label>
          </div>

          <label className="block space-y-1.5">
            <span className="text-xs font-bold text-[#0A1633]">Sitemap URL</span>
            <input
              type="url"
              aria-label="Sitemap URL"
              value={sitemapUrl}
              onChange={(e) => setSitemapUrl(e.target.value)}
              placeholder="https://example.com/sitemap.xml"
              className="w-full h-10 px-3 rounded-xl border border-[#0A1633]/20 bg-[#FAF8F3] focus:bg-white text-xs font-mono text-[#0A1633]"
            />
          </label>

          {/* Allow / Disallow Path Rows */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-[#0A1633] uppercase tracking-wide">
                Allow / Disallow Rules ({rules.length})
              </span>
              <button
                type="button"
                onClick={addRule}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#0A1633] text-[#E5C158] text-xs font-bold cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Path Rule</span>
              </button>
            </div>

            <div className="space-y-2">
              {rules.map((rule) => (
                <div
                  key={rule.id}
                  className="flex items-center gap-2 p-2 rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3]"
                >
                  <select
                    aria-label={`Rule ${rule.id} Directive`}
                    value={rule.directive}
                    onChange={(e) =>
                      updateRule(rule.id, { directive: e.target.value as 'Allow' | 'Disallow' })
                    }
                    className="h-9 px-2.5 rounded-lg border border-[#0A1633]/15 bg-white text-xs font-bold text-[#0A1633]"
                  >
                    <option value="Disallow">Disallow</option>
                    <option value="Allow">Allow</option>
                  </select>
                  <input
                    type="text"
                    aria-label={`Rule ${rule.id} Path`}
                    value={rule.path}
                    onChange={(e) => updateRule(rule.id, { path: e.target.value })}
                    placeholder="/admin/"
                    className="flex-1 h-9 px-3 rounded-lg border border-[#0A1633]/15 bg-white font-mono text-xs text-[#0A1633]"
                  />
                  <button
                    type="button"
                    aria-label={`Remove rule ${rule.id}`}
                    onClick={() => removeRule(rule.id)}
                    className="p-2 rounded-lg text-[#0A1633]/55 hover:text-red-600 hover:bg-red-50 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="lg:col-span-5 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-sm font-bold text-[#0A1633]">Live robots.txt Preview</span>
            <button
              type="button"
              onClick={() => {
                setUserAgent('*');
                setRules(DEFAULT_RULES);
                setSitemapUrl('https://www.freetoolsnosignup.com/sitemap.xml');
                setCrawlDelay('');
              }}
              className="text-xs font-bold text-[#7C3AED] hover:underline cursor-pointer"
            >
              Reset Default
            </button>
          </div>
          <textarea
            rows={12}
            readOnly
            aria-label="Generated robots.txt"
            data-testid="robots-output"
            value={robotsOutput}
            spellCheck={false}
            className="w-full p-4 rounded-xl border border-[#0A1633]/15 bg-[#0A1633] text-[#FAF8F3] font-mono text-xs leading-relaxed"
          />
          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={() => void handleCopy()}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#0A1633] hover:bg-[#13254D] text-[#E5C158] text-xs font-bold cursor-pointer whitespace-nowrap"
            >
              {copied ? <Check className="w-4 h-4 text-[#16A34A]" /> : <Copy className="w-4 h-4" />}
              <span>{copied ? 'Copied robots.txt' : 'Copy robots.txt'}</span>
            </button>
            <button
              type="button"
              onClick={handleDownload}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-xs font-bold cursor-pointer whitespace-nowrap"
            >
              <Download className="w-4 h-4" />
              <span>Download robots.txt</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
