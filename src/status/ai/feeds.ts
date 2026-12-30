/**
 * Reads the makers' status feeds into one incident shape. Pure: text in,
 * incidents out, newest first. A feed that does not have the expected form
 * throws nothing and returns null, so the page can say that it could not read
 * it.
 */

import { z } from "zod";

import type { AiFeed } from "./services";

export interface AiIncident {
  /** The maker's own words. */
  title: string;
  /** What the maker wrote last; empty when the feed has no text. */
  latest: string;
  /** Parts the maker marks as affected; empty when the feed names none. */
  parts: string[];
  url: string;
  /** Null when the feed gives only the time of the last update. */
  startedAt: string | null;
  updatedAt: string;
  /** Null while the maker has not closed it. */
  resolvedAt: string | null;
  /** The maker calls it an outage, not a slowdown or partial fault. */
  outage: boolean;
}

const MAX_TITLE = 160;
const MAX_LATEST = 280;

const ENTITIES: Readonly<Record<string, string>> = {
  amp: "&",
  lt: "<",
  gt: ">",
  quot: '"',
  apos: "'",
};

function decode(text: string): string {
  return text.replaceAll(
    /&(?:#x([0-9a-f]+)|#(\d+)|(amp|lt|gt|quot|apos));/gi,
    (
      match: string,
      hex: string | undefined,
      dec: string | undefined,
      name: string | undefined,
    ) => {
      if (name) {
        return ENTITIES[name.toLowerCase()] ?? match;
      }
      const code = hex ? Number.parseInt(hex, 16) : Number(dec);
      return code > 0 && code <= 0x10_ff_ff ? String.fromCodePoint(code) : "";
    },
  );
}

function tag(block: string, name: string): string {
  const body = new RegExp(`<${name}(?:\\s[^>]*)?>([\\s\\S]*?)</${name}>`).exec(
    block,
  )?.[1];
  const cdata = /^\s*<!\[CDATA\[([\s\S]*?)\]\]>\s*$/.exec(body ?? "")?.[1];
  return (cdata ?? decode(body ?? "")).trim();
}

function blocks(xml: string, name: string): string[] {
  return xml.match(new RegExp(`<${name}>[\\s\\S]*?</${name}>`, "g")) ?? [];
}

function plain(html: string): string {
  return decode(html.replaceAll(/<[^>]*>/g, " "))
    .replaceAll(/\s+/g, " ")
    .trim();
}

function title(text: string, max = MAX_TITLE): string {
  const clean = plain(text);
  return clean.length > max ? `${clean.slice(0, max - 1).trimEnd()}…` : clean;
}

function latest(text: string | undefined): string {
  return title(text ?? "", MAX_LATEST);
}

function iso(text: string): string | null {
  const at = Date.parse(text);
  return Number.isNaN(at) ? null : new Date(at).toISOString();
}

function httpsUrl(text: string): string | null {
  const url = URL.parse(text);
  if (url?.protocol !== "https:") {
    return null;
  }
  url.pathname = url.pathname.replaceAll(/\/{2,}/g, "/");
  return url.href;
}

function newestFirst(incidents: readonly AiIncident[]): AiIncident[] {
  return incidents.toSorted((a, b) =>
    (b.startedAt ?? b.updatedAt).localeCompare(a.startedAt ?? a.updatedAt),
  );
}

const incidentIoSchema = z.object({
  incidents: z.array(
    z.object({
      id: z.string(),
      name: z.string(),
      created_at: z.string(),
      updated_at: z.string(),
      resolved_at: z.string().nullish(),
    }),
  ),
});

/** The feed names the affected parts, the JSON the start and end. */
export function parseIncidentIo(
  feed: Extract<AiFeed, { kind: "incident-io" }>,
  xml: string,
  json: string,
): AiIncident[] | null {
  const parsed = incidentIoSchema.safeParse(parseJson(json));
  if (!parsed.success || !xml.includes("<channel>")) {
    return null;
  }
  const items = blocks(xml, "item").map((item) => {
    const description = tag(item, "description");
    return {
      url: httpsUrl(tag(item, "link")),
      latest: latest(/<\/b>([\s\S]*?)(?:<b>Affected|$)/.exec(description)?.[1]),
      parts: [
        ...description.matchAll(/<li>([^<]*?)\s*\(([^()]*)\)\s*<\/li>/g),
      ].map(([, name = "", state = ""]) => ({ name: decode(name), state })),
    };
  });
  const incidents: AiIncident[] = [];
  for (const incident of parsed.data.incidents) {
    const item = items.find(({ url }) => url?.endsWith(`/${incident.id}`));
    const startedAt = iso(incident.created_at);
    const updatedAt = iso(incident.updated_at);
    if (!item?.url || !startedAt || !updatedAt) {
      continue;
    }
    const relevant =
      feed.parts === null ||
      feed.title?.test(incident.name) === true ||
      item.parts.some(({ name }) => feed.parts?.includes(name));
    if (relevant) {
      incidents.push({
        title: title(incident.name),
        latest: item.latest,
        parts: item.parts
          .filter(({ state }) => !/^operational$/i.test(state))
          .map(({ name }) => name),
        url: item.url,
        startedAt,
        updatedAt,
        resolvedAt: incident.resolved_at ? iso(incident.resolved_at) : null,
        outage: item.parts.some(
          ({ name, state }) =>
            feed.coreParts.includes(name) &&
            /^(full|major) outage$/i.test(state),
        ),
      });
    }
  }
  return newestFirst(incidents);
}

const MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

/** "Dec 27, 11:21 UTC" has no year: the latest one not after the last update. */
function statuspageTime(text: string, updatedAt: string): string | null {
  const match = /([A-Z][a-z]{2})\s+(\d{1,2})\s*,\s*(\d{2}):(\d{2})/.exec(text);
  const month = MONTHS.indexOf(match?.[1] ?? "");
  if (!match || month < 0) {
    return null;
  }
  const last = Date.parse(updatedAt);
  const at = (year: number): number =>
    Date.UTC(year, month, Number(match[2]), Number(match[3]), Number(match[4]));
  const year = new Date(last).getUTCFullYear();
  return new Date(
    at(year) > last + 86_400_000 ? at(year - 1) : at(year),
  ).toISOString();
}

export function parseStatuspageAtom(xml: string): AiIncident[] | null {
  if (!xml.includes("<feed")) {
    return null;
  }
  const incidents: AiIncident[] = [];
  for (const entry of blocks(xml, "entry")) {
    const updatedAt = iso(tag(entry, "updated"));
    const url = httpsUrl(
      decode(/<link[^>]*href="([^"]*)"/.exec(entry)?.[1] ?? ""),
    );
    // Newest update first; the last paragraph is the first report.
    const updates = tag(entry, "content")
      .split(/<\/p>/)
      .map(plain)
      .filter((text) => text !== "");
    const [newest] = updates;
    if (!updatedAt || !url || !newest || /^THIS IS A SCHEDULED/i.test(newest)) {
      continue;
    }
    const [, step = "", words] =
      /UTC\s+([A-Za-z ]+?)\s+-\s([\s\S]*)/.exec(newest) ?? [];
    if (/^(scheduled|in progress|verifying|completed)$/i.test(step)) {
      continue;
    }
    incidents.push({
      title: title(tag(entry, "title")),
      latest: latest(words),
      url,
      startedAt: statuspageTime(updates.at(-1) ?? "", updatedAt),
      updatedAt,
      resolvedAt: updates.some((text) =>
        /UTC\s+Resolved\s+-\s/.test(text.slice(0, 60)),
      )
        ? updatedAt
        : null,
      parts: [],
      outage: false,
    });
  }
  return newestFirst(incidents);
}

