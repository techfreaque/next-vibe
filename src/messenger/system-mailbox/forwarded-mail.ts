import "server-only";

import type { ParsedMail } from "mailparser";

import { mailBodyText } from "./html-text";

export const mailParserOptions = {
  skipTextToHtml: true,
  keepCidLinks: true,
  skipImageLinks: true,
  ignoreEmbedded: true,
};

export function mailSender(mail: ParsedMail): string | null {
  const values = mail.from?.value;
  return values?.length === 1
    ? values[0]?.address?.trim().toLowerCase() || null
    : null;
}

export function mailReferences(mail: ParsedMail): string[] {
  return [mail.references ?? [], mail.inReplyTo ?? []].flat();
}

const inlineForward = /^-{2,}[ \t]*Forwarded Message[ \t]*-{2,}[ \t]*$/imu;

export function hasForwardedOriginal(mail: ParsedMail): boolean {
  return (
    mail.attachments.some(
      ({ contentType }) => contentType === "message/rfc822",
    ) || inlineForward.test(mailBodyText(mail))
  );
}

/** Parse one forwarded original. An ambiguous set of attached originals has no reply target. */
export async function forwardedOriginal(
  mail: ParsedMail,
): Promise<ParsedMail | null> {
  const attached = mail.attachments.filter(
    ({ contentType }) => contentType === "message/rfc822",
  );
  if (attached.length > 1) {
    return null;
  }
  const { simpleParser } = await import("mailparser");
  let raw = attached[0]?.content;
  if (!raw) {
    const text = mailBodyText(mail).replaceAll("\r\n", "\n");
    const start = inlineForward.exec(text);
    if (!start) {
      return null;
    }
    const block = text.slice(start.index + start[0].length).trimStart();
    const separator = block.indexOf("\n\n");
    if (separator < 0) {
      return null;
    }
    // Thunderbird may add a blank line after the separator and render headers as HTML.
    const headers = block
      .slice(0, separator)
      .replace(
        /^(From|Date|Subject|Message-ID|To|Cc|In-Reply-To|References):[ \t]*\n[ \t]*(?=\S)/gimu,
        "$1: ",
      );
    if (
      !/^From:/imu.test(headers) ||
      !/^Date:/imu.test(headers) ||
      !/^Subject:/imu.test(headers)
    ) {
      return null;
    }
    raw = Buffer.from(
      `${headers}\nContent-Type: text/plain; charset=utf-8\n\n${block.slice(separator + 2)}`,
    );
  }
  const original = await simpleParser(raw, mailParserOptions);
  return mailSender(original) && original.date ? original : null;
}
