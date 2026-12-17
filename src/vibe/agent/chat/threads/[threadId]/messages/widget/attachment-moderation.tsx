"use client";

import type { DefaultFolderId } from "next-vibe/core/execution-context";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import { Div } from "next-vibe/ui/components/div";
import { Image } from "next-vibe/ui/components/icons/Image";
import { Span } from "next-vibe/ui/components/span";
import { useWidgetNavigation } from "next-vibe/unified-ui/_shared/use-widget-context";
import type { JSX } from "react";

import type { ChatMessage } from "../../../../db";
import {
  attachmentRemovalLabel,
  messageAttachments,
} from "../attachment-moderation";
import { scopedTranslation } from "../i18n";
import { MessageActionButton } from "./message-action-button";
import { useCanModeratePublicMessage } from "./message-delete-permission";

export function RemovedAttachments({
  metadata,
  locale,
}: {
  metadata: ChatMessage["metadata"];
  locale: CountryLanguage;
}): JSX.Element | null {
  if (!metadata?.removedAttachments?.length) {
    return null;
  }

  return (
    <Div className="mt-2 flex flex-col gap-2">
      {metadata.removedAttachments.map((attachment) => {
        const { label, reason } = attachmentRemovalLabel(attachment, locale);
        return (
          <Div
            key={attachment.id}
            className="flex items-start gap-2 rounded-md border border-border bg-muted/40 px-3 py-2 text-muted-foreground"
          >
            <Image className="mt-0.5 size-4 shrink-0" />
            <Div className="flex min-w-0 flex-col gap-0.5">
              <Span className="text-sm font-medium">{label}</Span>
              <Span className="text-xs">{reason}</Span>
            </Div>
          </Div>
        );
      })}
    </Div>
  );
}

export function RemoveAttachmentAction({
  message,
  locale,
  rootFolderId,
  user,
}: {
  message: Pick<ChatMessage, "id" | "threadId" | "metadata">;
  locale: CountryLanguage;
  rootFolderId?: DefaultFolderId;
  user: JwtPayloadType;
}): JSX.Element | null {
  const { push: navigate } = useWidgetNavigation();
  const canModerate = useCanModeratePublicMessage(rootFolderId, user);
  const { t } = scopedTranslation.scopedT(locale);

  if (!canModerate) {
    return null;
  }
  const attachments = messageAttachments(message.metadata);
  const image = attachments.find((attachment) => attachment.kind === "image");
  if (attachments.length === 0) {
    return null;
  }

  return (
    <MessageActionButton
      icon={Image}
      title={t(
        image
          ? "attachmentModeration.removeImage"
          : "attachmentModeration.title",
      )}
      onClick={() => {
        void (async (): Promise<void> => {
          const { default: definitions } =
            await import("../[messageId]/remove-attachment/definition");
          navigate(definitions.POST, {
            urlPathParams: {
              threadId: message.threadId,
              messageId: message.id,
            },
            data: { attachmentId: image?.id ?? attachments[0]?.id },
            renderInModal: true,
            popNavigationOnSuccess: 1,
          });
        })();
      }}
    />
  );
}
