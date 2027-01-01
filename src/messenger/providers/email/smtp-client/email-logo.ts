import { EMAIL_LOGO } from "@/generated/site/email-logo";

export const EMAIL_LOGO_CONTENT_TYPE = "image/png";

/** The image address of the logo in a mail, undefined on a site without one. */
export const EMAIL_LOGO_SRC = EMAIL_LOGO ? `cid:${EMAIL_LOGO.cid}` : undefined;

/**
 * Browser-only preview: swaps the cid logo for a data: URI so the admin preview
 * iframe can show it. Never use on mail that is sent or stored as a sent copy.
 */
export function withPreviewEmailLogo(html: string): string {
  return EMAIL_LOGO
    ? html.replaceAll(
        `cid:${EMAIL_LOGO.cid}`,
        `data:${EMAIL_LOGO_CONTENT_TYPE};base64,${EMAIL_LOGO.base64}`,
      )
    : html;
}
