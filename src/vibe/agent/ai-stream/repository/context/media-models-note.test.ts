import { describe, expect, it } from "bun:test";
import {
  getImageGenModelById,
  ImageGenModelId,
} from "../../../media/image-generation/models";
import {
  musicGenModelOptions,
  musicModelTakesReference,
} from "../../../media/music-generation/models";
import {
  getVideoGenModelById,
  VideoGenModelId,
  type VideoGenModelOption,
  videoGenModelOptions,
  videoGenModelRequiresImage,
} from "../../../media/video-generation/models";
import { getModelPrice } from "../../../models/models";
import { videoChoices } from "./media-choices";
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
  expect(chroma).toContain("at most 7500 characters (about 1000 words)");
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

it("names price and balance, and says when the balance is too low", () => {
  const video = getVideoGenModelById(VideoGenModelId.WAN_3_0_UNCENSORED);
  if (!video) {
    throw new Error("the default video model is not sold");
  }
  const low = note({ video, balance: 20.76 });
  expect(low).toContain("more than the user has");
  expect(low).toContain("The user had 20.7 credits when this answer started");
  expect(low).toContain("do not call it");
  const enough = note({ video, balance: getModelPrice(video) + 1 });
  expect(enough).not.toContain("more than the user has");
  // An owner's runs are never refused for credits: price only.
  const metered = note({ video });
  expect(metered).toMatch(/seconds cost [\d.]+ credits/);
  expect(metered).not.toContain("The user had");
});

it("has a proposal made first, unless nobody is there to answer", () => {
  const image = getImageGenModelById(ImageGenModelId.CHROMA);
  expect(note({ image })).toContain("do not call its tool");
  expect(note({ image })).not.toContain("needs no question");
  const alone = note({ image, someoneToAsk: false });
  expect(alone).toContain("propose nothing");
  expect(alone).not.toContain("do not call its tool");
});

describe("the other choices beside the set video model", () => {
  const model = (id: VideoGenModelId): VideoGenModelOption =>
    getVideoGenModelById(id) ?? expect.unreachable(`${id} is not sold`);

  it("offers something cheaper than the default, from the catalog", () => {
    const set = model(VideoGenModelId.WAN_3_0_UNCENSORED);
    const offered = videoChoices(set, videoGenModelOptions);
    const cheaper = offered.find(({ wishes }) => wishes.includes("cheaper"));
    expect(cheaper).toBeDefined();
    const text = note({ video: set, choices: { video: offered } });
    expect(text).toContain(`model "${String(cheaper?.model.id)}"`);
  });

  // Prod 2027-01-02 6AiN7dB: the only cheaper offer was a model that refused.
  it("offers an uncensored wish a cheaper model that does not refuse it", () => {
    const set = getVideoGenModelById(VideoGenModelId.WAN_3_0_UNCENSORED);
    if (!set) {
      throw new Error("default video model missing");
    }
    const offered = videoChoices(set, videoGenModelOptions);
    const withPicture = offered.find(({ wishes }) =>
      wishes.includes("cheaperWithPicture"),
    );
    expect(withPicture?.model.content).toBe(set.content);
    expect(
      note({ video: set, choices: { video: offered } }),
    ).toContain(
      `(cheaper, only with a picture to animate): model "${String(withPicture?.model.id)}"`,
    );
  });

  it("offers a model without a picture when the set one needs one", () => {
    const set = model(VideoGenModelId.WAN_2_2_ENHANCED_UNCENSORED);
    const fromText = videoChoices(set, videoGenModelOptions).find(
      ({ wishes }) => wishes.includes("fromText"),
    );
    expect(fromText?.model.content).toBe(set.content);
    expect(videoGenModelRequiresImage(fromText?.model.id ?? set.id)).toBe(false);
  });
});
