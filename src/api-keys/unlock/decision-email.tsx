import { Button } from "@react-email/button";
import { Text } from "@react-email/text";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { ReactElement } from "react";

import { MailGreeting } from "@/messenger/greeting/mail-greeting.email";
import { EmailTemplate } from "@/messenger/providers/email/smtp-client/components/template.email";
import type { TrackingContext } from "@/messenger/providers/email/smtp-client/components/tracking_context.email";

const buttonStyle = {
  backgroundColor: "#2563eb",
  color: "#ffffff",
  borderRadius: "8px",
  padding: "12px 20px",
  fontSize: "15px",
  fontWeight: "700",
} as const;

export interface DecisionMailButton {
  href: string;
  label: string;
}

/** ID check and appeal decision mail, on the shared mail template. */
export function ApiDecisionEmail({
  locale,
  tracking,
  recipientEmail,
  subject,
  name,
  lines,
  buttons,
  notes,
}: {
  locale: CountryLanguage;
  tracking: TrackingContext;
  recipientEmail: string;
  subject: string;
  name: string;
  /** The decision and what the reader can do next. */
  lines: string[];
  buttons: DecisionMailButton[];
  /** How the check was done and what happened to the documents. */
  notes: string[];
}): ReactElement {
  return (
    <EmailTemplate
      locale={locale}
      title={subject}
      previewText={lines[0] ?? subject}
      recipientEmail={recipientEmail}
      tracking={tracking}
    >
      <Text>
        <MailGreeting locale={locale} tone="hello" name={name} />
      </Text>
      {lines.map((line) => (
        <Text key={line}>{line}</Text>
      ))}
      {buttons.map((button) => (
        <Text key={button.href}>
          <Button href={button.href} style={buttonStyle}>
            {button.label}
          </Button>
        </Text>
      ))}
      {notes.map((note) => (
        <Text key={note} style={{ fontSize: "13px", color: "#6b7280" }}>
          {note}
        </Text>
      ))}
    </EmailTemplate>
  );
}
