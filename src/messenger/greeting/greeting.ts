/**
 * The opening line of every mail to a person. A template writes
 * `<MailGreeting>` and a text part `mailGreeting()`. The line is marked in the
 * HTML, so the send layer can put in the name it knows for the recipient.
 */

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";

import { scopedTranslation } from "./i18n";
import { firstName, fullName, recordName } from "./person-name";

/**
 * hey: campaigns. hi: the product. hello: account and support.
 * formal: business documents. Their name comes from the business's own record,
 * so no platform account is looked up.
 */
export const GREETING_TONES = ["hey", "hi", "hello", "formal"] as const;
export type GreetingTone = (typeof GREETING_TONES)[number];

export function mailGreeting(
  locale: CountryLanguage,
  tone: GreetingTone,
  name?: string | null,
): string {
  const { t } = scopedTranslation.scopedT(locale);
  // A business typed its customer's name itself: "Müller & Söhne GmbH" stays.
  const full = tone === "formal" ? recordName(name) : fullName(name);
  const first = tone === "formal" ? full : firstName(name);
  // A text picks {{name}} (first name) or {{fullName}}, so a site that says
  // "Guten Tag" can keep the whole name.
  return full && first
    ? t(`${tone}Named`, { name: first, fullName: full })
    : t(tone);
}

export const GREETING_MARK = "data-mail-greeting";
export const GREETING_NAMED_MARK = "data-mail-named";

const MARKED = new RegExp(
  `(<span ${GREETING_MARK}="([\\w-]+):(${GREETING_TONES.join("|")})"( ${GREETING_NAMED_MARK}="1")?>)([^<]*)</span>`,
  "g",
);

const ENTITIES = [
  ["&", "&amp;"],
  ["<", "&lt;"],
  [">", "&gt;"],
  ['"', "&quot;"],
  ["'", "&#x27;"],
] as const;

function escapeHtml(value: string): string {
  return ENTITIES.reduce(
    (text, [plain, entity]) => text.replaceAll(plain, entity),
    value,
  );
}

function unescapeHtml(value: string): string {
  return ENTITIES.reduceRight(
    (text, [plain, entity]) => text.replaceAll(entity, plain),
    value,
  );
}

export function hasMailGreeting(html: string): boolean {
  return html.includes(GREETING_MARK);
}

export interface RecipientNames {
  /** Of the recipient's account: it wins over what a template passed. */
  account: string | null;
  /** From a subscription or lead: only where the template knew none. */
  other: string | null;
}

/** Put the recipient's name into a rendered mail and its text part. */
export function fillMailGreeting<TMail extends { html: string; text?: string }>(
  mail: TMail,
  names: RecipientNames,
): TMail {
  let { text } = mail;
  const html = mail.html.replace(
    MARKED,
    (
      whole,
      open: string,
      locale: CountryLanguage,
      tone: GreetingTone,
      named: string | undefined,
      shown: string,
    ) => {
      const name = names.account ?? (named ? null : names.other);
      if (!name) {
        return whole;
      }
      const before = unescapeHtml(shown);
      const after = mailGreeting(locale, tone, name);
      text = text
        ?.split("\n")
        .map((line) => (line === before ? after : line))
        .join("\n");
      return `${open}${escapeHtml(after)}</span>`;
    },
  );
  return { ...mail, html, text };
}
