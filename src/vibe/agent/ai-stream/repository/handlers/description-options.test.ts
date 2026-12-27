import { expect, test } from "bun:test";

import { ApiProvider } from "../../../models/models";
import { ChatModelId, chatModelOptionsPool } from "../../models";
import { describeMediaOptions } from "./description-options";

const vision = chatModelOptionsPool.find(
  (option) =>
    option.id === ChatModelId.DEEPSEEK_V4_1_FLASH_1214_UNCENSORED &&
    option.apiProvider === ApiProvider.OPENUNCENSORED,
);

test("an image description runs with capped reasoning", () => {
  expect(vision).toBeDefined();
  if (!vision) {
    return;
  }
  const capped = {
    providerOptions: { openaiCompatible: { reasoningEffort: "low" } },
  };
  expect(describeMediaOptions(vision, "image/jpeg")).toEqual(capped);
  // An image part carries no media type of its own.
  expect(describeMediaOptions(vision, "image/*")).toEqual(capped);
  expect(describeMediaOptions(vision, "video/mp4")).toEqual({});
  expect(describeMediaOptions(vision, undefined)).toEqual({});
});
