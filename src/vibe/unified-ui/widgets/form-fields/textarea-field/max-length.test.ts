import { describe, expect, it } from "vitest";
import { z } from "zod";

import imageGenDefinition from "next-vibe/agent/media/image-generation/definition";
import { IMAGE_PROMPT_MAX_CHARS } from "next-vibe/agent/media/image-generation/prompt-limits";
import musicGenDefinition from "next-vibe/agent/media/music-generation/definition";
import { MUSIC_PROMPT_MAX_CHARS } from "next-vibe/agent/media/music-generation/prompt-limits";
import videoGenDefinition from "next-vibe/agent/media/video-generation/definition";
import { VIDEO_PROMPT_MAX_CHARS } from "next-vibe/agent/media/video-generation/prompt-limits";
import { extractStringSchemaMaxLength } from "./max-length";

describe("extractStringSchemaMaxLength", () => {
  it("extracts max length from plain and wrapped string schemas", () => {
    expect(extractStringSchemaMaxLength(z.string().min(1).max(2000))).toBe(
      2000,
    );
    expect(extractStringSchemaMaxLength(z.string().max(1000).optional())).toBe(
      1000,
    );
    expect(
      extractStringSchemaMaxLength(z.string().max(500).nullable().default("")),
    ).toBe(500);
    expect(
      extractStringSchemaMaxLength(z.string().max(250).optional().nullable()),
    ).toBe(250);
  });

  it("returns undefined when no max length constraint is set", () => {
    expect(extractStringSchemaMaxLength(z.string())).toBeUndefined();
    expect(extractStringSchemaMaxLength(z.string().min(1))).toBeUndefined();
    expect(extractStringSchemaMaxLength(z.string().optional())).toBeUndefined();
  });

  it("reads the prompt caps (longest model limit) from image, video, and music generation definitions", () => {
    expect(
      extractStringSchemaMaxLength(
        imageGenDefinition.POST.fields.children.prompt.schema,
      ),
    ).toBe(IMAGE_PROMPT_MAX_CHARS);
    expect(
      extractStringSchemaMaxLength(
        videoGenDefinition.POST.fields.children.prompt.schema,
      ),
    ).toBe(VIDEO_PROMPT_MAX_CHARS);
    expect(
      extractStringSchemaMaxLength(
        videoGenDefinition.POST.fields.children.negativePrompt.schema,
      ),
    ).toBe(1000);
    expect(
      extractStringSchemaMaxLength(
        musicGenDefinition.POST.fields.children.prompt.schema,
      ),
    ).toBe(MUSIC_PROMPT_MAX_CHARS);
  });
});
