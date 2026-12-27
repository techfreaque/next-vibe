import { beforeAll, expect, it } from "bun:test";
import { UserRole } from "next-vibe/identity/roles/enum";

import {
  type AgentEnvAvailability,
  getEnvAvailability,
} from "../../../env-availability";
import {
  getImageGenModelById,
  ImageGenModelId,
} from "../../../image-generation/models";
import {
  musicGenModelOptions,
  musicModelTakesReference,
} from "../../../music-generation/models";
import {
  videoGenModelOptions,
  videoGenModelRequiresImage,
} from "../../../video-generation/models";
import { mediaModelsNote } from "./media-models-note";

let availability: AgentEnvAvailability;
beforeAll(async () => {
  availability = await getEnvAvailability();
});
const user = {
  isPublic: false as const,
  id: crypto.randomUUID(),
  leadId: crypto.randomUUID(),
  roles: [UserRole.CUSTOMER],
};
const note = (
  models: Partial<Parameters<typeof mediaModelsNote>[0]>,
): string =>
  mediaModelsNote({
    image: undefined,
    video: undefined,
    music: undefined,
    picked: {},
    someoneToAsk: true,
    mayCall: () => true,
    user,
    availability,
    ...models,
  });

it("tells a text-only image model from one that edits a picture", () => {
  const chroma = note({ image: getImageGenModelById(ImageGenModelId.CHROMA) });
  expect(chroma).toContain("Do not send inputMediaUrl with it");
  expect(chroma).toContain("at most 1500 characters");
  const edit = note({ image: getImageGenModelById(ImageGenModelId.QWEN_EDIT) });
  expect(edit).toContain("changes one existing picture sent as inputMediaUrl");
  expect(edit).not.toContain("Do not send");
});

it("says for every video and music model whether it takes a file", () => {
  for (const video of videoGenModelOptions) {
    const text = note({ video });
    expect(text.includes("cannot start from text alone")).toBe(
      videoGenModelRequiresImage(video.id),
    );
    expect(text.includes("Do not send frameReferences")).toBe(
      !videoGenModelRequiresImage(video.id) && !video.inputs.includes("image"),
    );
  }
  for (const music of musicGenModelOptions) {
    expect(note({ music }).includes("Do not send inputMediaUrl")).toBe(
      !musicModelTakesReference(music),
    );
  }
});

it("leaves a picked model only through the approval card", () => {
  const image = getImageGenModelById(ImageGenModelId.CHROMA);
  const picked = { image: ImageGenModelId.CHROMA };
  expect(note({ image })).toContain("once they agree");
  expect(note({ image, picked })).toContain("the call waits until they approve");
  expect(note({ image, picked, someoneToAsk: false })).toContain(
    "use no other model",
  );
});

it("names no model whose tool the chat cannot call", () => {
  const image = getImageGenModelById(ImageGenModelId.CHROMA);
  expect(note({ image, mayCall: () => false })).toBe("");
  expect(note({})).toBe("");
});
