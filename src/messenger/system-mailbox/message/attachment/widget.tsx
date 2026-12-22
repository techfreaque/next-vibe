"use client";

import { DetailField, DetailGrid } from "next-vibe/ui/components/detail-grid";
import { P } from "next-vibe/ui/components/typography";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import {
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import type { JSX } from "react";

import type definition from "./definition";

export function MailAttachmentWidget(): JSX.Element {
  const data = useWidgetValue<typeof definition.GET>();
  const t = useWidgetTranslation<typeof definition.GET>();
  return (
    <WidgetShell>
      {data?.attachment.path ? (
        <DetailGrid columns={1}>
          <DetailField
            label={data.filename || t("message.widget.unnamedAttachment")}
            value={data.attachment.path}
            mono
          />
        </DetailGrid>
      ) : (
        <P>{t("message.attachmentExport.description")}</P>
      )}
    </WidgetShell>
  );
}

MailAttachmentWidget.cliWidget = true as const;
