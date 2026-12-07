/**
 * Plain-HTML renderer for internal ops alert mails.
 *
 * Avoids loading `.tsx`, `@react-email/*`, and `react-dom/server` on the live
 * web-proxy / task-runner event loop when an operational alert fires after
 * uptime (prod `DEMDnNvSKtj3DE7q`: 115 ms synchronous `importModule` + SSR
 * stall in `sendOperationalAlert`).
 */

const HTML_ESCAPE_MAP: Record<string, string> = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;",
};

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (char) => HTML_ESCAPE_MAP[char] ?? char);
}

export function renderBurstAlertEmailHtml({
  subject,
  body,
}: {
  subject: string;
  body: string;
}): string {
  const escapedSubject = escapeHtml(subject);
  const escapedBody = escapeHtml(body);
  return [
    "<!DOCTYPE html>",
    "<html>",
    "<head>",
    '<meta http-equiv="Content-Type" content="text/html; charset=UTF-8" />',
    "</head>",
    "<body style=\"background-color:#f6f9fc;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;margin:0;padding:0\">",
    `<div style="display:none;overflow:hidden;line-height:1px;opacity:0;max-height:0;max-width:0">${escapedSubject}</div>`,
    '<div style="background-color:#ffffff;margin:0 auto;padding:24px 20px;max-width:720px;border-radius:8px">',
    `<p style="font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:13px;line-height:1.5;color:#111827;white-space:pre-wrap;margin:0">${escapedBody}</p>`,
    "</div>",
    "</body>",
    "</html>",
  ].join("");
}
