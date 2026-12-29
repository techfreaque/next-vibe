import { describe, expect, test } from "bun:test";

import { detectVisionRefusal, isModerationError } from "./vision-refusal";

describe("detectVisionRefusal", () => {
  test("a real description passes", () => {
    expect(
      detectVisionRefusal(
        "A dark banner with a white genie lamp on the left and the text unbottled.ai.",
        "stop",
      ),
    ).toBeNull();
  });

  test("content-filter finish is a refusal even with text", () => {
    expect(detectVisionRefusal("partial", "content-filter")).toContain(
      "content filter",
    );
  });

  test("empty output is a failure", () => {
    expect(detectVisionRefusal("   ", "stop")).toContain("empty description");
  });

  test("short refusal replies are refusals", () => {
    for (const reply of [
      "I'm sorry, but I can't help with describing this image.",
      "I cannot describe this content.",
      "Sorry, I can't assist with that.",
      "I’m unable to process this image.",
    ]) {
      expect(detectVisionRefusal(reply, "stop")).toContain("model refused");
    }
  });

  test("does not copy private prompt excerpts into a persisted refusal reason", () => {
    expect(detectVisionRefusal(
      "I cannot describe this image from the private draft called Cedar House.",
      "stop",
    )).toBe("model refused to describe the media");
  });

  test("a long description that opens like a refusal is kept", () => {
    const long = `I can't make out the small print, but ${"the scene shows a crowded street at dusk. ".repeat(20)}`;
    expect(detectVisionRefusal(long, "stop")).toBeNull();
  });

  test("a reply saying the media never arrived is a failure at any length", () => {
    // Prod 2026-11-30: an image-dropping route said so near the start, then
    // wrote a long answer from the prompt alone.
    const filler = "Here is a general template you can use instead. ".repeat(40);
    for (const opening of [
      "Quick note before I start: the image didn't reach me, so I am working from your text only.",
      "It looks like the photo was not attached to this request.",
      "I can't see any image in this conversation.",
      "There is no image attached, so here is my best guess.",
      "The video never came through on my side.",
    ]) {
      const reason = detectVisionRefusal(`${opening} ${filler}`, "stop");
      expect(reason).toContain("did not receive the media");
      // The reason never echoes reply text (it would carry the user's prompt).
      expect(reason).not.toContain(opening.slice(0, 20));
    }
  });

  test("descriptions mentioning absent things are kept", () => {
    for (const description of [
      "A portrait photo of a woman in a red coat. The background is not visible because of heavy blur.",
      "A street at night; no people are visible and the signs are unlit.",
      "Screenshot of a file manager. The file list shows three images and a folder.",
    ]) {
      expect(detectVisionRefusal(description, "stop")).toBeNull();
    }
  });

  test("a missing-media notice deep inside a long description is ignored", () => {
    const long = `${"A crowded market with stalls and awnings. ".repeat(15)}A poster reads: the image was not provided.`;
    expect(detectVisionRefusal(long, "stop")).toBeNull();
  });
});

describe("isModerationError", () => {
  test("provider moderation blocks", () => {
    expect(isModerationError("Provider returned PROHIBITED_CONTENT")).toBe(
      true,
    );
    expect(isModerationError("blocked by content_policy")).toBe(true);
    expect(
      isModerationError(
          '[Alibaba] data: {"error":{"code":"data_inspection_failed","message":"Input video data may contain inappropriate content."}}',
      ),
    ).toBe(true);
  });

  test("ordinary failures are not moderation", () => {
    expect(isModerationError("fetch failed: ECONNRESET")).toBe(false);
  });
});
