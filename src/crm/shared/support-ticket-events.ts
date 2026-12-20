import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { RecordChatterEvent } from "next-vibe/unified-ui/templates/record/chatter";

import { scopedTranslation } from "@/contact/tickets/i18n";

import type { SupportTicketActivity } from "./support-ticket-activity.schema";

export function supportTicketEvents(
  tickets: readonly SupportTicketActivity[],
  locale: CountryLanguage,
): RecordChatterEvent[] {
  const { t } = scopedTranslation.scopedT(locale);
  return tickets.map(({ ticketRef, status, lastActivityAt }) => ({
    id: ticketRef,
    date: new Date(lastActivityAt),
    label: `${t("detail.title")} ${ticketRef}`,
    detail: t(status),
  }));
}
