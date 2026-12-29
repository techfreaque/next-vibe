import { expect, test } from "bun:test";

import { ApiProvider } from "../../../models/models";
import { ChatModelId, chatModelOptionsPool } from "../../models";
import { describeMediaOptions } from "./description-options";

const vision = chatModelOptionsPool.find(
  (option) =>
    option.id === ChatModelId.DEEPSEEK_V4_1_FLASH_1214_UNCENSORED &&
    option.apiProvider === ApiProvider.OPENUNCENSORED,
);

test("the DeepSeek image bridge describes directly without a reasoning pass", () => {
  expect(vision).toBeDefined();
  if (!vision) {
    return;
  }
  const direct = {
    providerOptions: { openaiCompatible: { reasoningEffort: "none" } },
  };
  expect(describeMediaOptions(vision, "image/jpeg")).toEqual(direct);
  // An image part carries no media type of its own.
  expect(describeMediaOptions(vision, "image/*")).toEqual(direct);
  expect(describeMediaOptions(vision, "video/mp4")).toEqual({});
  expect(describeMediaOptions(vision, undefined)).toEqual({});
});

test("the NanoGPT DeepSeek image route keeps low effort", () => {
  const nano = chatModelOptionsPool.find(
    (option) =>
      option.id === ChatModelId.DEEPSEEK_V4_1_FLASH_1214_UNCENSORED &&
      option.apiProvider === ApiProvider.NANO_GPT,
  );
  expect(nano).toBeDefined();
  if (!nano) {
    return;
  }
  expect(describeMediaOptions(nano, "image/png")).toEqual({
    providerOptions: { openaiCompatible: { reasoningEffort: "low" } },
  });
});
