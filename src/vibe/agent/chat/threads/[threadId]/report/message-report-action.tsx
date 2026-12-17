"use client";

import { DefaultFolderId } from "next-vibe/core/execution-context";
import { Button } from "next-vibe/ui/components/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "next-vibe/ui/components/dropdown-menu";
import { AlertTriangle } from "next-vibe/ui/components/icons/AlertTriangle";
import { MoreHorizontal } from "next-vibe/ui/components/icons/MoreHorizontal";
import { Span } from "next-vibe/ui/components/span";
import {
  useWidgetLocale,
  useWidgetNavigation,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import type { JSX } from "react";
import { z } from "zod";

import { scopedTranslation } from "./i18n";

const messageIdSchema = z.uuid();

export function MessageReportAction({
  threadId,
  messageId,
  rootFolderId,
}: {
  threadId: string;
  messageId: string;
  rootFolderId?: DefaultFolderId | null;
}): JSX.Element | null {
  const { t } = scopedTranslation.scopedT(useWidgetLocale());
  const { push } = useWidgetNavigation();

  if (
    (rootFolderId !== DefaultFolderId.PUBLIC &&
      rootFolderId !== DefaultFolderId.SHARED) ||
    !messageIdSchema.safeParse(messageId).success
  ) {
    return null;
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="size-8"
          aria-label={t("message.actions")}
        >
          <MoreHorizontal className="size-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem
          onSelect={() => {
            void import("./definition").then(({ default: report }) => {
              push(report.POST, {
                urlPathParams: { threadId },
                data: { messageId },
                renderInModal: true,
              });
              return undefined;
            });
          }}
        >
          <AlertTriangle className="size-4" />
          <Span>{t("message.report")}</Span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
