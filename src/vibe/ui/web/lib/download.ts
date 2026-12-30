export const supportsTextFileDownload = true;

/** Firefox and Safari read the file only some time after the click. */
const KEEP_FILE_MS = 60_000;

function downloadBlob(filename: string, blob: Blob): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), KEEP_FILE_MS);
}

export function downloadFile(
  filename: string,
  content: string,
  mimeType = "text/plain",
): void {
  downloadBlob(filename, new Blob([content], { type: mimeType }));
}

export function downloadBinaryFile(
  filename: string,
  data: Uint8Array<ArrayBuffer>,
  mimeType = "application/octet-stream",
): void {
  downloadBlob(filename, new Blob([data], { type: mimeType }));
}

export function downloadFromUrl(filename: string, url: string): void {
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.target = "_blank";
  document.body.append(a);
  a.click();
  document.body.removeChild(a);
}
