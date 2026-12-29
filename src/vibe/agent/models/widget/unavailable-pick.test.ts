/**
 * A saved MANUAL pick is that model or nothing: the picker never resolves it
 * to another model (Max 2026-12-18: never substitute). A pick that cannot run
 * in its slot shows itself with the reason instead.
 *
 * 2026-12-19: the image-vision card read "DeepSeek V4.1 Flash 1214 Uncensored
 * is not available right now. Using Venice Uncensored 1.2." on prod, because
 * the picker checked only the model's cheapest catalog route (compute.cheap,
 * no key on prod, text only) instead of its image-capable NanoGPT routes.
 */
import { describe, expect, test } from "bun:test";
import type { JWTPublicPayloadType } from "next-vibe/identity/auth/types";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";

import { ChatModelId, chatModelOptionsPool } from "../../ai-stream/models";
import {
  filterImageVisionModels,
  ImageVisionModelId,
} from "../../ai-stream/vision-models";
import type { AgentEnvAvailability } from "../../availability/env-availability";
import { ContentLevel, ModelSelectionType } from "../../skills/enum";
import { filterSttModels, SttModelId } from "../../media/speech-to-text/models";
import { resolveManualPick, unservableManualPick } from "./model-lookup";

const user: JWTPublicPayloadType = {
  isPublic: true,
  leadId: "00000000-0000-4000-8000-000000000000",
  roles: [UserPermissionRole.PUBLIC],
};

/** Prod's provider set for these models: NanoGPT + Venice, no compute.cheap. */
const prodLike: AgentEnvAvailability = {
  openRouter: true,
  claudeCode: false,
  voice: false,
  braveSearch: false,
  mojeekSearch: false,
  yepSearch: false,
  kagiSearch: false,
  anySearch: false,
  uncensoredAI: false,
  freedomGPT: false,
  gabAI: false,
  veniceAI: true,
  nanoGPT: true,
  openUncensored: false,
  computeCheap: false,
  scrappey: false,
  openAiImages: false,
  openAiStt: false,
  replicate: false,
  falAi: false,
  modelsLab: false,
  edenAiStt: false,
  deepgram: false,
  openAiTts: false,
  edenAiTts: false,
  elevenlabs: false,
  unbottledSystem: false,
  unbottledForce: false,
};

/** No NanoGPT and no OpenUncensored: DeepSeek V4.1 Flash Uncensored has no image route. */
const noDeepSeekImageRoute: AgentEnvAvailability = {
  ...prodLike,
  nanoGPT: false,
};

const uncensoredFilters = {
  contentRange: { min: ContentLevel.UNCENSORED, max: ContentLevel.UNCENSORED },
};

describe("picker: saved manual pick", () => {
  test("resolves an image-vision pick on its image route, not its cheapest text route", () => {
    const model = resolveManualPick(
      ChatModelId.DEEPSEEK_V4_1_FLASH_1214_UNCENSORED,
      ["image-vision"],
      user,
      prodLike,
    );
    expect(model?.id).toBe(ChatModelId.DEEPSEEK_V4_1_FLASH_1214_UNCENSORED);
    expect(model?.inputs).toContain("image");
  });

  test("an image-vision pick without an image route resolves to nothing, not Venice", () => {
    expect(
      resolveManualPick(
        ChatModelId.DEEPSEEK_V4_1_FLASH_1214_UNCENSORED,
        ["image-vision"],
        user,
        noDeepSeekImageRoute,
      ),
    ).toBeNull();
    const pick = unservableManualPick(
      {
        selectionType: ModelSelectionType.MANUAL,
        manualModelId: ImageVisionModelId.DEEPSEEK_V4_1_FLASH_1214_UNCENSORED,
        ...uncensoredFilters,
      },
      null,
      ["image-vision"],
    );
    expect(pick?.reason).toBe("noRoute");
    expect(pick?.model.id).toBe(
      ChatModelId.DEEPSEEK_V4_1_FLASH_1214_UNCENSORED,
    );
  });

  test("a text-only model in the image-vision slot says it can't read images", () => {
    expect(
      resolveManualPick(
        ChatModelId.UNCENSORED_LM_V1_2,
        ["image-vision"],
        user,
        prodLike,
      ),
    ).toBeNull();
    expect(
      unservableManualPick(
        {
          selectionType: ModelSelectionType.MANUAL,
          manualModelId: ChatModelId.UNCENSORED_LM_V1_2,
        },
        null,
        ["image-vision"],
      )?.reason,
    ).toBe("lacksImage");
  });

  test("a chat pick whose only provider has no key resolves to nothing", () => {
    expect(
      resolveManualPick(
        ChatModelId.UNCENSORED_LM_V1_2,
        ["llm"],
        user,
        prodLike,
      ),
    ).toBeNull();
  });

  test("stays silent when the pick runs, or for filter selections", () => {
    const runs = resolveManualPick(
      ChatModelId.VENICE_UNCENSORED,
      ["image-vision"],
      user,
      prodLike,
    );
    expect(runs?.id).toBe(ChatModelId.VENICE_UNCENSORED);
    expect(
      unservableManualPick(
        {
          selectionType: ModelSelectionType.MANUAL,
          manualModelId: ChatModelId.VENICE_UNCENSORED,
        },
        runs,
        ["image-vision"],
      ),
    ).toBeNull();
    expect(
      unservableManualPick(
        { selectionType: ModelSelectionType.FILTERS },
        null,
        ["image-vision"],
      ),
    ).toBeNull();
  });
});

describe("role filters: a manual pick never becomes a filter match", () => {
  test("image vision", () => {
    expect(
      filterImageVisionModels(
        {
          selectionType: ModelSelectionType.MANUAL,
          manualModelId: ImageVisionModelId.DEEPSEEK_V4_1_FLASH_1214_UNCENSORED,
          ...uncensoredFilters,
        },
        user,
        noDeepSeekImageRoute,
      ),
    ).toEqual([]);
  });

  test("speech to text", () => {
    // Deepgram Nova 2 runs only on Deepgram (or a connected unbottled
    // instance); neither is configured here, OpenRouter STT models are.
    expect(
      filterSttModels(
        {
          selectionType: ModelSelectionType.MANUAL,
          manualModelId: SttModelId.DEEPGRAM_NOVA_2,
        },
        user,
        prodLike,
      ),
    ).toEqual([]);
  });
});

describe("picker: provider reported the pick down", () => {
  test("a pick whose every route is held shows providerPaused with the hold end, never another model", () => {
    const id = ChatModelId.DEEPSEEK_V4_1_FLASH_1214_UNCENSORED;
    const until = Date.now() + 5 * 60_000;
    const heldRoutes = chatModelOptionsPool
      .filter((route) => route.id === id)
      .map((route) => ({
        apiProvider: route.apiProvider,
        providerModel: route.providerModel,
        until,
        code: "tee_verification_unavailable",
      }));
    const paused: AgentEnvAvailability = { ...prodLike, heldRoutes };
    expect(resolveManualPick(id, ["image-vision"], user, paused)).toBeNull();
    expect(
      unservableManualPick(
        {
          selectionType: ModelSelectionType.MANUAL,
          manualModelId: ImageVisionModelId.DEEPSEEK_V4_1_FLASH_1214_UNCENSORED,
        },
        null,
        ["image-vision"],
        paused,
      ),
    ).toMatchObject({ reason: "providerPaused", until });
  });
});
