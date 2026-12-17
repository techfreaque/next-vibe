import { createEnumOptions } from "next-vibe/unified-ui/_shared/enum";

import { scopedTranslation } from "./i18n";

export const {
  enum: PublicBanReason,
  options: PublicBanReasonOptions,
  Value: PublicBanReasonValue,
} = createEnumOptions(scopedTranslation, {
  CSAM: "enums.reason.csam",
  ILLEGAL_CONTENT: "enums.reason.illegalContent",
  HARASSMENT: "enums.reason.harassment",
  SPAM: "enums.reason.spam",
  OTHER: "enums.reason.other",
});

export const PublicBanReasonDB = [
  PublicBanReason.CSAM,
  PublicBanReason.ILLEGAL_CONTENT,
  PublicBanReason.HARASSMENT,
  PublicBanReason.SPAM,
  PublicBanReason.OTHER,
] as const;

export const { enum: PublicBanActor, Value: PublicBanActorValue } =
  createEnumOptions(scopedTranslation, {
    ADMIN: "enums.actor.admin",
    AI_MODERATOR: "enums.actor.aiModerator",
  });

export const PublicBanActorDB = [
  PublicBanActor.ADMIN,
  PublicBanActor.AI_MODERATOR,
] as const;
