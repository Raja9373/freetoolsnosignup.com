import React, { useMemo, useState } from 'react';
import { ArrowDown, ArrowUp, Check, Copy, Download, Files, Trash2, Upload } from 'lucide-react';
import { copyTextToClipboard, downloadTextFile, formatBytes } from './file40Export';

interface LoadedTextFile {
  id: number;
  name: string;
  size: number;
  content: string;
}

type SeparatorKind = 'blankline' | 'newline' | 'divider' | 'filename' | 'none';

function readTextViaFileReader(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(typeof reader.result === 'string' ? reader.result : '');
    reader.onerror = () => reject(new Error(`Failed to read ${file.name}`));
    reader.readAsText(file);
  });
}

export const TextFileMergerTool: React.FC = () => {
  const [files, setFiles] = useState<LoadedTextFile[]>([]);
  const [nextId, setNextId] = useState<number>(1);
  const [separator, setSeparator] = useState<SeparatorKind>('blankline');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [copied, setCopied] = useState<boolean>(false);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = Array.from(e.target.files ?? []);
    e.target.value = '';
    if (selected.length === 0) return;

    const remainingSlots = Math.max(0, 10 - files.length);
    if (remainingSlots === 0) {
      setErrorMsg('Maximum 10 text files reached. Remove a file before adding more.');
      return;
    }

    const toProcess = selected.slice(0, remainingSlots);
    if (selected.length > remainingSlots) {
      setErrorMsg(`Only the first ${remainingSlots} file(s) were added (limit: 10 files).`);
    } else {
      setErrorMsg(null);
    }

    try {
      const loaded: LoadedTextFile[] = [];
      let idCounter = nextId;
      for (const f of toProcess) {
        const content = await readTextViaFileReader(f);
        loaded.push({ id: idCounter, name: f.name, size: f.size, content });
        idCounter += 1;
      }
      setFiles((prev) => [...prev, ...loaded]);
      setNextId(idCounter);
      setCopied(false);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to read selected text files.');
    }
  };

  const moveItem = (index: number, delta: -1 | 1) => {
    const target = index + delta;
    if (target < 0 || target >= files.length) return;
    setFiles((prev) => {
      const next = [...prev];
      const [item] = next.splice(index, 1);
      next.splice(target, 0, item);
      return next;
    });
    setCopied(false);
  };

  const removeItem = (id: number) => {
    setFiles((prev) => prev.filter((f) => f.id !== id));
    setCopied(false);
  };

  const mergedInfo = useMemo(() => {
    if (files.length === 0) {
      return { text: '', chars: 0, lines: 0 };
    }
    let text = '';
    if (separator === 'filename') {
      text = files
        .map((f) => `===== ${f.name} =====\n${f.content}`)
        .join('\n\n');
    } else {
      const sepStr =
        separator === 'blankline'
          ? '\n\n'
          : separator === 'newline'
            ? '\n'
            : separator === 'divider'
              ? '\n\n----------------------------------------\n\n'
              : '';
      text = files.map((f) => f.content).join(sepStr);
    }
    const lines = text ? text.split(/\r?\n/).length : 0;
    return { text, chars: text.length, lines };
  }, [files, separator]);

  const handleCopy = async () => {
    if (!mergedInfo.text) return;
    const ok = await copyTextToClipboard(mergedInfo.text);
    if (ok) setCopied(true);
  };

  const handleDownload = () => {
    if (!mergedInfo.text) return;
    downloadTextFile('merged-text-files.txt', mergedInfo.text);
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm space-y-5">
        <div>
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <Files className="w-5 h-5 text-indigo-600" />
            Text File Merger (2–10 .txt Files in Browser)
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Upload 2 to 10 plain text files via FileReader, reorder them Up/Down, choose a separator, and download one merged .txt file.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-end">
          <div>
            <label
              htmlFor="tfm-upload"
              className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-indigo-300 bg-indigo-50/50 p-5 cursor-pointer hover:bg-indigo-50 transition-colors"
            >
              <Upload className="w-6 h-6 text-indigo-600 mb-1.5" />
              <span className="text-sm font-bold text-indigo-900">
                Choose 2–10 .txt Files ({files.length}/10 loaded)
              </span>
              <span className="text-xs text-slate-500 mt-0.5">Files are read locally in your browser via FileReader</span>
              <input
                id="tfm-upload"
                type="file"
                accept=".txt,text/plain,.md,.log,.csv"
                multiple
                onChange={handleFileUpload}
                className="sr-only"
              />
            </label>
          </div>

          <div className="space-y-2">
            <label htmlFor="tfm-sep" className="block text-xs font-semibold uppercase text-slate-600">
              File Separator Option
            </label>
            <select
              id="tfm-sep"
              value={separator}
              onChange={(e) => {
                setSeparator(e.target.value as SeparatorKind);
                setCopied(false);
              }}
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-semibold text-slate-900 focus:border-indigo-500 focus:outline-none"
            >
              <option value="blankline">Blank Line Between Files</option>
              <option value="newline">Single New Line</option>
              <option value="divider">Dashed Divider (---)</option>
              <option value="filename">Filename Header (===== name =====)</option>
              <option value="none">No Separator (Direct Join)</option>
            </select>
            <div className="flex flex-wrap gap-2 text-xs font-semibold text-slate-600">
              <span className="rounded-lg bg-slate-100 px-2.5 py-1">Files: {files.length}</span>
              <span className="rounded-lg bg-slate-100 px-2.5 py-1">Lines: {mergedInfo.lines}</span>
              <span className="rounded-lg bg-slate-100 px-2.5 py-1">Chars: {mergedInfo.chars}</span>
            </div>
          </div>
        </div>

        {errorMsg && (
          <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-2.5 text-xs font-semibold text-amber-800">
            {errorMsg}
          </div>
        )}

        {files.length > 0 && (
          <div className="space-y-2">
            <h3 className="text-xs font-bold uppercase tracking-wide text-slate-600">
              Merge Order (Top to Bottom)
            </h3>
            <div className="divide-y divide-slate-100 rounded-xl border border-slate-200 overflow-hidden">
              {files.map((item, idx) => (
                <div key={item.id} className="bg-white px-3.5 py-2.5 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <span className="text-xs font-bold text-indigo-700 mr-2">#{idx + 1}</span>
                    <span className="text-sm font-semibold text-slate-900 truncate">{item.name}</span>
                    <span className="ml-2 text-xs text-slate-500">({formatBytes(item.size)})</span>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => moveItem(idx, -1)}
                      disabled={idx === 0}
                      aria-label="Move file up"
                      className="p-1.5 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-100 disabled:opacity-30"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => moveItem(idx, 1)}
                      disabled={idx === files.length - 1}
                      aria-label="Move file down"
                      className="p-1.5 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-100 disabled:opacity-30"
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => removeItem(item.id)}
                      aria-label="Remove file"
                      className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        <div>
          <span className="block text-xs font-semibold uppercase text-slate-600 mb-1">
            Merged Preview
          </span>
          <pre className="whitespace-pre-wrap font-mono text-xs sm:text-sm text-slate-900 bg-slate-50 border border-slate-200 rounded-xl p-4 min-h-[140px] max-h-72 overflow-y-auto">
            {mergedInfo.text || 'Upload 2 or more .txt files to see the live merged preview here.'}
          </pre>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={handleCopy}
            disabled={!mergedInfo.text}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-40"
          >
            {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            {copied ? 'Copied Merged Text' : 'Copy Merged Text'}
          </button>
          <button
            type="button"
            onClick={handleDownload}
            disabled={!mergedInfo.text}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-50 disabled:opacity-40"
          >
            <Download className="w-4 h-4" />
            Download Merged .txt
          </button>
        </div>
      </div>
    </div>
  );
};
