import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { createEnumOptions } from "next-vibe/unified-ui/_shared/enum";
import { z } from "zod";

import type { MessageMetadata } from "../../../db";
import { scopedTranslation } from "./i18n";

export const {
  enum: AttachmentRemovalReason,
  options: AttachmentRemovalReasonOptions,
  Value: AttachmentRemovalReasonValue,
} = createEnumOptions(scopedTranslation, {
  ILLEGAL: "attachmentModeration.illegal",
  SEXUAL_MINORS: "attachmentModeration.sexualMinors",
  COPYRIGHT: "attachmentModeration.copyright",
  PRIVACY: "attachmentModeration.privacy",
  OTHER: "attachmentModeration.other",
});

export const AttachmentRemovalReasonDB = [
  AttachmentRemovalReason.ILLEGAL,
  AttachmentRemovalReason.SEXUAL_MINORS,
  AttachmentRemovalReason.COPYRIGHT,
  AttachmentRemovalReason.PRIVACY,
  AttachmentRemovalReason.OTHER,
] as const;

export const removedAttachmentSchema = z.object({
  id: z.string(),
  kind: z.enum(["image", "attachment"]),
  removedAt: z.iso.datetime(),
  removedBy: z.enum(["admin", "moderator"]),
  reason: z.enum(AttachmentRemovalReasonDB),
  note: z.string().optional(),
});

export type RemovedAttachment = z.infer<typeof removedAttachmentSchema>;

export function attachmentRemovalLabel(
  attachment: RemovedAttachment,
  locale: CountryLanguage,
): { label: string; reason: string } {
  const { t } = scopedTranslation.scopedT(locale);
  const label =
    attachment.kind === "image"
      ? t("attachmentModeration.imageRemoved")
      : t("attachmentModeration.attachmentRemoved");
  return { label, reason: t(attachment.reason) };
}

export function withAttachmentRemovalText(
  content: string | null,
  metadata: MessageMetadata | null,
  locale: CountryLanguage,
): string | null {
  if (!metadata?.removedAttachments?.length) {
    return content;
  }
  return [
    content,
    ...metadata.removedAttachments.map((attachment) => {
      const { label, reason } = attachmentRemovalLabel(attachment, locale);
      return `[${label.toLocaleLowerCase()}: ${reason}]`;
    }),
  ]
    .filter(Boolean)
    .join("\n\n");
}

export const GENERATED_IMAGE_ATTACHMENT_ID = "generated-image";

export function messageAttachments(metadata: MessageMetadata | null): {
  id: string;
  url: string;
  kind: RemovedAttachment["kind"];
  filename: string | null;
}[] {
  const attachments = (metadata?.attachments ?? []).map((attachment) => ({
    id: attachment.id,
    url: attachment.url,
    kind: attachment.mimeType.startsWith("image/")
      ? ("image" as const)
      : ("attachment" as const),
    filename: attachment.filename,
  }));
  const generated = metadata?.generatedMedia;
  return generated?.type === "image" && generated.url
    ? [
        ...attachments,
        {
          id: GENERATED_IMAGE_ATTACHMENT_ID,
          url: generated.url,
          kind: "image",
          filename: null,
        },
      ]
    : attachments;
}

export function applyAttachmentRemovals(
  metadata: MessageMetadata | null,
  removed: RemovedAttachment[],
): MessageMetadata {
  const ids = new Set(removed.map((attachment) => attachment.id));
  const result = { ...metadata };
  if (result.attachments) {
    result.attachments = result.attachments.filter(
      (attachment) => !ids.has(attachment.id),
    );
  }
  if (result.compactedAttachments) {
    result.compactedAttachments = result.compactedAttachments.filter(
      (attachment) => !ids.has(attachment.id),
    );
  }
  if (
    result.generatedMedia?.type === "image" &&
    ids.has(GENERATED_IMAGE_ATTACHMENT_ID)
  ) {
    delete result.generatedMedia;
  }
  if (result.variants) {
    result.variants = result.variants.filter(
      (variant) => !variant.attachmentId || !ids.has(variant.attachmentId),
    );
  }
  result.removedAttachments = [
    ...(result.removedAttachments ?? []).filter(
      (attachment) => !ids.has(attachment.id),
    ),
    ...removed,
  ];
  return result;
}
