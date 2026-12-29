import { describe, expect, test } from "bun:test";

import { ContentLevel } from "../../../skills/enum";
import {
  alternativeModels,
  maxBridgeModels,
  pickSameModelRoute,
} from "./vision-fallback";

const qwenOpenRouter = {
  id: "qwen-3.8-flash",
  apiProvider: "openrouter",
  providerModel: "qwen/qwen3.8-flash",
};
const qwenOther = {
  id: "qwen-3.8-flash",
  apiProvider: "unbottled",
  providerModel: "qwen-3.8-flash",
};
const mimo = {
  id: "mimo-v2.6-flash",
  apiProvider: "nano-gpt",
  providerModel: "xiaomi/mimo-v2.6-flash",
};

describe("pickSameModelRoute", () => {
  test("a refused model with no other host gets no second model (prod 7aY2RLu4oXcmCSZ9)", () => {
    expect(
      pickSameModelRoute({
        modelId: qwenOpenRouter.id,
        routes: [qwenOpenRouter, mimo],
        tried: [qwenOpenRouter],
      }),
    ).toBeNull();
  });

  test("another host of the same model is the only second attempt", () => {
    expect(
      pickSameModelRoute({
        modelId: qwenOpenRouter.id,
        routes: [mimo, qwenOpenRouter, qwenOther],
        tried: [qwenOpenRouter],
      }),
    ).toBe(qwenOther);
  });

  test("returns null when every route of the model was tried", () => {
    expect(
      pickSameModelRoute({
        modelId: qwenOpenRouter.id,
        routes: [qwenOpenRouter, qwenOther],
        tried: [qwenOpenRouter, qwenOther],
      }),
    ).toBeNull();
  });
});

describe("alternativeModels", () => {
  test("lists other models once, least filtered first, without the failed one", () => {
    const pool = [
      { id: "gemini", content: ContentLevel.MAINSTREAM },
      { id: "qwen", content: ContentLevel.OPEN },
      { id: "glm-unc", content: ContentLevel.UNCENSORED },
      { id: "glm-unc", content: ContentLevel.UNCENSORED },
      { id: "mimo", content: ContentLevel.OPEN },
    ];
    expect(alternativeModels(pool, "qwen").map((m) => m.id)).toEqual([
      "glm-unc",
      "mimo",
      "gemini",
    ]);
  });
});

describe("maxBridgeModels", () => {
  test("content-refusal chains may try more hosts than provider outages", () => {
    expect(maxBridgeModels(["provider-error"])).toBe(2);
    expect(maxBridgeModels(["provider-error", "content-refusal"])).toBe(3);
    expect(maxBridgeModels(["content-refusal"])).toBe(4);
  });
});
