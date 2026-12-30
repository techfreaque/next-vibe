/**
 * RSS 2.0 document. One builder for every public feed, so escaping and dates
 * are right in all of them. Pure.
 */

export interface RssItem {
  title: string;
  link: string;
  /** Stable id; `permalink` says that it is also the address. */
  guid: { value: string; permalink: boolean };
  /** YYYY-MM-DD. */
  date: string;
  category?: string;
  description: string;
}

export interface RssChannel {
  title: string;
  link: string;
  description: string;
  language: string;
  selfUrl: string;
  /** YYYY-MM-DD of the newest change, null for an empty feed. */
  lastBuildDate: string | null;
  items: readonly RssItem[];
}

function escapeXml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;");
}

function rfc822(date: string): string {
  return new Date(`${date}T00:00:00Z`).toUTCString();
}

export function buildRss(channel: RssChannel): string {
  const lines: string[] = [
    `<?xml version="1.0" encoding="UTF-8"?>`,
    `<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">`,
    `  <channel>`,
    `    <title>${escapeXml(channel.title)}</title>`,
    `    <link>${escapeXml(channel.link)}</link>`,
    `    <description>${escapeXml(channel.description)}</description>`,
    `    <language>${escapeXml(channel.language)}</language>`,
    `    <atom:link href="${escapeXml(channel.selfUrl)}" rel="self" type="application/rss+xml"/>`,
  ];
  if (channel.lastBuildDate !== null) {
    lines.push(
      `    <lastBuildDate>${rfc822(channel.lastBuildDate)}</lastBuildDate>`,
    );
  }
  for (const item of channel.items) {
    lines.push(
      `    <item>`,
      `      <title>${escapeXml(item.title)}</title>`,
      `      <link>${escapeXml(item.link)}</link>`,
      `      <guid isPermaLink="${item.guid.permalink}">${escapeXml(item.guid.value)}</guid>`,
      `      <pubDate>${rfc822(item.date)}</pubDate>`,
    );
    if (item.category !== undefined) {
      lines.push(`      <category>${escapeXml(item.category)}</category>`);
    }
    lines.push(
      `      <description>${escapeXml(item.description)}</description>`,
      `    </item>`,
    );
  }
  lines.push(`  </channel>`, `</rss>`, ``);
  return lines.join("\n");
}
