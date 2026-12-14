let lastObjectUrl: string | null = null;

function triggerBlobDownload(filename: string, blob: Blob): void {
  if (lastObjectUrl) {
    URL.revokeObjectURL(lastObjectUrl);
    lastObjectUrl = null;
  }
  const url = URL.createObjectURL(blob);
  lastObjectUrl = url;
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

export function downloadTxtFile(filename: string, content: string): void {
  const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
  triggerBlobDownload(filename, blob);
}

export function downloadJsonFile(filename: string, obj: unknown): void {
  const serialized = typeof obj === 'string' ? obj : JSON.stringify(obj, null, 2);
  const blob = new Blob([serialized], { type: 'application/json;charset=utf-8' });
  triggerBlobDownload(filename, blob);
}

export function downloadBlobFile(filename: string, blob: Blob): void {
  triggerBlobDownload(filename, blob);
}
