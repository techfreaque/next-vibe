import { describe, expect, test } from "bun:test";
import type { ModelMessage } from "ai";

import { withSdkImageFileParts } from "./sdk-image-parts";

const big = "QUJD".repeat(40_000);

function userPart(part: object): ModelMessage {
  return { role: "user", content: [part] } as ModelMessage;
}

describe("withSdkImageFileParts", () => {
  test("tags a large bare base64 file as bytes and keeps its media type", () => {
    const [message] = withSdkImageFileParts([
      userPart({ type: "file", data: big, mediaType: "video/mp4" }),
    ]);
    expect(message).toEqual(
      userPart({ type: "file", data: { type: "data", data: big }, mediaType: "video/mp4" }),
    );
  });

  test("strips the header of a large image data URL and uses its media type for a generic one", () => {
    const [message] = withSdkImageFileParts([
      userPart({ type: "image", image: `data:image/png;base64,${big}` }),
    ]);
    expect(message).toMatchObject({
      content: [
        { type: "file", data: { type: "data", data: big }, mediaType: "image/png" },
      ],
    });
  });

  test("leaves URLs, short inline data and objects alone", () => {
    const url = new URL("https://example.com/a.png");
    const input = [
      userPart({ type: "file", data: "AAAA", mediaType: "image/png" }),
      userPart({ type: "file", data: url, mediaType: "image/png" }),
      userPart({ type: "file", data: `https://example.com/${"a".repeat(70_000)}`, mediaType: "image/png" }),
    ];
    expect(withSdkImageFileParts(input)).toEqual(input);
  });
});
