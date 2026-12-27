import type { LanguageModelV4CallOptions } from "@ai-sdk/provider";
import { describe, expect, it } from "bun:test";

import { ApiProvider } from "../../../models/models";
import { chatModelOptionsPool } from "../../models";
import {
  announcedImageLimit,
  limitPromptPictures,
  picturesToLeaveOut,
} from "./media-limits";

const NAME = "[Image: amber-ant-0123456789abcdef01234567.png] Pass this on.";

type Prompt = LanguageModelV4CallOptions["prompt"];

function toolPicture(id: number, label: string): Prompt[number] {
  return {
    role: "tool",
    content: [
      {
        type: "tool-result",
        toolCallId: `call-${id}`,
        toolName: "screenshot",
        output: {
          type: "content",
          value: [
            { type: "text", text: label },
            {
              type: "file",
              mediaType: "image/png",
              data: { type: "data", data: "iVBORw0KGgo=" },
            },
          ],
        },
      },
    ],
  };
}

const tools: LanguageModelV4CallOptions["tools"] = [
  { type: "function", name: "execute-tool", inputSchema: {} },
];

describe("picturesToLeaveOut", () => {
  it("leaves nothing out within the limits", () => {
    expect(picturesToLeaveOut([[1, 1], [1]], { count: 3, chars: 3 })).toBe(0);
    expect(picturesToLeaveOut([[9e9]], {})).toBe(0);
  });

  it("changes old messages only once per half limit, so the cached prompt holds", () => {
    const cuts = Array.from({ length: 21 }, (...[, pictures]) =>
      picturesToLeaveOut(
        Array.from({ length: pictures }, () => [1]),
        { count: 10 },
      ),
    );
    expect(cuts).toEqual([
      ...Array.from({ length: 11 }, () => 0),
      ...Array.from({ length: 5 }, () => 6),
      6,
      ...Array.from({ length: 4 }, () => 12),
    ]);
    cuts.forEach((cut, pictures) => {
      expect(pictures - cut).toBeLessThanOrEqual(10);
    });
  });

  it("keeps the newest message whole while it fits, and its last pictures when not", () => {
    expect(picturesToLeaveOut([[1, 1, 1], Array(10).fill(1)], { count: 10 })).toBe(3);
    expect(picturesToLeaveOut([Array(22).fill(1)], { count: 10 })).toBe(12);
  });

  it("keeps the sum of sizes within the body limit", () => {
    expect(picturesToLeaveOut([[6], [6], [6]], { chars: 16 })).toBe(2);
    expect(picturesToLeaveOut([[20]], { chars: 16 })).toBe(1);
  });
});

describe("limitPromptPictures", () => {
  it("counts uploads and tool results together and names what is missing", () => {
    const options: LanguageModelV4CallOptions = {
      tools,
      prompt: [
        toolPicture(1, NAME),
        toolPicture(2, "Taken just now."),
        toolPicture(3, NAME),
      ],
    };
    const limited = JSON.stringify(
      limitPromptPictures(options, { images: 2 }).prompt,
    );
    expect(limited.match(/iVBORw0KGgo=/g)?.length).toBe(1);
    expect(limited.match(/call agent-view-image with the name above/g)?.length).toBe(1);
    expect(limited.match(/You cannot see this one/g)?.length).toBe(1);
    expect(limitPromptPictures(options, { images: 3 })).toBe(options);
    expect(
      JSON.stringify(
        limitPromptPictures({ prompt: options.prompt }, { images: 2 }).prompt,
      ),
    ).not.toContain("agent-view-image");
  });
});

it("reads the limit from every wording seen in a refusal", () => {
  expect(
    announcedImageLimit("At most 10 image(s) may be provided in one request."),
  ).toBe(10);
  expect(
    announcedImageLimit(
      "This request includes 15 image inputs. A maximum of 8 image inputs is allowed per request.",
    ),
  ).toBe(8);
  expect(announcedImageLimit("image_input_limit_exceeded")).toBeNull();
});

it("every Venice route that sees pictures has a limit in the catalog", () => {
  // Venice's list has no number for Gemini Helium and no Gemma 4 Uncensored
  // (read 2026-12-27). They learn it from a refusal.
  expect(
    chatModelOptionsPool
      .filter(
        ({ apiProvider, inputs, mediaLimits }) =>
          apiProvider === ApiProvider.VENICE_AI &&
          inputs.includes("image") &&
          mediaLimits?.images === undefined,
      )
      .map(({ providerModel }) => providerModel),
  ).toEqual(["gemma-4-uncensored", "gemini-helium"]);
});
