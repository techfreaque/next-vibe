import type { CountryLanguage } from "next-vibe/core/i18n/core/config";

import { CampaignEmailLayout } from "@/messenger/providers/email/smtp-client/components/campaign_email_layout.email";
import { HumanText } from "@/messenger/providers/email/smtp-client/components/human_text.email";
import type { TrackingContext } from "@/messenger/providers/email/smtp-client/components/tracking_context.email";

import type { EmailTemplateResult } from "../types";

export function renderWrittenNewsletter({
  subject,
  body,
  to,
  locale,
  tracking,
  unsubscribeUrl,
}: {
  subject: string;
  body: string;
  to: string;
  locale: CountryLanguage;
  tracking: TrackingContext;
  unsubscribeUrl: string;
}): EmailTemplateResult {
  const jsx = (
    <CampaignEmailLayout
      previewText={body.slice(0, 130)}
      locale={locale}
      tracking={tracking}
      unsubscribeUrl={unsubscribeUrl}
    >
      <HumanText>
        <span style={{ whiteSpace: "pre-wrap", overflowWrap: "anywhere" }}>
          {body}
        </span>
      </HumanText>
    </CampaignEmailLayout>
  );
  return { subject, to, jsx };
}
