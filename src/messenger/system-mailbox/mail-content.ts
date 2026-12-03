import "server-only";

import type { ComposeInput } from "./compose";

const optOutLine =
  /unsubscri|opt[- ]?out|abmeld|abbestell|d[ée]sabonn|d[ée]sinscri|wypis|darse de baja|darte de baja|disiscri|cancelar (la )?suscrip/i;
const unbottledLink =
  /https?:\/\/(?:[a-z0-9-]+\.)*unbottled\.ai(?![a-z0-9_@:%-]|\.[a-z0-9-])(?:[/?#][^\s<>"'`]*|\b)/gi;
const messageId = /^<[^<>\s@]+@[^<>\s@]+>$/;

export interface MailContentInput {
  body: string;
  tagLinks: boolean;
  utmCampaign?: string | undefined;
  utmContent?: string | undefined;
}

export function isDoNotContact(address: string, rules: string): boolean {
  const recipient = address.trim().toLowerCase();
  const domain = recipient.split("@").at(-1) ?? "";
  return rules.split("\n").some((line) => {
    const entry = (line.split("\t", 1)[0] ?? "").trim().toLowerCase();
    return (
      entry !== "" &&
      !entry.startsWith("#") &&
      (entry === recipient ||
        (!entry.includes("@") &&
          (entry === domain || domain.endsWith(`.${entry}`))))
    );
  });
}

function slug(value: string): string {
  const normalized = value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9._-]+/g, "-")
    .replace(/^[-.]+|[-.]+$/g, "")
    .slice(0, 100);
  if (!/^(?=.*[0-9])[a-z0-9_-]{24,}$/.test(normalized)) {
    return normalized;
  }
  return normalized.replace(/-([^-]+)$/, ".$1");
}

function tagUrl(raw: string, tags: Record<string, string>): string {
  let core = raw.replace(/[.,;:!?)\]}>'’”»]+$/u, "");
  let balance = [...core].reduce(
    (count, char) => count + (char === "(" ? 1 : char === ")" ? -1 : 0),
    0,
  );
  while (balance > 0 && raw[core.length] === ")") {
    core += ")";
    balance--;
  }

  const target = URL.parse(core);
  if (!target || /unsubscri|opt-?out/i.test(target.pathname)) {
    return raw;
  }
  const keys = new Set(
    [...target.searchParams.keys()].map((key) => key.toLowerCase()),
  );
  if (keys.has("utm_source")) {
    return raw;
  }
  for (const [key, value] of Object.entries(tags)) {
    if (!keys.has(key)) {
      target.searchParams.append(key, value);
    }
  }
  return target.href + raw.slice(core.length);
}

function tagMessage(
  input: MailContentInput,
  to: string,
  kind: "outreach" | "reply",
  now: Date,
): string {
  const campaign =
    slug(input.utmCampaign ?? "") ||
    `${kind}-${now.toISOString().slice(0, 10)}`;
  const content =
    slug(input.utmContent ?? "") || slug(to.split("@").at(-1) ?? "");
  if (!content) {
    return input.body;
  }
  const tags = {
    utm_source: "outreach",
    utm_medium: "email",
    utm_campaign: campaign,
    utm_content: content,
  };
  const paragraphs = input.body.split(/(\n[ \t]*\n)/);
  const signature = paragraphs.findLastIndex(
    (part, index) => index % 2 === 0 && /^\s*Thea\b/.test(part),
  );
  const beforeSignature = paragraphs.findLastIndex(
    (part, index) => index % 2 === 0 && index < signature && part.trim() !== "",
  );
  return paragraphs
    .map((part, index) =>
      index === beforeSignature
        ? part
        : part
            .split("\n")
            .map((line) =>
              optOutLine.test(line)
                ? line
                : line.replace(unbottledLink, (link) => tagUrl(link, tags)),
            )
            .join("\n"),
    )
    .join("");
}

function element(tag: string): (children: string) => string {
  return (children): string => `<${tag}>${children}</${tag}>`;
}

function renderHtml(text: string): string {
  const html = Bun.markdown.render(
    text,
    {
      text: Bun.escapeHTML,
      heading: (children, { level }) => element(`h${level}`)(children),
      paragraph: element("p"),
      blockquote: element("blockquote"),
      code: (children) => `<pre><code>${children}</code></pre>`,
      list: (children, { ordered, start }) =>
        ordered
          ? `<ol start="${start}">${children}</ol>`
          : element("ul")(children),
      listItem: element("li"),
      hr: () => "<hr>\n",
      table: element("table"),
      thead: element("thead"),
      tbody: element("tbody"),
      tr: element("tr"),
      th: element("th"),
      td: element("td"),
      strong: element("strong"),
      emphasis: element("em"),
      codespan: element("code"),
      strikethrough: element("del"),
      link: (children, { href }) => {
        const url = URL.parse(href);
        if (!url || !["http:", "https:", "mailto:"].includes(url.protocol)) {
          return children;
        }
        const label =
          children === Bun.escapeHTML(href) &&
          url.searchParams.has("utm_source")
            ? Bun.escapeHTML(
                url.hostname.replace(/^www\./, "") +
                  url.pathname.replace(/\/$/, ""),
              )
            : children;
        return `<a href="${Bun.escapeHTML(href)}">${label}</a>`;
      },
      image: (children) => children,
    },
    { noHtmlBlocks: true, noHtmlSpans: true, autolinks: true },
  );
  return `<!doctype html><html><head><meta charset="utf-8"><style>
    body{margin:0;background:#f4f5f7;color:#1f2328;font:15px/1.55 Arial,sans-serif}
    main{max-width:720px;margin:auto;padding:24px 16px}
    article{background:#fff;border:1px solid #e3e5e8;border-radius:10px;padding:24px 28px}
    h1{font-size:22px} h2{font-size:17px;border-bottom:1px solid #e3e5e8;padding-bottom:4px}
    h3{font-size:15px} p,ul,ol{margin:8px 0} ul,ol{padding-left:22px}
    table{border-collapse:collapse;width:100%;margin:10px 0}
    th,td{border:1px solid #e3e5e8;padding:6px 10px;text-align:left;vertical-align:top}
    th,code{background:#f6f8fa} a{color:#0b66d6}
    footer{margin-top:14px;text-align:center;color:#6b7280;font-size:12px}
  </style></head><body><main><article>${html}</article><footer>Thea (unbottled.ai)</footer></main></body></html>`;
}

export function renderMailContent(
  input: MailContentInput,
  to: string,
  kind: "outreach" | "reply",
  now: Date,
): Pick<ComposeInput, "text" | "html"> {
  const body = input.body.replace(/\r\n/g, "\n");
  const text = input.tagLinks
    ? tagMessage({ ...input, body }, to, kind, now)
    : body;
  return { text, html: renderHtml(text) };
}

export function buildReplyHeaders(
  parentId: string,
  parentReferences: string[],
): ComposeInput["reply"] {
  if (!messageId.test(parentId)) {
    return undefined;
  }
  return {
    messageId: parentId,
    references: [
      ...new Set(
        parentReferences.filter((id) => id !== parentId && messageId.test(id)),
      ),
      parentId,
    ],
  };
}
