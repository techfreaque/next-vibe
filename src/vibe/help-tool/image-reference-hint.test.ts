import { describe, expect, it } from "bun:test";
import {
  rootlessToolExecutionContext,
  type ToolExecutionContext,
} from "next-vibe/core/execution-context";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import { UserRole } from "next-vibe/identity/roles/enum";
import { createEndpointLogger } from "next-vibe/logger/server";

import { DEFAULT_IMAGE_GEN_MODEL_SELECTION } from "../agent/media/image-generation/constants";
import { ImageGenModelId } from "../agent/media/image-generation/models";
import { getImagePromptLimit } from "../agent/media/image-generation/prompt-limits";
import { DEFAULT_MUSIC_GEN_MODEL_SELECTION } from "../agent/media/music-generation/constants";
import { formatPromptChars } from "../agent/models/limits/prompt-limits";
import { ModelSelectionType } from "../agent/skills/enum";
import { DEFAULT_VIDEO_GEN_MODEL_SELECTION } from "../agent/media/video-generation/constants";
import { VideoGenModelId } from "../agent/media/video-generation/models";
import { Platform } from "../platforms/platforms";
import { HelpRepository } from "./repository";

const user: JwtPrivatePayloadType = {
  isPublic: false,
  id: crypto.randomUUID(),
  leadId: crypto.randomUUID(),
  roles: [UserRole.CUSTOMER],
};

function contextWithImageModel(
  manualModelId: ImageGenModelId,
): ToolExecutionContext {
  return {
    ...rootlessToolExecutionContext(),
    resolvedMediaSelections: {
      imageGenModelSelection: {
        selectionType: ModelSelectionType.MANUAL,
        manualModelId,
      },
      musicGenModelSelection: DEFAULT_MUSIC_GEN_MODEL_SELECTION,
      videoGenModelSelection: DEFAULT_VIDEO_GEN_MODEL_SELECTION,
    },
  };
}

function contextWithVideoModel(
  manualModelId: VideoGenModelId,
): ToolExecutionContext {
  return {
    ...rootlessToolExecutionContext(),
    resolvedMediaSelections: {
      imageGenModelSelection: DEFAULT_IMAGE_GEN_MODEL_SELECTION,
      musicGenModelSelection: DEFAULT_MUSIC_GEN_MODEL_SELECTION,
      videoGenModelSelection: {
        selectionType: ModelSelectionType.MANUAL,
        manualModelId,
      },
    },
  };
}

describe("HelpRepository generate_image reference-model hint (prod doF60WGK)", () => {
  it("warns in toolName detail mode when the selected image model is text-only", async () => {
    const result = await HelpRepository.getTools(
      { toolName: "generate_image", page: undefined, pageSize: undefined },
      user,
      defaultLocale,
      Platform.AI,
      createEndpointLogger(false, defaultLocale),
      contextWithImageModel(ImageGenModelId.CHROMA),
    );
    expect(result.success).toBe(true);
    if (!result.success) {
      return;
    }
    expect(result.data.hint).toContain("chroma does not accept a reference image");
    expect(result.data.hint).toContain("flux-2-pro");
    expect(result.data.hint).toContain(
      `Default image model (${ImageGenModelId.CHROMA}) accepts prompts up to ${formatPromptChars(getImagePromptLimit(ImageGenModelId.CHROMA, false), defaultLocale)} characters.`,
    );
  });

  it("warns in exact-match query detail mode when the selected image model is text-only", async () => {
    const result = await HelpRepository.getTools(
      { query: "generate_image", page: undefined, pageSize: undefined },
      user,
      defaultLocale,
      Platform.AI,
      createEndpointLogger(false, defaultLocale),
      contextWithImageModel(ImageGenModelId.CHROMA),
    );
    expect(result.success).toBe(true);
    if (!result.success) {
      return;
    }
    expect(result.data.hint).toContain("chroma does not accept a reference image");
    expect(result.data.hint).toContain(
      `Default image model (${ImageGenModelId.CHROMA}) accepts prompts up to ${formatPromptChars(getImagePromptLimit(ImageGenModelId.CHROMA, false), defaultLocale)} characters.`,
    );
  });

  it("omits the text-only warning when the selected image model accepts reference images", async () => {
    const result = await HelpRepository.getTools(
      { toolName: "generate_image", page: undefined, pageSize: undefined },
      user,
      defaultLocale,
      Platform.AI,
      createEndpointLogger(false, defaultLocale),
      contextWithImageModel(ImageGenModelId.FLUX_2_PRO),
    );
    expect(result.success).toBe(true);
    if (!result.success) {
      return;
    }
    expect(result.data.hint).not.toContain("does not accept a reference image");
    expect(result.data.hint).toContain(
      `Default image model (${ImageGenModelId.FLUX_2_PRO}) accepts prompts up to ${formatPromptChars(getImagePromptLimit(ImageGenModelId.FLUX_2_PRO, false), defaultLocale)} characters.`,
    );
  });
});

describe("HelpRepository generate_video default-model hint (prod e-pqvneV)", () => {
  it("warns in toolName detail mode when the selected video model requires a start image and lists its limits", async () => {
    const result = await HelpRepository.getTools(
      { toolName: "generate_video", page: undefined, pageSize: undefined },
      user,
      defaultLocale,
      Platform.AI,
      createEndpointLogger(false, defaultLocale),
      contextWithVideoModel(VideoGenModelId.WAN_2_2_ENHANCED_UNCENSORED),
    );
    expect(result.success).toBe(true);
    if (!result.success) {
      return;
    }
    expect(result.data.hint).toContain(
      "Wan 2.2 Enhanced Uncensored animates an image",
    );
    expect(result.data.hint).toContain("frameReferences");
    expect(result.data.hint).toContain(
      "Default video model (wan-2-2-enhanced-uncensored) limits:",
    );
    expect(result.data.hint).toContain("resolutions: 480p, 720p");
  });

  it("warns in exact-match query detail mode for an image-to-video default model", async () => {
    const result = await HelpRepository.getTools(
      { query: "generate_video", page: undefined, pageSize: undefined },
      user,
      defaultLocale,
      Platform.AI,
      createEndpointLogger(false, defaultLocale),
      contextWithVideoModel(VideoGenModelId.WAN_2_2_ENHANCED_UNCENSORED),
    );
    expect(result.success).toBe(true);
    if (!result.success) {
      return;
    }
    expect(result.data.hint).toContain(
      "Wan 2.2 Enhanced Uncensored animates an image",
    );
    expect(result.data.hint).toContain("resolutions: 480p, 720p");
  });

  it("omits the start-image requirement for text-to-video models while still listing model limits", async () => {
    const result = await HelpRepository.getTools(
      { toolName: "generate_video", page: undefined, pageSize: undefined },
      user,
      defaultLocale,
      Platform.AI,
      createEndpointLogger(false, defaultLocale),
      contextWithVideoModel(VideoGenModelId.WAN_3_0_UNCENSORED),
    );
    expect(result.success).toBe(true);
    if (!result.success) {
      return;
    }
    expect(result.data.hint).not.toContain("animates an image");
    expect(result.data.hint).toContain(
      "Default video model (wan-3-0-uncensored) limits:",
    );
  });
});
