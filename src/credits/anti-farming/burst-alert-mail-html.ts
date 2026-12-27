/**
 * Plain-HTML renderer for internal ops alert mails.
 *
 * Avoids loading `.tsx`, `@react-email/*`, and `react-dom/server` on the live
 * web-proxy / task-runner event loop when an operational alert fires after
 * uptime (prod `DEMDnNvSKtj3DE7q`: 115 ms synchronous `importModule` + SSR
 * stall in `sendOperationalAlert`).
 */

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { htmlLang } from "next-vibe/core/i18n/core/language-utils";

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
  locale,
  action,
  buttons = [],
}: {
  subject: string;
  body: string;
  locale?: CountryLanguage;
  action?: string;
  buttons?: readonly { label: string; href: string }[];
}): string {
  const escapedSubject = escapeHtml(subject);
  const escapedBody = escapeHtml(body);
  return [
    "<!DOCTYPE html>",
    locale ? `<html lang="${htmlLang(locale)}">` : "<html>",
    "<head>",
    '<meta http-equiv="Content-Type" content="text/html; charset=UTF-8" />',
    '<meta name="color-scheme" content="light dark" />',
    "<style>@media(prefers-color-scheme:dark){.operator-body{background:#111827!important;color:#eef4fb!important}.operator-card{background:#1c283b!important}}</style>",
    "</head>",
    '<body class="operator-body" style="background:#f1f5f9;color:#16233a;font:15px/1.5 system-ui,sans-serif;margin:0;padding:24px 12px">',
    `<div style="display:none;overflow:hidden;line-height:1px;opacity:0;max-height:0;max-width:0">${escapedSubject}</div>`,
    '<main class="operator-card" style="background:#fff;margin:auto;padding:24px 18px;max-width:600px;border-radius:12px;overflow-wrap:anywhere">',
    `<h1 style="font-size:23px;line-height:1.25;margin:0 0 16px">${escapedSubject}</h1>`,
    `<p style="white-space:pre-wrap;margin:0">${escapedBody}</p>`,
    action
      ? `<p style="font-weight:600;margin:18px 0 8px">${escapeHtml(action)}</p>`
      : "",
    ...buttons.map(({ label, href }) =>
      /^https?:\/\//i.test(href)
        ? `<a style="display:inline-block;background:#2458ac;color:#fff;text-decoration:none;padding:9px 14px;border-radius:7px;margin:6px 6px 0 0" href="${escapeHtml(href)}">${escapeHtml(label)}</a>`
        : "",
    ),
    "</main>",
    "</body>",
    "</html>",
  ].join("");
}
