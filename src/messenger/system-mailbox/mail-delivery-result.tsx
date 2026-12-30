"use client";

import { DetailField, DetailGrid } from "next-vibe/ui/components/detail-grid";
import { SectionGroup } from "next-vibe/ui/components/section-group";
import type React from "react";

import type { SystemMailboxT } from "./i18n";
import type { SystemMailSendResponseOutput } from "./send/definition";

export function MailDeliveryResult({
  result,
  t,
}: {
  result: SystemMailSendResponseOutput & { ticketRef?: string | null };
  t: SystemMailboxT;
}): React.JSX.Element {
  return (
    <SectionGroup
      title={t(result.waiting ? "send.widget.waiting" : "send.widget.sent")}
    >
      <DetailGrid columns={2}>
        <DetailField label={t("send.response.from")} value={result.from} />
        <DetailField label={t("send.response.to")} value={result.toAddress} />
        <DetailField
          label={t("send.response.messageId")}
          value={result.messageId}
          mono
        />
        {!result.waiting && (
          <DetailField
            label={t("send.response.storedInSent")}
            value={
              result.storedInSent
                ? t("send.widget.filed")
                : t("send.widget.notFiled")
            }
          />
        )}
        <DetailField
          label={t("send.response.sentLastHour")}
          value={`${result.sentLastHour} / ${result.rateLimitPerHour}`}
        />
        {result.ticketRef && (
          <DetailField
            label={t("ops.ticketRef.label")}
            value={result.ticketRef}
          />
        )}
      </DetailGrid>
    </SectionGroup>
  );
}
