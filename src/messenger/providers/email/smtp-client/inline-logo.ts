import "server-only";

import { Buffer } from "node:buffer";

import type { SendMailOptions } from "nodemailer";

import { EMAIL_LOGO } from "@/generated/site/email-logo";

import { EMAIL_LOGO_CONTENT_TYPE, EMAIL_LOGO_SRC } from "./email-logo";

interface InlineLogo {
  filename: string;
  content: Buffer;
  cid: string;
  contentType: string;
}

/** The logo bytes are bundled in the code, so reading can never fail. */
export function prepareEmailLogo(html: string | undefined): {
  html: string | undefined;
  logo?: InlineLogo;
} {
  if (!EMAIL_LOGO || !html?.includes(`src="${EMAIL_LOGO_SRC}"`)) {
    return { html };
  }
  return {
    html,
    logo: {
      filename: EMAIL_LOGO.filename,
      content: Buffer.from(EMAIL_LOGO.base64, "base64"),
      cid: EMAIL_LOGO.cid,
      contentType: EMAIL_LOGO_CONTENT_TYPE,
    },
  };
}

export function prepareSmtpEmailLogo(html: string | undefined): {
  html: string | undefined;
  attachments?: SendMailOptions["attachments"];
} {
  const { logo } = prepareEmailLogo(html);
  return logo
    ? { html, attachments: [{ ...logo, contentDisposition: "inline" }] }
    : { html };
}
