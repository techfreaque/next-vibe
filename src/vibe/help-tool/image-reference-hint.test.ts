import { describe, expect, it } from "bun:test";
import {
  rootlessToolExecutionContext,
  type ToolExecutionContext,
} from "next-vibe/core/execution-context";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import { UserRole } from "next-vibe/identity/roles/enum";
import { createEndpointLogger } from "next-vibe/logger/server";

import { ImageGenModelId } from "../agent/image-generation/models";
import { DEFAULT_MUSIC_GEN_MODEL_SELECTION } from "../agent/music-generation/constants";
import { ModelSelectionType } from "../agent/skills/enum";
import { DEFAULT_VIDEO_GEN_MODEL_SELECTION } from "../agent/video-generation/constants";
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
  });
});
