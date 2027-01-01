import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { CSSProperties, JSX } from "react";

import { MailGreeting } from "@/messenger/greeting/mail-greeting.email";
import { withoutBareSalutation } from "@/messenger/greeting/salutation";
import { CampaignEmailLayout } from "@/messenger/providers/email/smtp-client/components/campaign_email_layout.email";
import { HumanCTAButton } from "@/messenger/providers/email/smtp-client/components/human_cta_button.email";
import { HumanText } from "@/messenger/providers/email/smtp-client/components/human_text.email";
import { TrackedLink } from "@/messenger/providers/email/smtp-client/components/tracked_link.email";
import type { TrackingContext } from "@/messenger/providers/email/smtp-client/components/tracking_context.email";
import {
  type MailBlock,
  type MailInline,
  type MailVersion,
  readMailBlocks,
} from "@/newsletter/write/mail-text";

import type { EmailTemplateResult } from "../types";

const WRAP: CSSProperties = { overflowWrap: "anywhere" };
const LINK: CSSProperties = { color: "#2563eb", textDecoration: "underline" };
const QUOTE: CSSProperties = {
  borderLeft: "3px solid #d1d5db",
  margin: "0 0 16px 0",
  padding: "2px 0 2px 16px",
  fontSize: "16px",
  lineHeight: "1.6",
  color: "#4b5563",
  ...WRAP,
};

function Inline({
  part,
  tracking,
}: {
  part: MailInline;
  tracking: TrackingContext;
}): JSX.Element {
  const text = part.bold ? <strong>{part.text}</strong> : <>{part.text}</>;
  return part.href ? (
    <TrackedLink href={part.href} style={LINK} tracking={tracking}>
      {text}
    </TrackedLink>
  ) : (
    text
  );
}

function Block({
  block,
  tracking,
}: {
  block: MailBlock;
  tracking: TrackingContext;
}): JSX.Element {
  if (block.kind === "button") {
    return (
      <HumanCTAButton href={block.href} text={block.text} tracking={tracking} />
    );
  }
  const lines = block.lines.map((parts, line) => (
    <span key={line}>
      {line > 0 && <br />}
      {parts.map((part, index) => (
        <Inline key={index} part={part} tracking={tracking} />
      ))}
    </span>
  ));
  return block.kind === "quote" ? (
    <blockquote style={QUOTE}>{lines}</blockquote>
  ) : (
    <HumanText>
      <span style={WRAP}>{lines}</span>
    </HumanText>
  );
}

/** The one template of written newsletters, for tests and for readers. */
export function renderWrittenNewsletter({
  version,
  to,
  locale,
  tracking,
  unsubscribeUrl,
}: {
  version: Pick<MailVersion, "subject" | "preview" | "text">;
  to: string;
  locale: CountryLanguage;
  tracking: TrackingContext;
  unsubscribeUrl: string;
}): EmailTemplateResult {
  const jsx = (
    <CampaignEmailLayout
      previewText={version.preview}
      locale={locale}
      tracking={tracking}
      unsubscribeUrl={unsubscribeUrl}
    >
      <HumanText>
        <MailGreeting locale={locale} tone="hi" />
      </HumanText>
      {readMailBlocks(withoutBareSalutation(version.text)).map(
        (block, index) => (
          <Block key={index} block={block} tracking={tracking} />
        ),
      )}
    </CampaignEmailLayout>
  );
  return { subject: version.subject, to, jsx };
}