const googleSchema = z.array(
  z.object({
    begin: z.string(),
    end: z.string().nullish(),
    modified: z.string(),
    external_desc: z.string(),
    status_impact: z.string(),
    affected_products: z.array(z.object({ id: z.string() })).default([]),
    uri: z.string(),
  }),
);

/** "**Summary:**\nMitigating errors with Gemini.\n**Description:** ..." */
function googleTitle(description: string): string {
  const lines = description
    .split("\n")
    .map((line) => line.replaceAll(/\*\*[^*]*\*\*\s*:?|[*#]/g, "").trim());
  return title(lines.find((line) => line !== "") ?? "");
}

export function parseGoogle(
  feed: Extract<AiFeed, { kind: "google" }>,
  json: string,
): AiIncident[] | null {
  const parsed = googleSchema.safeParse(parseJson(json));
  if (!parsed.success) {
    return null;
  }
  const incidents: AiIncident[] = [];
  for (const incident of parsed.data) {
    const startedAt = iso(incident.begin);
    const updatedAt = iso(incident.modified);
    const url = httpsUrl(URL.parse(incident.uri, feed.feedUrl)?.href ?? "");
    if (
      startedAt &&
      updatedAt &&
      url &&
      incident.affected_products.some(({ id }) => id === feed.productId)
    ) {
      incidents.push({
        title: googleTitle(incident.external_desc),
        latest: latest(
          /\*\*Description:?\*\*:?([\s\S]*?)(?:\*\*|$)/.exec(
            incident.external_desc,
          )?.[1],
        ),
        url,
        startedAt,
        updatedAt,
        resolvedAt: incident.end ? iso(incident.end) : null,
        parts: [],
        outage: incident.status_impact === "SERVICE_OUTAGE",
      });
    }
  }
  return newestFirst(incidents);
}

/** One item per affected part, all with the same guid: one incident here. */
export function parseXai(
  feed: Extract<AiFeed, { kind: "xai" }>,
  xml: string,
): AiIncident[] | null {
  if (!xml.includes("<channel>")) {
    return null;
  }
  const byGuid = new Map<string, AiIncident>();
  for (const item of blocks(xml, "item")) {
    const [, part = "", name = ""] =
      /^\[([^\]]*)\]\s*([^]*)$/.exec(tag(item, "title")) ?? [];
    const startedAt = iso(tag(item, "pubDate"));
    const url = httpsUrl(tag(item, "link"));
    const guid = tag(item, "guid");
    const shortPart = part.slice(feed.partPrefix.length);
    if (!part.startsWith(feed.partPrefix) || !startedAt || !url) {
      continue;
    }
    const categories = blocks(item, "category").map((block) =>
      tag(block, "category"),
    );
    const resolved = iso(
      /Resolved:\s*([^<]+)/.exec(tag(item, "description"))?.[1] ?? "",
    );
    const outage = categories.includes("outage");
    const known = byGuid.get(guid);
    if (known) {
      known.outage ||= outage;
      known.parts.push(shortPart);
      continue;
    }
    byGuid.set(guid, {
      title: title(name),
      latest: latest(
        /Updates:[\s\S]*?<\/h3>\s*<p>([\s\S]*?)<\/p>/.exec(
          tag(item, "description"),
        )?.[1],
      ),
      url,
      startedAt,
      updatedAt: resolved ?? startedAt,
      resolvedAt: categories.includes("resolved")
        ? (resolved ?? startedAt)
        : null,
      parts: [shortPart],
      outage,
    });
  }
  return newestFirst([...byGuid.values()]);
}

/** DeepSeek's page: titles in Chinese with the English words in brackets. */
export function parseFlashduty(xml: string): AiIncident[] | null {
  if (!xml.includes("<channel>")) {
    return null;
  }
  const incidents: AiIncident[] = [];
  for (const item of blocks(xml, "item")) {
    const updatedAt = iso(tag(item, "pubDate"));
    const url = httpsUrl(tag(item, "link"));
    const name = tag(item, "title");
    if (updatedAt && url) {
      incidents.push({
        // Chinese first, then the same in English on its own line.
        latest: latest(
          (tag(item, "description").split("</p>")[1] ?? "")
            .split("\n")
            .filter((line) => !/[\u4E00-\u9FFF]|<strong>/.test(line))
            .join(" "),
        ),
        title: title(/（([^）]*)）/.exec(name)?.[1] ?? name),
        url,
        startedAt: null,
        updatedAt,
        resolvedAt: /Status:\s*(Resolved|Completed)/i.test(
          plain(tag(item, "description")),
        )
          ? updatedAt
          : null,
        parts: [],
        outage: false,
      });
    }
  }
  return newestFirst(incidents);
}

function parseJson(text: string): z.input<ReturnType<typeof z.json>> {
  try {
    return z.json().parse(JSON.parse(text));
  } catch {
    return null;
  }
}
