"use client";

import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { LoadingBlock } from "next-vibe/ui/components/loading-block";
import { Span } from "next-vibe/ui/components/span";
import { downloadBinaryFile } from "next-vibe/ui/lib/download";
import {
  useWidgetLocale,
  useWidgetLogger,
  useWidgetTranslation,
  useWidgetUser,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { apiClient } from "next-vibe/unified-ui/hooks/store";
import { useApiQuery } from "next-vibe/unified-ui/hooks/use-api-query";
import { type JSX, useState } from "react";

import definition, { type InboxListResponseOutput } from "./definition";

type Message = InboxListResponseOutput["messages"][number];

export function MailAttachments({
  message,
}: {
  message: Message;
}): JSX.Element {
  const t = useWidgetTranslation<typeof definition.GET>();
  const user = useWidgetUser();
  const logger = useWidgetLogger();
  const locale = useWidgetLocale();
  const [open, setOpen] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string>();
  const attachments = useApiQuery({
    endpoint: definition.GET,
    requestData: {
      accountId: message.accountId,
      attachmentOf: message.messageId,
    },
    options: { enabled: open },
    logger,
    user,
  });
  const download = async (attachmentPart: string): Promise<void> => {
    setPending(true);
    setError(undefined);
    try {
      const result = await apiClient.fetch(
        definition.GET,
        logger,
        user,
        {
          accountId: message.accountId,
          attachmentOf: message.messageId,
          attachmentPart,
        },
        undefined,
        locale,
      );
      if (!result.success) {
        setError(result.message);
        return;
      }
      const file = result.data.attachments?.[0];
      if (file?.base64 !== undefined) {
        downloadBinaryFile(
          file.filename || file.partId,
          Uint8Array.from(atob(file.base64), (byte) => byte.charCodeAt(0)),
          file.mimeType,
        );
      }
    } finally {
      setPending(false);
    }
  };
  return (
    <Div className="flex flex-col items-start gap-1">
      <Button
        type="button"
        size="sm"
        variant="outline"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
      >
        {t("widget.attachments")}
      </Button>
      {open && attachments.isLoading && <LoadingBlock />}
      {open &&
        attachments.data?.attachments?.map((file) => (
          <Button
            key={file.partId}
            type="button"
            size="sm"
            variant="ghost"
            disabled={pending}
            className="h-auto whitespace-normal text-start"
            onClick={() => void download(file.partId)}
          >
            {`${t("widget.download")} · ${file.filename || file.partId}`}
          </Button>
        ))}
      {open && (attachments.error || error) && (
        <Span role="alert" className="text-sm text-destructive">
          {error ?? attachments.error?.message}
        </Span>
      )}
    </Div>
  );
}
