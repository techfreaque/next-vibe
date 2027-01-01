import type { JwtPayloadType } from "next-vibe/identity/auth/types";

import type { AgentEnvAvailability } from "../../../availability/env-availability";
import { getModelPrice } from "../../../models/models";
import {
  ContentLevelDB,
  IntelligenceLevelDB,
  ModelSelectionType,
} from "../../../skills/enum";
import {
  type ChatModelOption,
  filterChatModels,
  getChatModelForUser,
  getChatModelInputsForUser,
} from "../../models";

type MediaInput = "image" | "audio" | "video";

export function getAttachmentMedia(
  attachments: readonly { type: string }[],
): MediaInput[] {
  return (["image", "audio", "video"] satisfies MediaInput[]).filter((media) =>
    attachments.some(({ type }) => type.toLowerCase().startsWith(`${media}/`)),
  );
}

export function recommendMediaModel(params: {
  model: ChatModelOption;
  media: readonly MediaInput[];
  imageOutput: boolean;
  user: JwtPayloadType;
  availability: AgentEnvAvailability;
}): ChatModelOption | null {
  const { model, media, imageOutput, user, availability } = params;
  const contentRank = ContentLevelDB.indexOf(model.content);
  const intelligenceRank = IntelligenceLevelDB.indexOf(model.intelligence);
  const price = getModelPrice(model);

  const contentDistance = (candidate: ChatModelOption): number =>
    Math.abs(ContentLevelDB.indexOf(candidate.content) - contentRank);
  const intelligenceDistance = (candidate: ChatModelOption): number =>
    Math.abs(
      IntelligenceLevelDB.indexOf(candidate.intelligence) - intelligenceRank,
    );
  const priceDistance = (candidate: ChatModelOption): number =>
    Math.abs(getModelPrice(candidate) - price);

  return (
    filterChatModels(
      { selectionType: ModelSelectionType.FILTERS },
      user,
      availability,
    )
      .map(({ id }) => getChatModelForUser(id, user, availability))
      .filter(
        (candidate) =>
          candidate.id !== model.id &&
          (imageOutput
            ? candidate.outputs.includes("image")
            : candidate.outputs.includes("text")) &&
          media.every((input) =>
            getChatModelInputsForUser(candidate, user, availability).includes(
              input,
            ),
          ),
      )
      .toSorted(
        (a, b) =>
          contentDistance(a) - contentDistance(b) ||
          intelligenceDistance(a) - intelligenceDistance(b) ||
          priceDistance(a) - priceDistance(b),
      )[0] ?? null
  );
}
