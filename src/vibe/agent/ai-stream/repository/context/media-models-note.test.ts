import { beforeAll, expect, it } from "bun:test";
import {
  getImageGenModelById,
  ImageGenModelId,
} from "../../../media/image-generation/models";
import {
  musicGenModelOptions,
  musicModelTakesReference,
} from "../../../media/music-generation/models";
import {
  videoGenModelOptions,
  videoGenModelRequiresImage,
} from "../../../media/video-generation/models";
import { mediaModelsNote } from "./media-models-note";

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

it("asks the person to choose an editor before any tool call", () => {
  const image = getImageGenModelById(ImageGenModelId.CHROMA);
  const picked = { image: ImageGenModelId.CHROMA };
  for (const text of [note({ image }), note({ image, picked })]) {
    expect(text).toContain("Show compatible image models and their prices");
    expect(text).toContain("Ask the person to pick one before calling");
  }
  expect(note({ image, picked, someoneToAsk: false })).toContain(
    "explain that this model cannot use an existing picture",
  );
});

it("names no model whose tool the chat cannot call", () => {
  const image = getImageGenModelById(ImageGenModelId.CHROMA);
  expect(note({ image, mayCall: () => false })).toBe("");
  expect(note({})).toBe("");
});
