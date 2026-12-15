import React, { useMemo, useState } from 'react';
import JSZip from 'jszip';
import { Archive, Check, Copy, Download, Folder, File as FileIcon, Search, Upload } from 'lucide-react';
import { copyTextToClipboard, downloadCsvFile, formatBytes } from './file40Export';

interface ZipEntryInfo {
  name: string;
  isDir: boolean;
  uncompressedSize: number;
  dateStr: string;
}

export const ZipFileInfoTool: React.FC = () => {
  const [archiveName, setArchiveName] = useState<string>('');
  const [archiveSize, setArchiveSize] = useState<number>(0);
  const [entries, setEntries] = useState<ZipEntryInfo[]>([]);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [copied, setCopied] = useState<boolean>(false);

  const handleZipUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setLoading(true);
    setErrorMsg(null);
    setCopied(false);

    try {
      const zip = await JSZip.loadAsync(file);
      const parsed: ZipEntryInfo[] = [];

      const zipObjects = Object.values(zip.files);
      for (const obj of zipObjects) {
        let uncompressedSize = 0;
        if (!obj.dir) {
          const internalData = (obj as unknown as { _data?: { uncompressedSize?: number } })._data;
          if (internalData && typeof internalData.uncompressedSize === 'number') {
            uncompressedSize = internalData.uncompressedSize;
          } else {
            const bytes = await obj.async('uint8array');
            uncompressedSize = bytes.byteLength;
          }
        }
        parsed.push({
          name: obj.name,
          isDir: obj.dir,
          uncompressedSize,
          dateStr: obj.date ? obj.date.toISOString().slice(0, 10) : '—',
        });
      }

      parsed.sort((a, b) => a.name.localeCompare(b.name));
      setArchiveName(file.name);
      setArchiveSize(file.size);
      setEntries(parsed);
      setSearchQuery('');
    } catch {
      setEntries([]);
      setArchiveName('');
      setArchiveSize(0);
      setErrorMsg('Could not read ZIP archive. Please make sure the selected file is a valid .zip file.');
    } finally {
      setLoading(false);
    }
  };

  const stats = useMemo(() => {
    const totalFiles = entries.filter((e) => !e.isDir).length;
    const totalFolders = entries.filter((e) => e.isDir).length;
    const totalUncompressed = entries.reduce((sum, e) => sum + e.uncompressedSize, 0);
    return { totalFiles, totalFolders, totalUncompressed };
  }, [entries]);

  const filteredEntries = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return entries;
    return entries.filter((e) => e.name.toLowerCase().includes(q));
  }, [entries, searchQuery]);

  const handleCopy = async () => {
    if (filteredEntries.length === 0) return;
    const lines = [
      `ZIP Archive Inspector: ${archiveName}`,
      `Archive Size: ${formatBytes(archiveSize)} | Files: ${stats.totalFiles} | Folders: ${stats.totalFolders} | Total Uncompressed: ${formatBytes(stats.totalUncompressed)}`,
      '==================================================================',
      ...filteredEntries.map(
        (e) => `${e.isDir ? '[DIR] ' : '[FILE]'} ${e.name} — ${e.isDir ? 'Folder' : formatBytes(e.uncompressedSize)} (${e.dateStr})`,
      ),
    ];
    const ok = await copyTextToClipboard(lines.join('\n'));
    if (ok) setCopied(true);
  };

  const handleDownloadCsv = () => {
    if (filteredEntries.length === 0) return;
    const rows: Array<Array<string | number>> = [
      ['Entry Path', 'Type', 'Uncompressed Bytes', 'Readable Size', 'Modified Date'],
      ...filteredEntries.map((e) => [
        e.name,
        e.isDir ? 'Folder' : 'File',
        e.uncompressedSize,
        e.isDir ? 'Folder' : formatBytes(e.uncompressedSize),
        e.dateStr,
      ]),
    ];
    downloadCsvFile('zip-contents-list.csv', rows);
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm space-y-5">
        <div>
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <Archive className="w-5 h-5 text-indigo-600" />
            ZIP Archive Inspector (100% Browser-Side JSZip)
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Inspect files, folders, and uncompressed sizes inside any .zip archive locally in your browser without uploading or extracting to a server.
          </p>
        </div>

        <label
          htmlFor="zip-upload"
          className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-indigo-300 bg-indigo-50/50 p-6 cursor-pointer hover:bg-indigo-50 transition-colors"
        >
          <Upload className="w-7 h-7 text-indigo-600 mb-2" />
          <span className="text-sm font-bold text-indigo-900">
            {loading ? 'Reading ZIP archive...' : archiveName ? `Loaded: ${archiveName}` : 'Click to Upload a .zip File'}
          </span>
          <span className="text-xs text-slate-500 mt-1">No server upload — inspected completely offline via JSZip</span>
          <input
            id="zip-upload"
            type="file"
            accept=".zip,application/zip,application/x-zip-compressed"
            onChange={handleZipUpload}
            className="sr-only"
          />
        </label>

        {errorMsg && (
          <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">
            {errorMsg}
          </div>
        )}

        {entries.length > 0 && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="rounded-xl border border-indigo-200 bg-indigo-50/80 p-3.5">
                <p className="text-[11px] font-semibold uppercase text-indigo-700">Total Files</p>
                <p className="text-2xl font-extrabold text-indigo-950 mt-0.5">{stats.totalFiles}</p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
                <p className="text-[11px] font-semibold uppercase text-slate-600">Folders</p>
                <p className="text-2xl font-extrabold text-slate-900 mt-0.5">{stats.totalFolders}</p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
                <p className="text-[11px] font-semibold uppercase text-slate-600">Archive Size</p>
                <p className="text-xl font-extrabold text-slate-900 mt-1">{formatBytes(archiveSize)}</p>
              </div>
              <div className="rounded-xl border border-emerald-200 bg-emerald-50/80 p-3.5">
                <p className="text-[11px] font-semibold uppercase text-emerald-700">Uncompressed</p>
                <p className="text-xl font-extrabold text-emerald-950 mt-1">{formatBytes(stats.totalUncompressed)}</p>
              </div>
            </div>

            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search files or folders inside archive..."
                className="w-full rounded-xl border border-slate-300 pl-10 pr-4 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
              />
            </div>

            <div className="overflow-x-auto max-h-72 overflow-y-auto rounded-xl border border-slate-200">
              <table className="w-full text-sm text-left border-collapse">
                <thead className="sticky top-0 bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-600">
                  <tr>
                    <th className="py-2.5 px-3 font-semibold">Entry Name</th>
                    <th className="py-2.5 px-3 font-semibold w-24">Type</th>
                    <th className="py-2.5 px-3 font-semibold w-32 text-right">Size</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredEntries.map((entry) => (
                    <tr key={entry.name} className="hover:bg-slate-50">
                      <td className="py-2 px-3 font-mono text-xs text-slate-900 flex items-center gap-2">
                        {entry.isDir ? (
                          <Folder className="w-4 h-4 text-amber-500 shrink-0" />
                        ) : (
                          <FileIcon className="w-4 h-4 text-indigo-500 shrink-0" />
                        )}
                        <span className="break-all">{entry.name}</span>
                      </td>
                      <td className="py-2 px-3 text-xs font-semibold text-slate-600">
                        {entry.isDir ? 'Folder' : 'File'}
                      </td>
                      <td className="py-2 px-3 text-right font-mono text-xs text-slate-700">
                        {entry.isDir ? '—' : formatBytes(entry.uncompressedSize)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
              >
                {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                {copied ? 'Copied List' : 'Copy List'}
              </button>
              <button
                type="button"
                onClick={handleDownloadCsv}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-50"
              >
                <Download className="w-4 h-4" />
                Download CSV
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
